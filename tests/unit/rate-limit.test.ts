import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

// We import from a fresh module each time to avoid Map state leaking between tests
// by using vi.isolateModules
describe('Rate Limit', () => {
    beforeEach(() => {
        vi.useFakeTimers()
    })

    afterEach(() => {
        vi.useRealTimers()
        vi.resetModules()
    })

    it('allows requests below the limit', async () => {
        const { rateLimit } = await import('@/lib/rate-limit')
        expect(rateLimit('1.2.3.4', 'test-action', 5, 60_000)).toBe(true)
        expect(rateLimit('1.2.3.4', 'test-action', 5, 60_000)).toBe(true)
        expect(rateLimit('1.2.3.4', 'test-action', 5, 60_000)).toBe(true)
    })

    it('blocks requests after hitting the limit', async () => {
        const { rateLimit } = await import('@/lib/rate-limit')
        const ip = '10.0.0.1'
        // Fill up to the max
        for (let i = 0; i < 3; i++) {
            rateLimit(ip, 'block-test', 3, 60_000)
        }
        // The next one should be blocked
        expect(rateLimit(ip, 'block-test', 3, 60_000)).toBe(false)
    })

    it('allows requests again after window expires', async () => {
        const { rateLimit } = await import('@/lib/rate-limit')
        const ip = '192.168.1.1'
        const windowMs = 60_000

        // Hit the limit
        for (let i = 0; i < 2; i++) {
            rateLimit(ip, 'window-test', 2, windowMs)
        }
        expect(rateLimit(ip, 'window-test', 2, windowMs)).toBe(false)

        // Advance time past the window
        vi.advanceTimersByTime(windowMs + 1)

        // Should be allowed again with a fresh window
        expect(rateLimit(ip, 'window-test', 2, windowMs)).toBe(true)
    })

    it('isolates rate limits by IP address', async () => {
        const { rateLimit } = await import('@/lib/rate-limit')
        // Fill for ip1
        for (let i = 0; i < 3; i++) {
            rateLimit('ip1', 'isolation-test', 3, 60_000)
        }
        // ip1 is blocked
        expect(rateLimit('ip1', 'isolation-test', 3, 60_000)).toBe(false)
        // ip2 is not affected
        expect(rateLimit('ip2', 'isolation-test', 3, 60_000)).toBe(true)
    })

    it('isolates rate limits by action', async () => {
        const { rateLimit } = await import('@/lib/rate-limit')
        const ip = '5.5.5.5'
        // Fill action-a
        for (let i = 0; i < 2; i++) {
            rateLimit(ip, 'action-a', 2, 60_000)
        }
        expect(rateLimit(ip, 'action-a', 2, 60_000)).toBe(false)
        // action-b is not affected
        expect(rateLimit(ip, 'action-b', 2, 60_000)).toBe(true)
    })
})
