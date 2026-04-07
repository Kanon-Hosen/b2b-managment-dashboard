import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'
import './globals.css'

const geist = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

import { prisma } from '@/lib/db'

export async function generateMetadata(): Promise<Metadata> {
  const settings = await prisma.settings.findFirst() as any
  
  const title = settings?.platformName || 'Merchant Dashboard'
  const description = settings?.platformDescription || 'Enterprise B2B Order & Manual USDT Payment System. Manage orders, track withdrawals, and scale your merchant business.'
  const keywords = settings?.platformKeywords 
    ? (settings.platformKeywords as string).split(',').map((k: string) => k.trim())
    : ['B2B', 'Merchant Management', 'Order Tracking', 'Withdrawals', 'Crypto Dashboard']

  const baseUrl = settings?.platformUrl || process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

  return {
    metadataBase: new URL(baseUrl),
    title: {
      default: title,
      template: `%s | ${title}`,
    },
    description,
    keywords,
    authors: [{ name: 'Admin Team' }],
    robots: {
      index: true,
      follow: true,
      nocache: true,
    },
    openGraph: {
      title,
      description,
      type: 'website',
      images: [{
        url: '/logo.jpg',
        width: 800,
        height: 600,
        alt: title,
      }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['/logo.jpg'],
    },
    icons: {
      icon: '/logo.jpg?v=4',
      apple: '/logo.jpg?v=4',
    },
  }
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body 
        className={`${geist.variable} ${geistMono.variable} font-sans antialiased overflow-x-hidden`}
        suppressHydrationWarning
      >
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  )
}
