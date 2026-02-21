import { NextRequest, NextResponse } from "next/server"
import { readData, writeData } from "@/lib/data"

export async function GET() {
  try {
    const data = readData()
    const allWithdrawals = data.users
      .filter((u) => u.role !== "admin")
      .flatMap((u) =>
        u.withdrawalRequests.map((w) => ({
          ...w,
          userName: u.name,
          userEmail: u.email,
        }))
      )

    return NextResponse.json({ withdrawals: allWithdrawals })
  } catch {
    return NextResponse.json({ error: "Erro interno" }, { status: 500 })
  }
}

export async function PUT(req: NextRequest) {
  try {
    const { withdrawalId, userId, action } = await req.json()
    const data = readData()
    const user = data.users.find((u) => u.id === userId)

    if (!user) {
      return NextResponse.json({ error: "Usuario nao encontrado" }, { status: 404 })
    }

    const withdrawal = user.withdrawalRequests.find((w) => w.id === withdrawalId)
    if (!withdrawal) {
      return NextResponse.json({ error: "Saque nao encontrado" }, { status: 404 })
    }

    if (action === "approve") {
      withdrawal.status = "approved"
      withdrawal.updatedAt = new Date().toISOString()
      // Update corresponding transaction
      const tx = user.transactions.find((t) => t.id === withdrawalId)
      if (tx) tx.status = "approved"
    } else if (action === "reject") {
      withdrawal.status = "rejected"
      withdrawal.updatedAt = new Date().toISOString()
      // Refund balance
      user.balance += withdrawal.amount + withdrawal.fee
      // Remove fee from admin
      data.admin.totalWithdrawalFees -= withdrawal.fee
      data.admin.totalFeesCollected -= withdrawal.fee
      data.admin.feesBalance -= withdrawal.fee
      // Update corresponding transaction
      const tx = user.transactions.find((t) => t.id === withdrawalId)
      if (tx) tx.status = "rejected"
    }

    writeData(data)
    return NextResponse.json({ message: `Saque ${action === "approve" ? "aprovado" : "rejeitado"} com sucesso` })
  } catch {
    return NextResponse.json({ error: "Erro interno" }, { status: 500 })
  }
}
