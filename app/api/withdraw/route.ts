import { NextRequest, NextResponse } from "next/server"
import { readData, writeData, generateId } from "@/lib/data"

export async function POST(req: NextRequest) {
  try {
    const { userId, amount, pixKey, pixKeyType, name, document } = await req.json()

    if (!userId || !amount || !pixKey || !pixKeyType || !name || !document) {
      return NextResponse.json({ error: "Campos obrigatorios faltando" }, { status: 400 })
    }

    const data = readData()
    const user = data.users.find((u) => u.id === userId)

    if (!user) {
      return NextResponse.json({ error: "Usuario nao encontrado" }, { status: 404 })
    }

    if (!user.approved) {
      return NextResponse.json({ error: "Usuario nao aprovado pelo admin" }, { status: 403 })
    }

    const fee = user.withdrawalFee
    const totalDeducted = amount + fee

    if (user.balance < totalDeducted) {
      return NextResponse.json({ error: `Saldo insuficiente. Necessario: R$ ${totalDeducted.toFixed(2)}, Disponivel: R$ ${user.balance.toFixed(2)}` }, { status: 400 })
    }

    const withdrawalId = generateId()
    const withdrawal = {
      id: withdrawalId,
      userId,
      amount,
      fee,
      netAmount: amount,
      pixKey,
      pixKeyType,
      name,
      document,
      status: "pending" as const,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    // Deduct from balance
    user.balance -= totalDeducted

    // Add to withdrawal requests
    user.withdrawalRequests.push(withdrawal)

    // Also add as a transaction
    user.transactions.push({
      id: withdrawalId,
      type: "withdrawal",
      amount,
      fee,
      netAmount: amount,
      status: "pending",
      pixKey,
      pixKeyType,
      description: `Saque PIX - ${pixKey}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    })

    // Track admin fees
    data.admin.totalWithdrawalFees += fee
    data.admin.totalFeesCollected += fee
    data.admin.feesBalance += fee

    writeData(data)

    return NextResponse.json({
      withdrawal,
      message: "Saque solicitado! Aguarde aprovacao do admin.",
    })
  } catch (error) {
    console.error("Withdrawal error:", error)
    return NextResponse.json({ error: "Erro ao solicitar saque" }, { status: 500 })
  }
}
