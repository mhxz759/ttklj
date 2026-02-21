import { NextRequest, NextResponse } from "next/server"
import { readData, writeData, generateId, generateApiKey } from "@/lib/data"

export async function POST(req: NextRequest) {
  try {
    const { name, email, password, document } = await req.json()

    if (!name || !email || !password || !document) {
      return NextResponse.json({ error: "Todos os campos sao obrigatorios" }, { status: 400 })
    }

    const data = readData()

    if (data.users.find((u) => u.email === email)) {
      return NextResponse.json({ error: "Email ja cadastrado" }, { status: 400 })
    }

    const newUser = {
      id: generateId(),
      name,
      email,
      password,
      document,
      approved: false,
      role: "user" as const,
      balance: 0,
      depositFee: 1.5,
      withdrawalFee: 0.5,
      transactions: [],
      withdrawalRequests: [],
      apiKey: generateApiKey(),
      createdAt: new Date().toISOString(),
    }

    data.users.push(newUser)
    writeData(data)

    return NextResponse.json({ message: "Conta criada com sucesso! Aguarde aprovacao do admin.", user: { id: newUser.id, name: newUser.name, email: newUser.email } })
  } catch {
    return NextResponse.json({ error: "Erro interno" }, { status: 500 })
  }
}
