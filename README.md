# 🏢 B2B Merchant Management Dashboard
> **A premium, high-performance command center for unified B2B merchant operations and financial ledger tracking.**

![Next.js](https://img.shields.io/badge/Next.js-14+-black?style=for-the-badge&logo=next.js)
![React](https://img.shields.io/badge/React-19-blue?style=for-the-badge&logo=react)
![Prisma](https://img.shields.io/badge/Prisma-7-2D3748?style=for-the-badge&logo=prisma)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css)
![PostgreSQL](https://img.shields.io/badge/NeonDB-PostgreSQL-336791?style=for-the-badge&logo=postgresql)

The **B2B Merchant Management Dashboard** is a state-of-the-art administrative platform built for managing merchants, overseeing automated order approvals, standardizing KYC verifications, and validating multi-channel withdrawal flows (Crypto, bKash, Nagad). Designed with a stunning, responsive glassmorphism aesthetic, it offers both an independent Merchant Portal and an overarching Admin Command Center.

---

## ✨ Key Features

### 🛡️ Admin Command Center
- **Global Control Matrix:** Real-time synchronization of all ongoing transactions, orders, and merchant activities.
- **Dynamic Revenue Analytics:** Live trajectory charts reflecting the platform's aggregate volume and ROI.
- **Actionable Order Approvals:** Approve, reject, or scrutinize merchant-initiated orders securely.
- **KYC & Security Board:** Manage merchant identity documentation directly on-platform.

### 💼 Merchant Portal
- **Financial Ledger & Wallet:** Track clear histories of deposits, withdrawals, and accumulated profits.
- **Seamless Withdrawals:** Request cashouts via secure localized networks (bKash/Nagad) or international crypto wallets (USDT TRC20/ERC20).
- **Interactive Global Dashboard:** Beautifully crafted status cards to track 'Completed vs Pending' order ratios.
- **Profile Configuration:** Self-serve onboarding and flexible account settings.

### 🔒 Enterprise-Grade Security
- **Strict Role-Based Access Control (RBAC):** Verified middleware explicitly segregating `ADMIN` and `MERCHANT` routes.
- **Zod Data Hardening:** Comprehensive input validation across all APIs to prevent SQL injections or malformed data submissions.
- **Argon2 Hashed Authentication:** Industry-standard protocol for user password security.
- **NeonDB Connection Pooling:** High-speed PostgreSQL interactions scaled for serverless (Vercel) architectures.

---

## 🛠️ Technology Stack

| Architecture    | Technologies Used                                                                                   |
| --------------- | --------------------------------------------------------------------------------------------------- |
| **Frontend**    | Next.js (App Router), React 19, Tailwind CSS, Radix UI, Lucide Icons, Embla Carousel                |
| **Backend**     | Next.js API Routes, Node.js, Vercel Serverless Functions                                            |
| **Database**    | [NeonDB](https://neon.tech/) (PostgreSQL Serverless), Prisma ORM v7                                 |
| **Security**    | Argon2, Jose (JWT), Zod Validation, React Hook Form                                                 |
| **Testing**     | Playwright (E2E), Vitest (Unit)                                                                     |

---

## 🚀 Deployment Guide (Vercel)

This application is comprehensively optimized for 1-click deployment to [Vercel](https://vercel.com).

### Prerequisites
1. A **NeonDB** account and initialized PostgreSQL Database.
2. A **Vercel** account.
3. A **Cloudinary** account (for KYC/profile image asset storage).

### Step 1: Environment Setup
In your Vercel project dashboard, navigate to **Settings > Environment Variables** and secure the following:

```env
# Database Configuration (NeonDB)
DATABASE_URL="postgresql://[user]:[password]@[host]/[dbname]?sslmode=require&pgbouncer=true"
DIRECT_URL="postgresql://[user]:[password]@[host]/[dbname]?sslmode=require"

# App
NEXT_PUBLIC_APP_URL="https://your-domain.vercel.app"
JWT_SECRET="your_highly_secure_randomly_generated_string_here"

# Image Storage
CLOUDINARY_CLOUD_NAME="your_cloud_name"
CLOUDINARY_API_KEY="your_api_key"
CLOUDINARY_API_SECRET="your_api_secret"
```

### Step 2: Database Automation
The `package.json` contains a `postinstall` script tailored explicitly for Vercel:
```json
"postinstall": "prisma generate && prisma db push --accept-data-loss"
```
During the deployment phase, Vercel will automatically construct your schema onto NeonDB. Minimal manual intervention required.

### Step 3: Admin Registration
Once the application is live:
1. Navigate immediately to `https://your-domain.vercel.app/register`.
2. Register the very first account.
3. The platform is designed to grant the **first registered user** absolute `ADMIN` access. Subsequent registrations will automatically fall back to the `MERCHANT` role.

---

## 💻 Local Development

```bash
# 1. Clone the repository
git clone https://github.com/your-username/marchentManagment.git
cd marchentManagment

# 2. Install dependencies
pnpm install

# 3. Synchronize local schema
npx prisma db push

# 4. Initiate the local server
pnpm run dev
```
Navigate to `http://localhost:3000` to interact with the platform.

---

> Crafted with precision for efficiency, speed, and premium user experience. 🌟
