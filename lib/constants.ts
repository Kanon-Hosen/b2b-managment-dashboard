import type { Order, Merchant, Withdrawal, DashboardStats, AdminSettings, OrderStatus } from "./types"

export const ORDER_STATUS_CONFIG: Record<OrderStatus, { label: string; className: string }> = {
  pending: {
    label: "Pending",
    className: "bg-warning/15 text-warning-foreground border-warning/30",
  },
  processing: {
    label: "Processing",
    className: "bg-info/15 text-info-foreground border-info/30",
  },
  waiting_for_payment: {
    label: "Waiting for Payment",
    className: "bg-primary/10 text-primary border-primary/25",
  },
  payment_confirmed: {
    label: "Payment Confirmed",
    className: "bg-chart-2/10 text-chart-2 border-chart-2/25",
  },
  completed: {
    label: "Completed",
    className: "bg-success/15 text-success border-success/30",
  },
  blocked: {
    label: "Blocked",
    className: "bg-destructive/10 text-destructive border-destructive/25",
  },
  not_approved: {
    label: "Not Approved",
    className: "bg-muted text-muted-foreground border-border",
  },
} as const

export const WITHDRAWAL_STATUS_CONFIG = {
  pending: {
    label: "Pending",
    className: "bg-warning/15 text-warning-foreground border-warning/30",
  },
  approved: {
    label: "Approved",
    className: "bg-primary/10 text-primary border-primary/25",
  },
  completed: {
    label: "Completed",
    className: "bg-success/15 text-success border-success/30",
  },
  rejected: {
    label: "Rejected",
    className: "bg-destructive/10 text-destructive border-destructive/25",
  },
} as const

export const MERCHANT_STATUS_CONFIG = {
  active: {
    label: "Active",
    className: "bg-success/15 text-success border-success/30",
  },
  inactive: {
    label: "Inactive",
    className: "bg-muted text-muted-foreground border-border",
  },
  blocked: {
    label: "Blocked",
    className: "bg-destructive/10 text-destructive border-destructive/25",
  },
} as const

export const ADMIN_NAV_ITEMS = [
  { title: "Dashboard", href: "/admin/dashboard", icon: "LayoutDashboard" },
  { title: "Merchant Management", href: "/admin/merchants", icon: "Store" },
  { title: "Order Management", href: "/admin/orders", icon: "ShoppingCart" },
  { title: "Withdrawal Management", href: "/admin/withdrawals", icon: "ArrowDownToLine" },
  { title: "Wallet Settings", href: "/admin/settings", icon: "Settings" },
]

export const MERCHANT_NAV_ITEMS = [
  { title: "Dashboard", href: "/merchant/dashboard", icon: "LayoutDashboard" },
  { title: "My Orders", href: "/merchant/orders", icon: "ShoppingCart" },
  { title: "Withdrawal Request", href: "/merchant/withdrawals", icon: "ArrowDownToLine" },
  { title: "Profile", href: "/merchant/profile", icon: "User" },
]

// ── Dashboard stats ──────────────────────────────────────────────────────────

export const MOCK_ADMIN_STATS: DashboardStats = {
  totalRevenue: 284520.50,
  totalOrders: 1847,
  activeMerchants: 42,
  pendingWithdrawals: 12,
  revenueChange: 12.5,
  ordersChange: 8.2,
  merchantsChange: 3.1,
  withdrawalsChange: -2.4,
}

export const MOCK_MERCHANT_STATS: DashboardStats = {
  totalRevenue: 42580.25,
  totalOrders: 312,
  activeMerchants: 1,
  pendingWithdrawals: 3,
  revenueChange: 18.2,
  ordersChange: 5.7,
  merchantsChange: 0,
  withdrawalsChange: 1.2,
}

// ── Mock admin settings (simulates DB row) ───────────────────────────────────

export const MOCK_ADMIN_SETTINGS: AdminSettings = {
  platformName: "MerchantHub",
  adminWalletAddress: "TQn9Y2khEsLJW1ChVWFMSMeRDow5KcbLSE",
  adminWalletCurrency: "TRC20",
  adminQrCodeUrl: undefined,
  supportTel: "+1 (800) 555-0100",
}

// ── Orders (one merchant per order — B2B) ────────────────────────────────────

