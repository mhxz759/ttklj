import { NextRequest, NextResponse } from "next/server"
import { readData } from "@/lib/data"

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json()

    if (!email || !password) {
      return NextResponse.json({ error: "Email e senha sao obrigatorios" }, { status: 400 })
    }

    const data = readData()
    const user = data.users.find((u) => u.email === email && u.password === password)

    if (!user) {
      return NextResponse.json({ error: "Credenciais invalidas" }, { status: 401 })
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
      },
    })
  } catch {
    return NextResponse.json({ error: "Erro interno" }, { status: 500 })
  }
}
