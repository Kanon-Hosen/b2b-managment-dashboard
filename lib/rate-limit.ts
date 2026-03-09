/**
 * A simple in-memory rate limiter for NextJS Edge / Node API routes.
 * 
 * Note: If deploying to a serverless platform with many isolated instances (like Vercel),
 * an in-memory map will reset per-instance and may not enforce a perfectly global limit.
 * However, it is highly effective against simple bot scripts and general spam hitting 
 * the same instance.
 */

interface RateLimitTracker {
    count: number;
    resetAt: number;
}

const rateLimits = new Map<string, RateLimitTracker>();

export function rateLimit(
    ip: string,
    action: string,
    maxRequests: number,
    windowMs: number
) {
    const now = Date.now();
    const key = `${ip}:${action}`;
    const record = rateLimits.get(key);

    if (record) {
        if (now > record.resetAt) {
            // Window expired, reset counter
            rateLimits.set(key, { count: 1, resetAt: now + windowMs });
            return true;
        }

        if (record.count >= maxRequests) {
            // Rate limit exceeded
            return false;
        }

        // Increment count
        record.count += 1;
        return true;
    }

    // First request
    rateLimits.set(key, { count: 1, resetAt: now + windowMs });
    return true;
}

// Map cleanup utility to prevent memory leaks in long-running processes
setInterval(() => {
    const now = Date.now();
    for (const [key, record] of rateLimits.entries()) {
        if (now > record.resetAt) {
            rateLimits.delete(key);
        }
    }
}, 60 * 1000); // Clean up every minute
