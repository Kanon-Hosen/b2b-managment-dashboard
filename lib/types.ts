export type OrderStatus =
  | "ACTIVE"
  | "INACTIVE"
  | "COMPLETED"
  | "REJECTED"


export type WithdrawalStatus =
  | "PENDING"
  | "APPROVED"
  | "COMPLETED"
  | "REJECTED"

export type MerchantStatus = "ACTIVE" | "INACTIVE" | "BLOCKED" | "REJECTED"

export type KycStatus = "NOT_SUBMITTED" | "PENDING" | "APPROVED" | "REJECTED"
export type KycType = "NID" | "PASSPORT" | "DRIVING_LICENSE"

export type UserRole = "admin" | "merchant"

export type WalletNetwork = "TRC20" | "ERC20" | "BTC" | "ETH" | "BNB" | "USDC"

export type WithdrawalMethodType = "BKASH" | "NAGAD" | "USDT"
export const WithdrawalMethodTypes = ["BKASH", "NAGAD", "USDT"] as const

export interface Order {
  id: string
  // Single or Multiple merchants per order (B2B)
  merchantId: string | null
  merchantName?: string
  allowedMerchants?: string[]
  productName: string
  quantity: number
  unitPrice: number
  totalAmount: number        // quantity * unitPrice
  profitPercentage: number
  expectedProfit: number     // totalAmount * (profitPercentage / 100)
  status: OrderStatus
  txId?: string              // merchant-submitted payment TxID
  paymentMethod?: string     // "Crypto Payment", "bKash", etc.
  paymentDate?: string
  notes?: string
  createdAt: string
  updatedAt: string
}

export interface Merchant {
  id: string
  name: string
  email: string
  status: MerchantStatus
  totalOrders: number
  totalVolume: number
  totalProfit?: number
  balance: number
  walletAddress?: string | null
  walletNetwork?: WalletNetwork | null
  walletQrUrl?: string | null
  isManual?: boolean
  referralCommissionRate?: number | null
  referralCount?: number
  referralEarnings?: number
  
  // KYC
  kycStatus: KycStatus
  kycFullName?: string | null
  kycType?: KycType | null
  kycDocumentNumber?: string | null
  kycFrontImage?: string | null
  kycBackImage?: string | null
  kycSelfieImage?: string | null
  kycSubmittedAt?: string | null
  kycNotes?: string | null

  createdAt: string
}

export interface Withdrawal {
  id: string
  merchantId: string
  merchantName: string
  amount: number
  methodType: WithdrawalMethodType
  methodNumber: string
  walletNetwork?: WalletNetwork
  status: WithdrawalStatus
  txHash: string | null
  notes?: string
  createdAt: string
  processedAt: string | null
}

export interface DashboardStats {
  totalRevenue: number
  totalOrders: number
  activeMerchants: number
  pendingWithdrawals: number
  revenueChange: number
  ordersChange: number
  merchantsChange: number
  withdrawalsChange: number
}

export interface NavItem {
  title: string
  href: string
  icon: string
  badge?: number
}

// Admin settings / wallet config (mirrors Settings prisma model)
export interface AdminSettings {
  platformName: string
  adminWalletAddress: string
  adminWalletCurrency: WalletNetwork
  adminQrCodeUrl?: string
  supportTel?: string
  bkashNumber?: string
  nagadNumber?: string
}
