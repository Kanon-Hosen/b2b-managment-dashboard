import { NextResponse, NextRequest } from "next/server";
import { jwtVerify } from "jose";

const JWT_SECRET = new TextEncoder().encode(
    process.env.JWT_SECRET || "dev-only-insecure-fallback-secret-change-this"
);

const ACCESS_TOKEN_COOKIE = "auth_access_token";
const REFRESH_TOKEN_COOKIE = "auth_refresh_token";

export async function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl;
    const accessToken = request.cookies.get(ACCESS_TOKEN_COOKIE)?.value;
    const refreshToken = request.cookies.get(REFRESH_TOKEN_COOKIE)?.value;

    // 1. Define Public Routes
    const isPublicRoute =
        pathname === "/login" ||
        pathname === "/register" ||
        pathname === "/login/forgot-password" ||
        pathname === "/" ||
        pathname.startsWith("/api/auth") ||
        pathname.startsWith("/api/public");

    // 2. Exclude static assets/images
    if (
        pathname.startsWith("/_next") ||
        pathname.startsWith("/images") ||
        pathname.startsWith("/favicon.ico") ||
        pathname.match(/\.(png|jpg|jpeg|gif|svg|webp|ico|txt)$/)
    ) {
        return NextResponse.next();
    }

    // 3. Handle protected routes
    if (!isPublicRoute) {
        // If no tokens at all, redirect to login
        if (!accessToken && !refreshToken) {
            const url = new URL("/login", request.url);
            url.searchParams.set("from", pathname);
            return NextResponse.redirect(url);
        }

        // If we have an access token, verify role for specific paths
        if (accessToken) {
            try {
                const { payload } = await jwtVerify(accessToken, JWT_SECRET);
                const role = payload.role as string;

                // RBAC checks for page navigation
                if (pathname.startsWith("/admin") && role !== "ADMIN") {
                    return NextResponse.redirect(new URL("/merchant/dashboard", request.url));
                }

                if (pathname.startsWith("/merchant") && role !== "MERCHANT") {
                    return NextResponse.redirect(new URL("/admin/dashboard", request.url));
                }
            } catch (error) {
                // Token invalid/expired - let the server-side geSession handle refresh logic
                // middleware only intervenes on initial routing or strict role mismatches
                if (!refreshToken) {
                    return NextResponse.redirect(new URL("/login", request.url));
                }
            }
        }
    }

    // 4. Redirect logged-in users away from login/register
    if ((pathname === "/login" || pathname === "/register") && (accessToken || refreshToken)) {
        if (accessToken) {
            try {
                const { payload } = await jwtVerify(accessToken, JWT_SECRET);
                const role = payload.role as string;
                return NextResponse.redirect(new URL(role === "ADMIN" ? "/admin/dashboard" : "/merchant/dashboard", request.url));
            } catch {
                // Ignore and let user re-login if token is bad
            }
        }
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - api (API routes except auth/public)
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         */
        "/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)",
    ],
};
