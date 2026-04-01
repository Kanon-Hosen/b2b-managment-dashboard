import { NextResponse, NextRequest } from "next/server";
import { jwtVerify } from "jose";

const JWT_SECRET = new TextEncoder().encode(
    process.env.JWT_SECRET || "fallback-secret-for-dev-only-change-in-prod"
);

const ACCESS_TOKEN_COOKIE = "auth_access_token";
const REFRESH_TOKEN_COOKIE = "auth_refresh_token";

export async function proxy(request: NextRequest) {
    const accessToken = request.cookies.get(ACCESS_TOKEN_COOKIE)?.value;
    const refreshToken = request.cookies.get(REFRESH_TOKEN_COOKIE)?.value;
    const { pathname } = request.nextUrl;

    // 1. Define Public Routes
    const isPublicRoute =
        pathname === "/login" ||
        pathname === "/register" ||
        pathname === "/login/forgot-password" ||
        pathname === "/" ||
        pathname.startsWith("/api/auth");

    // 2. Exclude static assets
    if (
        pathname.startsWith("/_next") ||
        pathname.startsWith("/images") ||
        pathname.startsWith("/favicon.ico") ||
        pathname.match(/\.(png|jpg|jpeg|gif|svg|webp|ico|txt)$/)
    ) {
        return NextResponse.next();
    }

    // 3. If on login or register page and already have a session, redirect to appropriate dashboard
    if ((pathname === "/login" || pathname === "/register") && accessToken) {
        try {
            const { payload } = await jwtVerify(accessToken, JWT_SECRET);
            const role = payload.role as string;
            return NextResponse.redirect(new URL(role === "ADMIN" ? "/admin/dashboard" : "/merchant/dashboard", request.url));
        } catch {
            // Token invalid, continue to login page
        }
    }

    // 4. If no session and not on a public route, redirect to login
    if (!accessToken && !refreshToken && !isPublicRoute) {
        return NextResponse.redirect(new URL("/login", request.url));
    }

    // 5. Handle protected routes
    if (!isPublicRoute) {
        // If AT is missing but RT exists, we let it through to the page where getSession() will handle the refresh
        // but if both are missing, we redirect. 
        // We already handled the "both missing" case above.

        if (accessToken) {
            try {
                const { payload } = await jwtVerify(accessToken, JWT_SECRET);
                const role = payload.role as string;

                // RBAC checks
                if (pathname.startsWith("/admin") && role !== "ADMIN") {
                    return NextResponse.redirect(new URL("/merchant/dashboard", request.url));
                }

                if (pathname.startsWith("/merchant") && role !== "MERCHANT") {
                    return NextResponse.redirect(new URL("/admin/dashboard", request.url));
                }
            } catch (error) {
                // AT invalid, but RT might still be there. 
                // We could redirect to login OR if RT exists, let the server-side refresh it.
                if (!refreshToken) {
                    const response = NextResponse.redirect(new URL("/login", request.url));
                    response.cookies.delete(ACCESS_TOKEN_COOKIE);
                    return response;
                }
            }
        } else if (refreshToken) {
            // RT exists but no AT. Let the server-side logic (getSession) try to refresh.
            return NextResponse.next();
        }
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - api (API routes)
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         */
        "/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)",
    ],
};
