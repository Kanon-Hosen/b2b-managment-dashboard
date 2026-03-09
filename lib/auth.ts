import * as argon2 from "argon2";
import { SignJWT, jwtVerify, JWTPayload } from "jose";
import { cookies } from "next/headers";
import { prisma } from "@/lib/db";
import { randomUUID } from "node:crypto";

const JWT_SECRET = new TextEncoder().encode(
    process.env.JWT_SECRET || "fallback-secret-for-dev-only-change-in-prod"
);

const ALGORITHM = "HS256";
const ACCESS_TOKEN_COOKIE = "auth_access_token";
const REFRESH_TOKEN_COOKIE = "auth_refresh_token";

// Durations
const ACCESS_TOKEN_EXPIRES_IN = "1h"; // 1 hour access token
const REFRESH_TOKEN_EXPIRES_DAYS = 1; // 24 hours rotation system as requested

export interface SessionPayload extends JWTPayload {
    userId: string;
    role: string;
}

export async function hashPassword(password: string): Promise<string> {
    return await argon2.hash(password, {
        type: argon2.argon2id,
        memoryCost: 2 ** 16,
        timeCost: 3,
        parallelism: 1,
    });
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
    try {
        return await argon2.verify(hash, password);
    } catch {
        return false;
    }
}

export async function signAccessToken(payload: SessionPayload) {
    return await new SignJWT(payload)
        .setProtectedHeader({ alg: ALGORITHM })
        .setIssuedAt()
        .setExpirationTime(ACCESS_TOKEN_EXPIRES_IN)
        .sign(JWT_SECRET);
}

export async function verifyToken(token: string): Promise<SessionPayload | null> {
    try {
        const { payload } = await jwtVerify(token, JWT_SECRET, {
            algorithms: [ALGORITHM],
        });
        return payload as SessionPayload;
    } catch {
        return null;
    }
}

export async function createSession(userId: string, role: string) {
    // 1. Create Access Token
    const accessToken = await signAccessToken({ userId, role });

    // 2. Create Refresh Token
    const refreshTokenValue = randomUUID();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + REFRESH_TOKEN_EXPIRES_DAYS);

    const refreshTokenModel = (prisma as any).refreshToken;

    if (!refreshTokenModel) {
        console.error("PRISMA MODELS AT RUNTIME:", Object.keys(prisma).filter(k => !k.startsWith("_")));
        throw new Error("RefreshToken model not found on prisma client");
    }

    const refreshToken = await refreshTokenModel.create({
        data: {
            token: refreshTokenValue,
            userId,
            expiresAt,
        },
    });

    // 3. Set Cookies
    const cookieStore = await cookies();

    cookieStore.set(ACCESS_TOKEN_COOKIE, accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60, // 1 hour
        path: "/",
    });

    cookieStore.set(REFRESH_TOKEN_COOKIE, refreshTokenValue, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * REFRESH_TOKEN_EXPIRES_DAYS,
        path: "/",
    });

    return { accessToken, refreshToken: refreshTokenValue };
}

export async function refreshSession(tokenValue: string) {
    // 1. Find and validate the refresh token
    const refreshTokenModel = (prisma as any).refreshToken;
    if (!refreshTokenModel) return null;

    const storedToken = await refreshTokenModel.findUnique({
        where: { token: tokenValue },
        include: { user: true },
    });

    if (!storedToken || storedToken.revokedAt || storedToken.expiresAt < new Date()) {
        return null;
    }

    // 2. TOKEN ROTATION: Revoke old token
    const newRefreshTokenValue = randomUUID();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + REFRESH_TOKEN_EXPIRES_DAYS);

    // Update in a transaction
    const refreshTokenModelInTx = (prisma as any).refreshToken;
    const [newToken] = await prisma.$transaction([
        refreshTokenModelInTx.create({
            data: {
                token: newRefreshTokenValue,
                userId: storedToken.userId,
                expiresAt,
            }
        }),
        refreshTokenModelInTx.update({
            where: { id: storedToken.id },
            data: {
                revokedAt: new Date(),
                replacedBy: newRefreshTokenValue
            }
        })
    ]);

    // 3. Create new access token
    const accessToken = await signAccessToken({
        userId: storedToken.userId,
        role: storedToken.user.role
    });

    // 4. Update Cookies
    const cookieStore = await cookies();

    cookieStore.set(ACCESS_TOKEN_COOKIE, accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60,
        path: "/",
    });

    cookieStore.set(REFRESH_TOKEN_COOKIE, newRefreshTokenValue, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * REFRESH_TOKEN_EXPIRES_DAYS,
        path: "/",
    });

    return { accessToken, refreshToken: newRefreshTokenValue };
}

export async function removeAuthSession() {
    const cookieStore = await cookies();
    const refreshToken = cookieStore.get(REFRESH_TOKEN_COOKIE)?.value;

    if (refreshToken) {
        const refreshTokenModelOnRemove = (prisma as any).refreshToken;
        if (refreshTokenModelOnRemove) {
            await refreshTokenModelOnRemove.updateMany({
                where: { token: refreshToken },
                data: { revokedAt: new Date() }
            });
        }
    }

    cookieStore.delete(ACCESS_TOKEN_COOKIE);
    cookieStore.delete(REFRESH_TOKEN_COOKIE);
}

export async function getSession(): Promise<SessionPayload | null> {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get(ACCESS_TOKEN_COOKIE)?.value;

    let payload: SessionPayload | null = null;

    if (accessToken) {
        payload = await verifyToken(accessToken);
    }

    // If access token is missing or expired, try refresh token
    if (!payload) {
        const refreshToken = cookieStore.get(REFRESH_TOKEN_COOKIE)?.value;
        if (refreshToken) {
            const result = await refreshSession(refreshToken);
            if (result) {
                payload = await verifyToken(result.accessToken);
            }
        }
    }

    if (payload) {
        // Enforce DB status check to instantly kick blocked/inactive users out 
        // (Admins bypass strict status checks unless specifically implemented)
        if (payload.role === "MERCHANT") {
            const user = await prisma.user.findUnique({
                where: { id: payload.userId },
                select: { status: true }
            });

            const status = user?.status as string;
            if (!user || status === "BLOCKED" || status === "REJECTED" || status === "INACTIVE") {
                // Token exists but user is restricted - clear their session forcibly
                cookieStore.delete(ACCESS_TOKEN_COOKIE);
                cookieStore.delete(REFRESH_TOKEN_COOKIE);
                return null;
            }
        }

        return payload;
    }

    return null;
}