export const MOCK_ORDERS: Order[] = [
  {
    id: "ORD-001",
    merchantId: "M-001",
    merchantName: "CryptoStore Pro",
    productName: "Bitcoin Graphic Tee",
    productDescription: "Cotton t-shirt with stylized BTC logo",
    quantity: 50,
    unitPrice: 25.00,
    totalAmount: 1250.00,
    profitPercentage: 10,
    expectedProfit: 125.00,
    status: "completed",
    txId: "0xabc123def456789",
    paymentDate: "2026-02-28T11:15:00Z",
    createdAt: "2026-02-28T10:30:00Z",
    updatedAt: "2026-02-28T11:15:00Z",
  },
  {
    id: "ORD-002",
    merchantId: "M-002",
    merchantName: "Digital Goods Hub",
    productName: "Premium Membership",
    productDescription: "1-year digital service access",
    quantity: 1,
    unitPrice: 89.99,
    totalAmount: 89.99,
    profitPercentage: 15,
    expectedProfit: 13.50,
    status: "waiting_for_payment",
    txId: undefined,
    createdAt: "2026-02-28T09:00:00Z",
    updatedAt: "2026-02-28T09:00:00Z",
  },
  {
    id: "ORD-003",
    merchantId: "M-001",
    merchantName: "CryptoStore Pro",
    productName: "Hardware Wallet X",
    productDescription: "Cold storage for digital assets",
    quantity: 20,
    unitPrice: 170.00,
    totalAmount: 3400.00,
    profitPercentage: 8,
    expectedProfit: 272.00,
    status: "payment_confirmed",
    txId: "0x789ghi012jkl345",
    createdAt: "2026-02-27T14:20:00Z",
    updatedAt: "2026-02-28T08:45:00Z",
  },
  {
    id: "ORD-004",
    merchantId: "M-003",
    merchantName: "Web3 Marketplace",
    productName: "NFT Asset Pack",
    quantity: 10,
    unitPrice: 56.00,
    totalAmount: 560.00,
    profitPercentage: 12,
    expectedProfit: 67.20,
    status: "pending",
    createdAt: "2026-02-28T07:30:00Z",
    updatedAt: "2026-02-28T07:30:00Z",
  },
  {
    id: "ORD-005",
    merchantId: "M-002",
    merchantName: "Digital Goods Hub",
    productName: "E-book: Web3 Basics",
    quantity: 15,
    unitPrice: 11.70,
    totalAmount: 175.50,
    profitPercentage: 20,
    expectedProfit: 35.10,
    status: "blocked",
    createdAt: "2026-02-26T16:00:00Z",
    updatedAt: "2026-02-27T10:00:00Z",
  },
  {
    id: "ORD-006",
    merchantId: "M-004",
    merchantName: "TokenShop",
    productName: "Cloud Computing Credits",
    quantity: 1,
    unitPrice: 2100.00,
    totalAmount: 2100.00,
    profitPercentage: 5,
    expectedProfit: 105.00,
    status: "not_approved",
    notes: "Awaiting verification",
    createdAt: "2026-02-25T12:00:00Z",
    updatedAt: "2026-02-26T09:30:00Z",
  },
  {
    id: "ORD-007",
    merchantId: "M-001",
    merchantName: "CryptoStore Pro",
    productName: "Ethereum Hoodie",
    quantity: 14,
    unitPrice: 30.00,
    totalAmount: 420.00,
    profitPercentage: 10,
    expectedProfit: 42.00,
    status: "completed",
    txId: "0xmno345pqr678stu",
    paymentDate: "2026-02-25T06:30:00Z",
    createdAt: "2026-02-24T18:45:00Z",
    updatedAt: "2026-02-25T06:30:00Z",
  },
  {
    id: "ORD-008",
    merchantId: "M-003",
    merchantName: "Web3 Marketplace",
    productName: "Virtual Land Parcel",
    quantity: 1,
    unitPrice: 950.00,
    totalAmount: 950.00,
    profitPercentage: 5,
    expectedProfit: 47.50,
    status: "completed",
    txId: "0xstu901vwx234yz5",
    paymentDate: "2026-02-24T14:00:00Z",
    createdAt: "2026-02-23T11:15:00Z",
    updatedAt: "2026-02-24T14:00:00Z",
  },
]

// ── Merchants ────────────────────────────────────────────────────────────────

