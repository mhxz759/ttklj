"use client"

import { useEffect, useState, useCallback } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import {
  DollarSign,
  TrendingUp,
  ArrowDownToLine,
  ArrowUpFromLine,
  Wallet,
  CheckCircle,
} from "lucide-react"

interface AdminFinances {
  totalDepositFees: number
  totalWithdrawalFees: number
  totalFeesCollected: number
  feesWithdrawn: number
  feesBalance: number
}

export default function AdminFinancesPage() {
  const [finances, setFinances] = useState<AdminFinances | null>(null)

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/stats")
      const data = await res.json()
      setFinances(data.admin)
    } catch {
      // ignore
    }
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  if (!finances) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-muted-foreground">Carregando...</div>
      </div>
    )
  }

  const cards = [
    {
      title: "Total Taxas Coletadas",
      value: `R$ ${finances.totalFeesCollected.toFixed(2).replace(".", ",")}`,
      subtitle: "Soma de todas as taxas de depositos e saques",
      icon: DollarSign,
      color: "text-primary",
    },
    {
      title: "Taxas de Depositos",
      value: `R$ ${finances.totalDepositFees.toFixed(2).replace(".", ",")}`,
      subtitle: "Total ganho em taxas de depositos",
      icon: ArrowDownToLine,
      color: "text-chart-1",
    },
    {
      title: "Taxas de Saques",
      value: `R$ ${finances.totalWithdrawalFees.toFixed(2).replace(".", ",")}`,
      subtitle: "Total ganho em taxas de saques",
      icon: ArrowUpFromLine,
      color: "text-chart-3",
    },
    {
      title: "Taxas ja Sacadas",
      value: `R$ ${finances.feesWithdrawn.toFixed(2).replace(".", ",")}`,
      subtitle: "Total de taxas que voce ja sacou",
      icon: CheckCircle,
      color: "text-chart-4",
    },
    {
      title: "Saldo Disponivel",
      value: `R$ ${finances.feesBalance.toFixed(2).replace(".", ",")}`,
      subtitle: "Saldo de taxas disponivel para saque",
      icon: Wallet,
      color: "text-primary",
    },
  ]

  return (
    <div className="p-6 flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">Financeiro</h1>
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-primary" />
          <span className="text-sm text-muted-foreground">Resumo financeiro</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((card) => (
          <Card key={card.title} className="bg-card border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-normal text-muted-foreground flex items-center gap-2">
                <card.icon className={`w-4 h-4 ${card.color}`} />
                {card.title}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-foreground">{card.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{card.subtitle}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-foreground flex items-center gap-2">
            <Wallet className="w-5 h-5 text-primary" />
            Saque de Taxas
          </CardTitle>
          <CardDescription className="text-muted-foreground">
            O saque das taxas coletadas e feito manualmente. Entre em contato com o sistema para realizar o saque do saldo disponivel.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="p-4 rounded-lg bg-secondary border border-border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-foreground">Saldo para saque</p>
                <p className="text-2xl font-bold text-primary mt-1">
                  R$ {finances.feesBalance.toFixed(2).replace(".", ",")}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-muted-foreground">Ja sacado</p>
                <p className="text-sm text-muted-foreground">
                  R$ {finances.feesWithdrawn.toFixed(2).replace(".", ",")}
                </p>
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-4">
              Para sacar as taxas, realize manualmente a transferencia do saldo disponivel.
              O controle de saques e registrado automaticamente no sistema.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
