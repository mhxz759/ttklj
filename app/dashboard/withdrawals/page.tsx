"use client"

import { useEffect, useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowUpFromLine } from "lucide-react"

interface WithdrawalRequest {
  id: string
  amount: number
  fee: number
  netAmount: number
  pixKey: string
  pixKeyType: string
  status: string
  createdAt: string
}

export default function WithdrawalsPage() {
  const router = useRouter()
  const [userId, setUserId] = useState("")
  const [approved, setApproved] = useState(false)
  const [balance, setBalance] = useState(0)
  const [withdrawalFee, setWithdrawalFee] = useState(0.5)
  const [amount, setAmount] = useState("")
  const [pixKey, setPixKey] = useState("")
  const [pixKeyType, setPixKeyType] = useState("")
  const [name, setName] = useState("")
  const [document, setDocument] = useState("")
  const [loading, setLoading] = useState(false)
  const [withdrawals, setWithdrawals] = useState<WithdrawalRequest[]>([])
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  const fetchData = useCallback(async () => {
    const stored = localStorage.getItem("user")
    if (!stored) {
      router.push("/")
      return
    }
    const user = JSON.parse(stored)
    setUserId(user.id)
    setApproved(user.approved)
    setWithdrawalFee(user.withdrawalFee)

    try {
      const res = await fetch(`/api/user/${user.id}`)
      const data = await res.json()
      if (data.user) {
        setBalance(data.user.balance)
        setWithdrawals(data.user.withdrawalRequests || [])
        setApproved(data.user.approved)
        setWithdrawalFee(data.user.withdrawalFee)
      }
    } catch {
      // ignore
    }
  }, [router])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  async function handleWithdraw(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError("")
    setSuccess("")

    try {
      const res = await fetch("/api/withdraw", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          amount: parseFloat(amount),
          pixKey,
          pixKeyType,
          name,
          document,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error)
        return
      }
      setSuccess(data.message)
      setAmount("")
      setPixKey("")
      setPixKeyType("")
      setName("")
      setDocument("")
      fetchData()
    } catch {
      setError("Erro ao solicitar saque")
    } finally {
      setLoading(false)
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

  if (!approved) {
    return (
      <div className="p-6">
        <Card className="bg-card border-border">
          <CardContent className="p-8 text-center">
            <ArrowUpFromLine className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-bold text-foreground mb-2">Conta pendente de aprovacao</h2>
            <p className="text-muted-foreground">
              Sua conta ainda nao foi aprovada pelo administrador. Aguarde a aprovacao para solicitar saques.
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="p-6 flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-foreground">Saques</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-foreground">Solicitar Saque PIX</CardTitle>
            <CardDescription className="text-muted-foreground">
              Saldo disponivel: R$ {balance.toFixed(2).replace(".", ",")} | Taxa: R$ {withdrawalFee.toFixed(2).replace(".", ",")}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {error && (
              <div className="mb-4 p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm">
                {error}
              </div>
            )}
            {success && (
              <div className="mb-4 p-3 rounded-lg bg-primary/10 border border-primary/20 text-primary text-sm">
                {success}
              </div>
            )}

            <form onSubmit={handleWithdraw} className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Label className="text-foreground">Valor do saque (R$)</Label>
                <Input
                  type="number"
                  step="0.01"
                  min="1"
                  placeholder="50.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                  className="bg-secondary border-border text-foreground"
                />
                {amount && (
                  <p className="text-xs text-muted-foreground">
                    Total debitado: R$ {(parseFloat(amount) + withdrawalFee).toFixed(2).replace(".", ",")} (valor + taxa)
                  </p>
                )}
              </div>
              <div className="flex flex-col gap-2">
                <Label className="text-foreground">Tipo da chave PIX</Label>
                <Select value={pixKeyType} onValueChange={setPixKeyType} required>
                  <SelectTrigger className="bg-secondary border-border text-foreground">
                    <SelectValue placeholder="Selecione o tipo" />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-border">
                    <SelectItem value="cpf">CPF</SelectItem>
                    <SelectItem value="cnpj">CNPJ</SelectItem>
                    <SelectItem value="email">Email</SelectItem>
                    <SelectItem value="phone">Telefone</SelectItem>
                    <SelectItem value="random">Chave Aleatoria</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-2">
                <Label className="text-foreground">Chave PIX</Label>
                <Input
                  placeholder="Sua chave PIX"
                  value={pixKey}
                  onChange={(e) => setPixKey(e.target.value)}
                  required
                  className="bg-secondary border-border text-foreground"
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label className="text-foreground">Nome do recebedor</Label>
                <Input
                  placeholder="Nome completo"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="bg-secondary border-border text-foreground"
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label className="text-foreground">CPF/CNPJ do recebedor</Label>
                <Input
                  placeholder="000.000.000-00"
                  value={document}
                  onChange={(e) => setDocument(e.target.value)}
                  required
                  className="bg-secondary border-border text-foreground"
                />
              </div>
              <Button type="submit" disabled={loading} className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
                <ArrowUpFromLine className="w-4 h-4 mr-2" />
                {loading ? "Solicitando..." : "Solicitar Saque"}
              </Button>
              <p className="text-xs text-muted-foreground text-center">
                Os saques sao aprovados manualmente pelo administrador.
              </p>
            </form>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-foreground">Historico de Saques</CardTitle>
          </CardHeader>
          <CardContent>
            {withdrawals.length === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-8">
                Nenhum saque encontrado.
              </p>
            ) : (
              <div className="flex flex-col gap-3 max-h-96 overflow-auto">
                {withdrawals
                  .slice()
                  .reverse()
                  .map((w) => (
                    <div
                      key={w.id}
                      className="flex items-center justify-between p-3 rounded-lg bg-secondary border border-border"
                    >
                      <div>
                        <p className="text-sm font-medium text-foreground">
                          R$ {w.amount.toFixed(2).replace(".", ",")}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(w.createdAt).toLocaleString("pt-BR")}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Chave: {w.pixKey} | Taxa: R$ {w.fee.toFixed(2).replace(".", ",")}
                        </p>
                      </div>
                      {statusBadge(w.status)}
                    </div>
                  ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
