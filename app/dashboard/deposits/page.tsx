"use client"

import { useEffect, useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowDownToLine, Copy, Check } from "lucide-react"

interface Transaction {
  id: string
  type: string
  amount: number
  fee: number
  netAmount: number
  status: string
  copyPaste?: string
  createdAt: string
}

export default function DepositsPage() {
  const router = useRouter()
  const [userId, setUserId] = useState("")
  const [approved, setApproved] = useState(false)
  const [depositFee, setDepositFee] = useState(1.5)
  const [amount, setAmount] = useState("")
  const [name, setName] = useState("")
  const [document, setDocument] = useState("")
  const [description, setDescription] = useState("")
  const [loading, setLoading] = useState(false)
  const [pixCode, setPixCode] = useState("")
  const [copied, setCopied] = useState(false)
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [error, setError] = useState("")

  const fetchData = useCallback(async () => {
    const stored = localStorage.getItem("user")
    if (!stored) {
      router.push("/")
      return
    }
    const user = JSON.parse(stored)
    setUserId(user.id)
    setApproved(user.approved)
    setDepositFee(user.depositFee)

    try {
      const res = await fetch(`/api/user/${user.id}`)
      const data = await res.json()
      if (data.user) {
        setTransactions(data.user.transactions.filter((t: Transaction) => t.type === "deposit"))
        setApproved(data.user.approved)
        setDepositFee(data.user.depositFee)
      }
    } catch {
      // ignore
    }
  }, [router])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  async function handleDeposit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError("")
    setPixCode("")

    try {
      const res = await fetch("/api/deposit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          amount: parseFloat(amount),
          name,
          document,
          description,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error)
        return
      }
      setPixCode(data.pixCopyPaste || "")
      fetchData()
    } catch {
      setError("Erro ao gerar deposito")
    } finally {
      setLoading(false)
    }
  }

  function copyToClipboard() {
    navigator.clipboard.writeText(pixCode)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  function statusBadge(status: string) {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      pending: "secondary",
      paid: "default",
      approved: "default",
      rejected: "destructive",
      expired: "outline",
    }
    const labels: Record<string, string> = {
      pending: "Pendente",
      paid: "Pago",
      approved: "Aprovado",
      rejected: "Rejeitado",
      expired: "Expirado",
    }
    return <Badge variant={variants[status] || "secondary"}>{labels[status] || status}</Badge>
  }

  if (!approved) {
    return (
      <div className="p-6">
        <Card className="bg-card border-border">
          <CardContent className="p-8 text-center">
            <ArrowDownToLine className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-bold text-foreground mb-2">Conta pendente de aprovacao</h2>
            <p className="text-muted-foreground">
              Sua conta ainda nao foi aprovada pelo administrador. Aguarde a aprovacao para gerar depositos PIX.
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="p-6 flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-foreground">Depositos</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-foreground">Gerar Deposito PIX</CardTitle>
            <CardDescription className="text-muted-foreground">
              Taxa de deposito: R$ {depositFee.toFixed(2).replace(".", ",")} por transacao
            </CardDescription>
          </CardHeader>
          <CardContent>
            {error && (
              <div className="mb-4 p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleDeposit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Label className="text-foreground">Valor (R$)</Label>
                <Input
                  type="number"
                  step="0.01"
                  min="1"
                  placeholder="100.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                  className="bg-secondary border-border text-foreground"
                />
                {amount && (
                  <p className="text-xs text-muted-foreground">
                    Voce recebe: R$ {(parseFloat(amount) - depositFee).toFixed(2).replace(".", ",")} (taxa: R$ {depositFee.toFixed(2).replace(".", ",")})
                  </p>
                )}
              </div>
              <div className="flex flex-col gap-2">
                <Label className="text-foreground">Nome do pagador</Label>
                <Input
                  placeholder="Nome completo"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="bg-secondary border-border text-foreground"
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label className="text-foreground">CPF/CNPJ do pagador</Label>
                <Input
                  placeholder="000.000.000-00"
                  value={document}
                  onChange={(e) => setDocument(e.target.value)}
                  required
                  className="bg-secondary border-border text-foreground"
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label className="text-foreground">Descricao (opcional)</Label>
                <Input
                  placeholder="Descricao do deposito"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="bg-secondary border-border text-foreground"
                />
              </div>
              <Button type="submit" disabled={loading} className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
                <ArrowDownToLine className="w-4 h-4 mr-2" />
                {loading ? "Gerando PIX..." : "Gerar PIX"}
              </Button>
            </form>

            {pixCode && (
              <div className="mt-6 p-4 rounded-lg bg-secondary border border-border">
                <p className="text-sm font-medium text-foreground mb-2">PIX Copia e Cola:</p>
                <div className="flex gap-2">
                  <Input
                    value={pixCode}
                    readOnly
                    className="bg-background border-border text-foreground text-xs"
                  />
                  <Button
                    onClick={copyToClipboard}
                    variant="outline"
                    size="icon"
                    className="shrink-0 border-border text-foreground hover:bg-secondary"
                  >
                    {copied ? <Check className="w-4 h-4 text-primary" /> : <Copy className="w-4 h-4" />}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  Copie o codigo acima e pague no seu aplicativo bancario.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-foreground">Historico de Depositos</CardTitle>
          </CardHeader>
          <CardContent>
            {transactions.length === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-8">
                Nenhum deposito encontrado.
              </p>
            ) : (
              <div className="flex flex-col gap-3 max-h-96 overflow-auto">
                {transactions
                  .slice()
                  .reverse()
                  .map((tx) => (
                    <div
                      key={tx.id}
                      className="flex items-center justify-between p-3 rounded-lg bg-secondary border border-border"
                    >
                      <div>
                        <p className="text-sm font-medium text-foreground">
                          R$ {tx.amount.toFixed(2).replace(".", ",")}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(tx.createdAt).toLocaleString("pt-BR")}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Taxa: R$ {tx.fee.toFixed(2).replace(".", ",")} | Liquido: R$ {tx.netAmount.toFixed(2).replace(".", ",")}
                        </p>
                      </div>
                      {statusBadge(tx.status)}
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
