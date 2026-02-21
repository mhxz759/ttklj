"use client"

import { useEffect, useState, useCallback } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowUpFromLine, CheckCircle, XCircle } from "lucide-react"

interface Withdrawal {
  id: string
  userId: string
  userName: string
  userEmail: string
  amount: number
  fee: number
  netAmount: number
  pixKey: string
  pixKeyType: string
  name: string
  document: string
  status: string
  createdAt: string
}

export default function AdminWithdrawalsPage() {
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([])
  const [loading, setLoading] = useState<string | null>(null)

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/withdrawals")
      const data = await res.json()
      setWithdrawals(data.withdrawals || [])
    } catch {
      // ignore
    }
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  async function handleAction(withdrawalId: string, userId: string, action: string) {
    setLoading(withdrawalId)
    try {
      await fetch("/api/admin/withdrawals", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ withdrawalId, userId, action }),
      })
      fetchData()
    } catch {
      // ignore
    } finally {
      setLoading(null)
    }
  }

  function statusBadge(status: string) {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      pending: "secondary",
      approved: "default",
      rejected: "destructive",
    }
    const labels: Record<string, string> = {
      pending: "Pendente",
      approved: "Aprovado",
      rejected: "Rejeitado",
    }
    return <Badge variant={variants[status] || "secondary"}>{labels[status] || status}</Badge>
  }

  const pending = withdrawals.filter((w) => w.status === "pending")
  const processed = withdrawals.filter((w) => w.status !== "pending")

  return (
    <div className="p-6 flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">Saques</h1>
        <Badge variant="secondary" className="bg-secondary text-foreground">
          <ArrowUpFromLine className="w-3 h-3 mr-1" />
          {pending.length} pendentes
        </Badge>
      </div>

      {pending.length > 0 && (
        <Card className="bg-card border-border border-l-4 border-l-chart-4">
          <CardHeader>
            <CardTitle className="text-foreground">Saques Pendentes</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {pending.map((w) => (
              <div
                key={w.id}
                className="flex items-start justify-between p-4 rounded-lg bg-secondary border border-border"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold text-foreground">
                      R$ {w.amount.toFixed(2).replace(".", ",")}
                    </p>
                    {statusBadge(w.status)}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Usuario: {w.userName} ({w.userEmail})
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Recebedor: {w.name} - {w.document}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Chave PIX ({w.pixKeyType}): {w.pixKey}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Taxa: R$ {w.fee.toFixed(2).replace(".", ",")}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(w.createdAt).toLocaleString("pt-BR")}
                  </p>
                </div>
                <div className="flex flex-col gap-2">
                  <Button
                    onClick={() => handleAction(w.id, w.userId, "approve")}
                    disabled={loading === w.id}
                    size="sm"
                    className="bg-primary text-primary-foreground hover:bg-primary/90"
                  >
                    <CheckCircle className="w-4 h-4 mr-1" />
                    Aprovar
                  </Button>
                  <Button
                    onClick={() => handleAction(w.id, w.userId, "reject")}
                    disabled={loading === w.id}
                    variant="outline"
                    size="sm"
                    className="border-destructive text-destructive hover:bg-destructive/10"
                  >
                    <XCircle className="w-4 h-4 mr-1" />
                    Rejeitar
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-foreground">Saques Processados</CardTitle>
        </CardHeader>
        <CardContent>
          {processed.length === 0 ? (
            <p className="text-muted-foreground text-sm text-center py-8">
              Nenhum saque processado ainda.
            </p>
          ) : (
            <div className="flex flex-col gap-3">
              {processed
                .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                .map((w) => (
                  <div
                    key={w.id}
                    className="flex items-center justify-between p-4 rounded-lg bg-secondary border border-border"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-foreground">
                          R$ {w.amount.toFixed(2).replace(".", ",")}
                        </p>
                        {statusBadge(w.status)}
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {w.userName} - Chave: {w.pixKey}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(w.createdAt).toLocaleString("pt-BR")}
                      </p>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
