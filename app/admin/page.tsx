"use client"

import { useEffect, useState, useCallback } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Users,
  ArrowDownToLine,
  ArrowUpFromLine,
  DollarSign,
  Wallet,
  TrendingUp,
  Clock,
  CheckCircle,
} from "lucide-react"

interface AdminStats {
  admin: {
    totalDepositFees: number
    totalWithdrawalFees: number
    totalFeesCollected: number
    feesWithdrawn: number
    feesBalance: number
  }
  stats: {
    totalUsers: number
    approvedUsers: number
    pendingUsers: number
    totalDepositsGross: number
    totalDepositsNet: number
    totalWithdrawals: number
    totalTransactions: number
    pendingWithdrawals: number
  }
}

export default function AdminDashboard() {
  const [data, setData] = useState<AdminStats | null>(null)

  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/stats")
      const json = await res.json()
      setData(json)
    } catch {
      // ignore
    }
  }, [])

  useEffect(() => {
    fetchStats()
  }, [fetchStats])

  if (!data) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-muted-foreground">Carregando...</div>
      </div>
    )
  }

  const stats = [
    {
      title: "Total de Usuarios",
      value: data.stats.totalUsers,
      subtitle: `${data.stats.approvedUsers} aprovados, ${data.stats.pendingUsers} pendentes`,
      icon: Users,
      color: "text-chart-3",
    },
    {
      title: "Depositos Brutos",
      value: `R$ ${data.stats.totalDepositsGross.toFixed(2).replace(".", ",")}`,
      subtitle: `${data.stats.totalTransactions} transacoes`,
      icon: ArrowDownToLine,
      color: "text-primary",
    },
    {
      title: "Total de Saques",
      value: `R$ ${data.stats.totalWithdrawals.toFixed(2).replace(".", ",")}`,
      subtitle: `${data.stats.pendingWithdrawals} pendentes`,
      icon: ArrowUpFromLine,
      color: "text-chart-1",
    },
    {
      title: "Taxas Coletadas",
      value: `R$ ${data.admin.totalFeesCollected.toFixed(2).replace(".", ",")}`,
      subtitle: "Total geral de taxas",
      icon: DollarSign,
      color: "text-chart-4",
    },
  ]

  const feeStats = [
    {
      title: "Taxas de Depositos",
      value: `R$ ${data.admin.totalDepositFees.toFixed(2).replace(".", ",")}`,
      icon: TrendingUp,
    },
    {
      title: "Taxas de Saques",
      value: `R$ ${data.admin.totalWithdrawalFees.toFixed(2).replace(".", ",")}`,
      icon: ArrowUpFromLine,
    },
    {
      title: "Taxas Sacadas",
      value: `R$ ${data.admin.feesWithdrawn.toFixed(2).replace(".", ",")}`,
      icon: CheckCircle,
    },
    {
      title: "Saldo de Taxas",
      value: `R$ ${data.admin.feesBalance.toFixed(2).replace(".", ",")}`,
      icon: Wallet,
    },
  ]

  return (
    <div className="p-6 flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">Dashboard Admin</h1>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Clock className="w-4 h-4" />
          <span>{new Date().toLocaleDateString("pt-BR")}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.title} className="bg-card border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-normal text-muted-foreground flex items-center gap-2">
                <stat.icon className={`w-4 h-4 ${stat.color}`} />
                {stat.title}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-foreground">{stat.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{stat.subtitle}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <h2 className="text-lg font-bold text-foreground">Resumo de Taxas</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {feeStats.map((stat) => (
          <Card key={stat.title} className="bg-card border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-normal text-muted-foreground flex items-center gap-2">
                <stat.icon className="w-4 h-4 text-primary" />
                {stat.title}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xl font-bold text-foreground">{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
