"use client"

import { useEffect, useState, useCallback } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Settings, Save, Check } from "lucide-react"

interface AdminUser {
  id: string
  name: string
  email: string
  depositFee: number
  withdrawalFee: number
  approved: boolean
}

export default function AdminFeesPage() {
  const [users, setUsers] = useState<AdminUser[]>([])
  const [fees, setFees] = useState<Record<string, { depositFee: string; withdrawalFee: string }>>({})
  const [saving, setSaving] = useState<string | null>(null)
  const [saved, setSaved] = useState<string | null>(null)

  const fetchUsers = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/users")
      const data = await res.json()
      const userList: AdminUser[] = data.users || []
      setUsers(userList)
      const initialFees: Record<string, { depositFee: string; withdrawalFee: string }> = {}
      userList.forEach((u) => {
        initialFees[u.id] = {
          depositFee: u.depositFee.toString(),
          withdrawalFee: u.withdrawalFee.toString(),
        }
      })
      setFees(initialFees)
    } catch {
      // ignore
    }
  }, [])

  useEffect(() => {
    fetchUsers()
  }, [fetchUsers])

  async function handleSaveFees(userId: string) {
    setSaving(userId)
    try {
      await fetch("/api/admin/users", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          action: "update_fees",
          depositFee: parseFloat(fees[userId]?.depositFee || "1.5"),
          withdrawalFee: parseFloat(fees[userId]?.withdrawalFee || "0.5"),
        }),
      })
      setSaved(userId)
      setTimeout(() => setSaved(null), 2000)
    } catch {
      // ignore
    } finally {
      setSaving(null)
    }
  }

  return (
    <div className="p-6 flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">Taxas de Usuario</h1>
      </div>

      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-foreground flex items-center gap-2">
            <Settings className="w-5 h-5 text-primary" />
            Configurar Taxas por Usuario
          </CardTitle>
          <CardDescription className="text-muted-foreground">
            Defina taxas individuais de deposito e saque para cada usuario.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {users.length === 0 ? (
            <p className="text-muted-foreground text-sm text-center py-8">
              Nenhum usuario cadastrado.
            </p>
          ) : (
            <div className="flex flex-col gap-4">
              {users.map((user) => (
                <div
                  key={user.id}
                  className="p-4 rounded-lg bg-secondary border border-border"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="text-sm font-medium text-foreground">{user.name}</p>
                      <p className="text-xs text-muted-foreground">{user.email}</p>
                    </div>
                    {!user.approved && (
                      <span className="text-xs bg-chart-4/20 text-chart-4 px-2 py-0.5 rounded-full">
                        Pendente
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                    <div className="flex flex-col gap-1">
                      <Label className="text-xs text-muted-foreground">Taxa de Deposito (R$)</Label>
                      <Input
                        type="number"
                        step="0.01"
                        min="0"
                        value={fees[user.id]?.depositFee || ""}
                        onChange={(e) =>
                          setFees((prev) => ({
                            ...prev,
                            [user.id]: { ...prev[user.id], depositFee: e.target.value },
                          }))
                        }
                        className="bg-background border-border text-foreground"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <Label className="text-xs text-muted-foreground">Taxa de Saque (R$)</Label>
                      <Input
                        type="number"
                        step="0.01"
                        min="0"
                        value={fees[user.id]?.withdrawalFee || ""}
                        onChange={(e) =>
                          setFees((prev) => ({
                            ...prev,
                            [user.id]: { ...prev[user.id], withdrawalFee: e.target.value },
                          }))
                        }
                        className="bg-background border-border text-foreground"
                      />
                    </div>
                    <Button
                      onClick={() => handleSaveFees(user.id)}
                      disabled={saving === user.id}
                      className="bg-primary text-primary-foreground hover:bg-primary/90"
                    >
                      {saved === user.id ? (
                        <>
                          <Check className="w-4 h-4 mr-1" />
                          Salvo
                        </>
                      ) : (
                        <>
                          <Save className="w-4 h-4 mr-1" />
                          {saving === user.id ? "Salvando..." : "Salvar"}
                        </>
                      )}
                    </Button>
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
