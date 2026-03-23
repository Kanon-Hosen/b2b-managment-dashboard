import '@testing-library/jest-dom'
import { vi } from 'vitest'

// Mock next/navigation
vi.mock('next/navigation', () => ({
    useRouter: () => ({
        push: vi.fn(),
        replace: vi.fn(),
        prefetch: vi.fn(),
    }),
    usePathname: () => '/',
}))

// Mock next/auth or lib/auth if needed
vi.mock('@/lib/auth', () => ({
    getSession: vi.fn(),
    hashPassword: vi.fn(),
    comparePassword: vi.fn(),
}))
