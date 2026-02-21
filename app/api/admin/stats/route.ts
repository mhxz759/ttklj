import { NextResponse } from "next/server"
import { readData } from "@/lib/data"

export async function GET() {
  try {
    const data = readData()
    const allUsers = data.users.filter((u) => u.role !== "admin")
    const allTransactions = allUsers.flatMap((u) => u.transactions)
    const allWithdrawals = allUsers.flatMap((u) => u.withdrawalRequests)

    const deposits = allTransactions.filter((t) => t.type === "deposit")
    const withdrawals = allTransactions.filter((t) => t.type === "withdrawal")

    const totalDepositsGross = deposits.filter((d) => d.status === "paid").reduce((sum, d) => sum + d.amount, 0)
    const totalDepositsNet = deposits.filter((d) => d.status === "paid").reduce((sum, d) => sum + d.netAmount, 0)
    const totalWithdrawals = withdrawals.reduce((sum, w) => sum + w.amount, 0)

    const pendingWithdrawals = allWithdrawals.filter((w) => w.status === "pending")

    return NextResponse.json({
      admin: data.admin,
      stats: {
        totalUsers: allUsers.length,
        approvedUsers: allUsers.filter((u) => u.approved).length,
        pendingUsers: allUsers.filter((u) => !u.approved).length,
        totalDepositsGross,
        totalDepositsNet,
        totalWithdrawals,
        totalTransactions: allTransactions.length,
        pendingWithdrawals: pendingWithdrawals.length,
      },
      recentDeposits: deposits.slice(-20).reverse(),
      recentWithdrawals: withdrawals.slice(-20).reverse(),
      pendingWithdrawalRequests: pendingWithdrawals,
    })
  } catch {
    return NextResponse.json({ error: "Erro interno" }, { status: 500 })
  }
}
