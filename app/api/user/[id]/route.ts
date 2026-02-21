import { NextRequest, NextResponse } from "next/server"
import { readData } from "@/lib/data"

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const data = readData()
    const user = data.users.find((u) => u.id === id)

    if (!user) {
      return NextResponse.json({ error: "Usuario nao encontrado" }, { status: 404 })
    }

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        approved: user.approved,
        balance: user.balance,
        depositFee: user.depositFee,
        withdrawalFee: user.withdrawalFee,
        apiKey: user.apiKey,
        transactions: user.transactions,
        withdrawalRequests: user.withdrawalRequests,
        createdAt: user.createdAt,
      },
    })
  } catch {
    return NextResponse.json({ error: "Erro interno" }, { status: 500 })
  }
}