export const MOCK_MERCHANTS: Merchant[] = [
  {
    id: "M-001",
    name: "CryptoStore Pro",
    email: "admin@cryptostorepro.com",
    status: "active",
    totalOrders: 524,
    totalVolume: 125400.50,
    balance: 12340.00,
    walletAddress: "TLa2f6VPqDgRE67v1736s7bJ8Ray5wYjU7",
    walletNetwork: "TRC20",
    createdAt: "2025-06-15T00:00:00Z",
  },
  {
    id: "M-002",
    name: "Digital Goods Hub",
    email: "team@digitalgoodshub.io",
    status: "active",
    totalOrders: 312,
    totalVolume: 67850.25,
    balance: 5420.00,
    walletAddress: "0x8ba1f109551bD432803012645Ac136ddd64DBA72",
    walletNetwork: "ERC20",
    createdAt: "2025-08-20T00:00:00Z",
  },
  {
    id: "M-003",
    name: "Web3 Marketplace",
    email: "hello@web3market.com",
    status: "active",
    totalOrders: 198,
    totalVolume: 45200.00,
    balance: 3200.00,
    walletAddress: "0xdD2FD4581271e230360230F9337D5c0430Bf44C0",
    walletNetwork: "ERC20",
    createdAt: "2025-10-01T00:00:00Z",
  },
  {
    id: "M-004",
    name: "TokenShop",
    email: "support@tokenshop.co",
    status: "inactive",
    totalOrders: 75,
    totalVolume: 12500.00,
    balance: 800.00,
    walletAddress: "0x2546BcD3c84621e976D8185a91A922aE77ECEc30",
    walletNetwork: "ERC20",
    createdAt: "2025-11-10T00:00:00Z",
  },
  {
    id: "M-005",
    name: "BlockPay Solutions",
    email: "info@blockpay.io",
    status: "blocked",
    totalOrders: 42,
    totalVolume: 8900.00,
    balance: 0,
    walletAddress: "0x71C7656EC7ab88b098defB751B7401B5f6d8976F",
    walletNetwork: "ERC20",
    createdAt: "2025-12-05T00:00:00Z",
  },
]

// ── Withdrawals ──────────────────────────────────────────────────────────────

export const MOCK_WITHDRAWALS: Withdrawal[] = [
  {
    id: "WD-001",
    merchantId: "M-001",
    merchantName: "CryptoStore Pro",
    amount: 5000.00,
    methodType: "USDT",
    methodNumber: "TLa2f6VPqDgRE67v1736s7bJ8Ray5wYjU7",
    walletNetwork: "TRC20",
    status: "completed",
    txHash: "0xwith01abc123def",
    createdAt: "2026-02-27T10:00:00Z",
    processedAt: "2026-02-27T14:30:00Z",
  },
  {
    id: "WD-002",
    merchantId: "M-002",
    merchantName: "Digital Goods Hub",
    amount: 2500.00,
    methodType: "USDT",
    methodNumber: "0x8ba1f109551bD432803012645Ac136ddd64DBA72",
    walletNetwork: "ERC20",
    status: "pending",
    txHash: null,
    createdAt: "2026-02-28T08:00:00Z",
    processedAt: null,
  },
  {
    id: "WD-003",
    merchantId: "M-003",
    merchantName: "Web3 Marketplace",
    amount: 1800.00,
    methodType: "BKASH",
    methodNumber: "01700000000",
    status: "approved",
    txHash: null,
    createdAt: "2026-02-28T06:15:00Z",
    processedAt: null,
  },
  {
    id: "WD-004",
    merchantId: "M-004",
    merchantName: "TokenShop",
    amount: 800.00,
    methodType: "NAGAD",
    methodNumber: "01800000000",
    status: "rejected",
    txHash: null,
    notes: "Wallet address not verified",
    createdAt: "2026-02-26T09:00:00Z",
    processedAt: "2026-02-26T15:00:00Z",
  },
  {
    id: "WD-005",
    merchantId: "M-001",
    merchantName: "CryptoStore Pro",
    amount: 3200.00,
    methodType: "USDT",
    methodNumber: "TLa2f6VPqDgRE67v1736s7bJ8Ray5wYjU7",
    walletNetwork: "TRC20",
    status: "pending",
    txHash: null,
    createdAt: "2026-02-28T11:30:00Z",
    processedAt: null,
  },
]
