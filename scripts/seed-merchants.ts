import { PrismaClient } from '@prisma/client'
import { hashPassword } from '../lib/auth'

const prisma = new PrismaClient()

async function main() {
    console.log('Seeding merchants...')

    const defaultPassword = await hashPassword('password123')

    // Create 5 different merchants representing various states
    const merchants = [
        {
            name: 'CryptoStore Pro',
            email: 'admin@cryptostorepro.com',
            passwordHash: defaultPassword,
            role: 'MERCHANT' as const,
            status: 'ACTIVE' as const,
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
            status: 'ACTIVE' as const,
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
            status: 'INACTIVE' as const,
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
            status: 'BLOCKED' as const,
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
            status: 'INACTIVE' as const,
            isManual: false,
            totalOrders: 0,
            totalVolume: 0,
            balance: 0,
        }
    ]

    for (const merchant of merchants) {
        await prisma.user.upsert({
            where: { email: merchant.email },
            update: merchant,
            create: merchant,
        })
    }

    console.log('Successfully seeded merchants!')
}

main()
    .catch((e) => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
