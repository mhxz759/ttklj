"use client"

import { useEffect, useState, useCallback } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowDownToLine } from "lucide-react"

interface Deposit {
  id: string
  amount: number
  fee: number
  netAmount: number
  status: string
  createdAt: string
}

interface UserWithDeposits {
  id: string
  name: string
  email: string
  deposits: Deposit[]
}

export default function AdminDepositsPage() {
  const [usersDeposits, setUsersDeposits] = useState<UserWithDeposits[]>([])

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/users")
      const data = await res.json()
      const users = data.users || []

      const details = await Promise.all(
        users.map(async (u: { id: string; name: string; email: string }) => {
          const r = await fetch(`/api/user/${u.id}`)
          const d = await r.json()
          return {
            id: u.id,
            name: u.name,
            email: u.email,
            deposits: (d.user?.transactions || []).filter((t: { type: string }) => t.type === "deposit"),
          }
        })
      )
      setUsersDeposits(details.filter((u: UserWithDeposits) => u.deposits.length > 0))
    } catch {
      // ignore
    }
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  function statusBadge(status: string) {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      pending: "secondary",
      paid: "default",
      rejected: "destructive",
      expired: "outline",
    }
    const labels: Record<string, string> = {
      pending: "Pendente",
      paid: "Pago",
      rejected: "Rejeitado",
      expired: "Expirado",
    }
    return <Badge variant={variants[status] || "secondary"}>{labels[status] || status}</Badge>
  }

  const allDeposits = usersDeposits.flatMap((u) =>
    u.deposits.map((d) => ({ ...d, userName: u.name, userEmail: u.email }))
  )

  return (
    <div className="p-6 flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">Depositos</h1>
        <Badge variant="secondary" className="bg-secondary text-foreground">
          <ArrowDownToLine className="w-3 h-3 mr-1" />
          {allDeposits.length} total
        </Badge>
      </div>

      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-foreground">Todos os Depositos</CardTitle>
        </CardHeader>
        <CardContent>
          {allDeposits.length === 0 ? (
            <p className="text-muted-foreground text-sm text-center py-8">
              Nenhum deposito encontrado.
            </p>
          ) : (
            <div className="flex flex-col gap-3">
              {allDeposits
                .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                .map((d) => (
                  <div
                    key={d.id}
                    className="flex items-center justify-between p-4 rounded-lg bg-secondary border border-border"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-foreground">
                          R$ {d.amount.toFixed(2).replace(".", ",")}
                        </p>
                        {statusBadge(d.status)}
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {d.userName} ({d.userEmail})
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Taxa: R$ {d.fee.toFixed(2).replace(".", ",")} | Liquido: R$ {d.netAmount.toFixed(2).replace(".", ",")}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(d.createdAt).toLocaleString("pt-BR")}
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
