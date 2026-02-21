import fs from "fs"
import path from "path"

const DATA_FILE = path.join(process.cwd(), "data", "users.json")

export interface Transaction {
  id: string
  type: "deposit" | "withdrawal"
  amount: number
  fee: number
  netAmount: number
  status: "pending" | "approved" | "paid" | "rejected" | "expired"
  pixKey?: string
  pixKeyType?: string
  copyPaste?: string
  e2eId?: string
  externalId?: string
  description: string
  createdAt: string
  updatedAt: string
}

export interface WithdrawalRequest {
  id: string
  userId: string
  amount: number
  fee: number
  netAmount: number
  pixKey: string
  pixKeyType: string
  name: string
  document: string
  status: "pending" | "approved" | "rejected"
  createdAt: string
  updatedAt: string
}

export interface User {
  id: string
  name: string
  email: string
  password: string
  document: string
  approved: boolean
  role: "user" | "admin"
  balance: number
  depositFee: number
  withdrawalFee: number
  transactions: Transaction[]
  withdrawalRequests: WithdrawalRequest[]
  apiKey: string
  createdAt: string
}

export interface AdminData {
  totalDepositFees: number
  totalWithdrawalFees: number
  totalFeesCollected: number
  feesWithdrawn: number
  feesBalance: number
}

export interface DataStore {
  users: User[]
  admin: AdminData
}

function ensureDataDir() {
  const dir = path.join(process.cwd(), "data")
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true })
  }
}

function getDefaultData(): DataStore {
  return {
    users: [
      {
        id: "admin-001",
        name: "Admin",
        email: "adminlynx@gmail.com",
        password: "Lynxj4055",
        document: "00000000000",
        approved: true,
        role: "admin",
        balance: 0,
        depositFee: 0,
        withdrawalFee: 0,
        transactions: [],
        withdrawalRequests: [],
        apiKey: "admin-key-001",
        createdAt: new Date().toISOString(),
      },
    ],
    admin: {
      totalDepositFees: 0,
      totalWithdrawalFees: 0,
      totalFeesCollected: 0,
      feesWithdrawn: 0,
      feesBalance: 0,
    },
  }
}

export function readData(): DataStore {
  ensureDataDir()
  if (!fs.existsSync(DATA_FILE)) {
    const defaultData = getDefaultData()
    fs.writeFileSync(DATA_FILE, JSON.stringify(defaultData, null, 2))
    return defaultData
  }
  const raw = fs.readFileSync(DATA_FILE, "utf-8")
  return JSON.parse(raw) as DataStore
}

export function writeData(data: DataStore) {
  ensureDataDir()
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2))
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`
}

export function generateApiKey(): string {
  return `gw_${Math.random().toString(36).substring(2)}${Math.random().toString(36).substring(2)}${Date.now().toString(36)}`
}
