import { NextRequest, NextResponse } from "next/server"
import { readData, writeData, generateId } from "@/lib/data"

const API_BASE = "https://api.virtualpay.online/v2"
const CLIENT_ID = "KgLm92McqSw9tP5diwvteBFjN0FipmHY"
const CLIENT_SECRET = "2cc95779ba94bd93d2af39fced5cd966b48caee815a2086770f2444e1e9b3d70"

export async function POST(req: NextRequest) {
  try {
    const { userId, amount, name, document, email, description } = await req.json()

    if (!userId || !amount || !name || !document) {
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

    const fee = user.depositFee
    const totalAmount = amount

    // Call VirtualPay API to create deposit
    let apiResponse: Record<string, unknown> | null = null
    try {
      const res = await fetch(`${API_BASE}/transactions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-client-id": CLIENT_ID,
          "x-client-secret": CLIENT_SECRET,
        },
        body: JSON.stringify({
          type: "deposit",
          amount: totalAmount,
          description: description || `Deposito - ${user.name}`,
          reference: `dep-${userId}-${Date.now()}`,
          payment_method: "pix",
          name,
          document,
          email: email || user.email,
          phone: "",
        }),
      })
      apiResponse = await res.json()
    } catch (apiError) {
      console.error("VirtualPay API error:", apiError)
    }

    const txId = generateId()
    const transaction = {
      id: txId,
      type: "deposit" as const,
      amount: totalAmount,
      fee,
      netAmount: totalAmount - fee,
      status: "pending" as const,
      copyPaste: (apiResponse as Record<string, unknown>)?.copy_paste as string || "",
      externalId: (apiResponse as Record<string, unknown>)?.id as string || "",
      e2eId: "",
      description: description || `Deposito PIX`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    user.transactions.push(transaction)
    writeData(data)

    return NextResponse.json({
      transaction,
      pixCopyPaste: transaction.copyPaste,
      message: "PIX gerado com sucesso! Copie o codigo e pague.",
    })
  } catch (error) {
    console.error("Deposit error:", error)
    return NextResponse.json({ error: "Erro ao gerar deposito" }, { status: 500 })
  }
}
