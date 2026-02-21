import { NextRequest, NextResponse } from "next/server"
import { readData, writeData } from "@/lib/data"

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { id, status, e2e_id, type } = body

    if (!id) {
      return NextResponse.json({ error: "Missing transaction ID" }, { status: 400 })
    }

    const data = readData()

    // Find the user and transaction with this external ID
    for (const user of data.users) {
      const tx = user.transactions.find((t) => t.externalId === id)
      if (tx) {
        const oldStatus = tx.status
        tx.status = status === "paid" ? "paid" : status === "canceled" ? "rejected" : status === "expired" ? "expired" : tx.status
        tx.e2eId = e2e_id || tx.e2eId
        tx.updatedAt = new Date().toISOString()

        // If deposit was paid, credit the user balance (minus fee)
        if (type === "deposit" && status === "paid" && oldStatus !== "paid") {
          user.balance += tx.netAmount
          // Track admin fees
          data.admin.totalDepositFees += tx.fee
          data.admin.totalFeesCollected += tx.fee
          data.admin.feesBalance += tx.fee
        }

        writeData(data)
        return NextResponse.json({ message: "Webhook processed" })
      }
    }

    return NextResponse.json({ message: "Transaction not found, ignored" })
  } catch (error) {
    console.error("Webhook error:", error)
    return NextResponse.json({ error: "Webhook processing error" }, { status: 500 })
  }
}
