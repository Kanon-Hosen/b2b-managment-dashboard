import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'

const geist = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: 'Amazon Merchant - Order & Payment Management',
  description: 'B2B Admin-Controlled Order & Manual USDT Payment System for modern merchants.',
  keywords: ['B2B', 'Merchant Management', 'Order Tracking', 'Withdrawals', 'Crypto Dashboard'],
  authors: [{ name: 'Admin Team' }],
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
  openGraph: {
    title: 'Amazon Merchant - Order & Payment Management',
    description: 'B2B Admin-Controlled Order & Manual USDT Payment System',
    type: 'website',
  },
  icons: {
    icon: '/logo.png?v=3',
    apple: '/logo.png?v=3',
  },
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
      </body>
    </html>
  )
}
