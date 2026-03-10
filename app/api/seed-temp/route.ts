export const dynamic = "force-dynamic";
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { hashPassword } from '@/lib/auth'
import type { MerchantStatus } from '@/lib/types'

export async function GET() {
    try {
        const defaultPassword = await hashPassword('password123')

        const merchants = [
            {
                name: 'CryptoStore Pro',
                email: 'admin@cryptostorepro.com',
                passwordHash: defaultPassword,
                role: 'MERCHANT' as const,
                status: 'ACTIVE' as MerchantStatus,
                isManual: true,
                totalOrders: 524,
                totalVolume: 125400.50,
                balance: 12340.00,
                walletAddress: 'TLa2f6VPqDgRE67v1736s7bJ8Ray5wYjU7',
                walletNetwork: 'TRC20',
            },
            {
                name: 'Digital Goods Hub',
                email: 'team@digitalgoodshub.io',
                passwordHash: defaultPassword,
                role: 'MERCHANT' as const,
                status: 'ACTIVE' as MerchantStatus,
                isManual: false,
                totalOrders: 312,
                totalVolume: 67850.25,
                balance: 5420.00,
                walletAddress: '0x8ba1f109551bD432803012645Ac136ddd64DBA72',
                walletNetwork: 'ERC20',
            },
            {
                name: 'Web3 Marketplace',
                email: 'hello@web3market.com',
                passwordHash: defaultPassword,
                role: 'MERCHANT' as const,
                status: 'INACTIVE' as MerchantStatus,
                isManual: false,
                totalOrders: 0,
                totalVolume: 0,
                balance: 0,
            },
            {
                name: 'TokenShop',
                email: 'support@tokenshop.co',
                passwordHash: defaultPassword,
                role: 'MERCHANT' as const,
                status: 'BLOCKED' as MerchantStatus,
                isManual: true,
                totalOrders: 75,
                totalVolume: 12500.00,
                balance: 800.00,
                walletAddress: '0x2546BcD3c84621e976D8185a91A922aE77ECEc30',
                walletNetwork: 'ERC20',
            },
            {
                name: 'BlockPay Solutions',
                email: 'info@blockpay.io',
                passwordHash: defaultPassword,
                role: 'MERCHANT' as const,
                status: 'INACTIVE' as MerchantStatus,
                isManual: false,
                totalOrders: 0,
                totalVolume: 0,
                balance: 0,
            }
        ]

        for (const merchant of merchants) {
            try {
                await prisma.user.upsert({
                    where: { email: merchant.email },
                    update: merchant,
                    create: merchant,
                })
                console.log(`[SEED] Success: ${merchant.name}`)
            } catch (err: any) {
                console.error(`[SEED] Failed: ${merchant.name} - ${err.message}`)
            }
        }

        return NextResponse.json({ success: true, message: 'Seeded merchants' })
    } catch (error) {
        console.error(error)
        return NextResponse.json({ success: false, error: 'Failed' }, { status: 500 })
    }
}
