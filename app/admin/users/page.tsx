"use client"

import { useEffect, useState, useCallback } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { UserCheck, UserX, Users } from "lucide-react"

interface AdminUser {
  id: string
  name: string
  email: string
  document: string
  approved: boolean
  balance: number
  depositFee: number
  withdrawalFee: number
  transactionCount: number
  createdAt: string
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([])
  const [loading, setLoading] = useState<string | null>(null)

  const fetchUsers = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/users")
      const data = await res.json()
      setUsers(data.users || [])
    } catch {
      // ignore
    }
  }, [])

  useEffect(() => {
    fetchUsers()
  }, [fetchUsers])

  async function handleAction(userId: string, action: string) {
    setLoading(userId)
    try {
      await fetch("/api/admin/users", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, action }),
      })
      fetchUsers()
    } catch {
      // ignore
    } finally {
      setLoading(null)
    }
  }

  const pendingUsers = users.filter((u) => !u.approved)
  const approvedUsers = users.filter((u) => u.approved)

  return (
    <div className="p-6 flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">Usuarios</h1>
        <Badge variant="secondary" className="bg-secondary text-foreground">
          <Users className="w-3 h-3 mr-1" />
          {users.length} total
        </Badge>
      </div>

      {pendingUsers.length > 0 && (
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-foreground flex items-center gap-2">
              <UserX className="w-5 h-5 text-chart-4" />
              Pendentes de Aprovacao ({pendingUsers.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {pendingUsers.map((user) => (
              <div
                key={user.id}
                className="flex items-center justify-between p-4 rounded-lg bg-secondary border border-border"
              >
                <div>
                  <p className="text-sm font-medium text-foreground">{user.name}</p>
                  <p className="text-xs text-muted-foreground">{user.email}</p>
                  <p className="text-xs text-muted-foreground">CPF/CNPJ: {user.document}</p>
                  <p className="text-xs text-muted-foreground">
                    Criado em: {new Date(user.createdAt).toLocaleString("pt-BR")}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={() => handleAction(user.id, "approve")}
                    disabled={loading === user.id}
                    size="sm"
                    className="bg-primary text-primary-foreground hover:bg-primary/90"
                  >
                    <UserCheck className="w-4 h-4 mr-1" />
                    Aprovar
                  </Button>
                  <Button
                    onClick={() => handleAction(user.id, "reject")}
                    disabled={loading === user.id}
                    variant="outline"
                    size="sm"
                    className="border-destructive text-destructive hover:bg-destructive/10"
                  >
                    <UserX className="w-4 h-4 mr-1" />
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
          <CardTitle className="text-foreground flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-primary" />
            Usuarios Aprovados ({approvedUsers.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {approvedUsers.length === 0 ? (
            <p className="text-muted-foreground text-sm text-center py-4">Nenhum usuario aprovado ainda.</p>
          ) : (
            <div className="flex flex-col gap-3">
              {approvedUsers.map((user) => (
                <div
                  key={user.id}
                  className="flex items-center justify-between p-4 rounded-lg bg-secondary border border-border"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-foreground">{user.name}</p>
                      <Badge variant="default" className="bg-primary/20 text-primary text-xs">Aprovado</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">{user.email}</p>
                    <p className="text-xs text-muted-foreground">
                      Saldo: R$ {user.balance.toFixed(2).replace(".", ",")} | Transacoes: {user.transactionCount}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Taxa dep: R$ {user.depositFee.toFixed(2).replace(".", ",")} | Taxa saq: R$ {user.withdrawalFee.toFixed(2).replace(".", ",")}
                    </p>
                  </div>
                  <Button
                    onClick={() => handleAction(user.id, "reject")}
                    disabled={loading === user.id}
                    variant="outline"
                    size="sm"
                    className="border-border text-muted-foreground hover:text-destructive hover:border-destructive"
                  >
                    Desativar
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
