import { NextRequest, NextResponse } from "next/server"
import { readData, writeData } from "@/lib/data"

export async function GET() {
  try {
    const data = readData()
    const users = data.users
      .filter((u) => u.role !== "admin")
      .map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        document: u.document,
        approved: u.approved,
        balance: u.balance,
        depositFee: u.depositFee,
        withdrawalFee: u.withdrawalFee,
        transactionCount: u.transactions.length,
        createdAt: u.createdAt,
      }))

    return NextResponse.json({ users })
  } catch {
    return NextResponse.json({ error: "Erro interno" }, { status: 500 })
  }
}

export async function PUT(req: NextRequest) {
  try {
    const { userId, action, depositFee, withdrawalFee } = await req.json()
    const data = readData()
    const user = data.users.find((u) => u.id === userId)

    if (!user) {
      return NextResponse.json({ error: "Usuario nao encontrado" }, { status: 404 })
    }

    if (action === "approve") {
      user.approved = true
    } else if (action === "reject") {
      user.approved = false
    } else if (action === "update_fees") {
      if (depositFee !== undefined) user.depositFee = depositFee
      if (withdrawalFee !== undefined) user.withdrawalFee = withdrawalFee
    }

    writeData(data)
    return NextResponse.json({ message: "Usuario atualizado com sucesso" })
  } catch {
    return NextResponse.json({ error: "Erro interno" }, { status: 500 })
  }
}
