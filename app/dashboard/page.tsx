"use client"

import { useEffect, useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Wallet, ArrowDownToLine, ArrowUpFromLine, TrendingUp } from "lucide-react"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts"

interface Transaction {
  id: string
  type: string
  amount: number
  fee: number
  netAmount: number
  status: string
  createdAt: string
}

interface UserData {
  id: string
  name: string
  balance: number
  depositFee: number
  withdrawalFee: number
  transactions: Transaction[]
}

export default function DashboardPage() {
  const router = useRouter()
  const [userData, setUserData] = useState<UserData | null>(null)
  const [loading, setLoading] = useState(true)

  const fetchUserData = useCallback(async () => {
    const stored = localStorage.getItem("user")
    if (!stored) {
      router.push("/")
      return
    }
    const user = JSON.parse(stored)
    try {
      const res = await fetch(`/api/user/${user.id}`)
      const data = await res.json()
      if (data.user) {
        setUserData(data.user)
        localStorage.setItem(
          "user",
          JSON.stringify({ ...user, balance: data.user.balance })
        )
      }
    } catch {
      // ignore
    } finally {
      setLoading(false)
    }
  }, [router])

  useEffect(() => {
    fetchUserData()
  }, [fetchUserData])

  if (loading || !userData) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-muted-foreground">Carregando...</div>
      </div>
    )
  }

  const deposits = userData.transactions.filter((t) => t.type === "deposit")
  const withdrawals = userData.transactions.filter((t) => t.type === "withdrawal")

  const totalDepositsGross = deposits.filter((d) => d.status === "paid").reduce((s, d) => s + d.amount, 0)
  const totalDepositsNet = deposits.filter((d) => d.status === "paid").reduce((s, d) => s + d.netAmount, 0)
  const totalWithdrawals = withdrawals.reduce((s, w) => s + w.amount, 0)

  // Build chart data by grouping by date
  const chartMap = new Map<string, { date: string; depositos: number; saques: number }>()
  userData.transactions.forEach((t) => {
    const date = new Date(t.createdAt).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })
    const existing = chartMap.get(date) || { date, depositos: 0, saques: 0 }
    if (t.type === "deposit" && t.status === "paid") existing.depositos += t.amount
    if (t.type === "withdrawal") existing.saques += t.amount
    chartMap.set(date, existing)
  })
  const chartData = Array.from(chartMap.values())

  const stats = [
    {
      title: "Saldo Disponivel",
      value: `R$ ${userData.balance.toFixed(2).replace(".", ",")}`,
      subtitle: "Saldo disponivel para solicitacao de saque",
      icon: Wallet,
    },
    {
      title: "Total de Depositos Brutos",
      value: `R$ ${totalDepositsGross.toFixed(2).replace(".", ",")}`,
      subtitle: "Ultimo 30 dia(s).",
      icon: ArrowDownToLine,
    },
    {
      title: "Total de Depositos Liquidos",
      value: `R$ ${totalDepositsNet.toFixed(2).replace(".", ",")}`,
      subtitle: "Ultimo 30 dia(s).",
      icon: TrendingUp,
    },
    {
      title: "Valor total de saques",
      value: `R$ ${totalWithdrawals.toFixed(2).replace(".", ",")}`,
      subtitle: "Ultimo 30 dia(s).",
      icon: ArrowUpFromLine,
    },
  ]

  return (
    <div className="p-6 flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">Painel</h1>
        <span className="text-sm text-muted-foreground bg-secondary px-3 py-1.5 rounded-lg">
          Ultimos 30 dias
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.title} className="bg-card border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-normal text-muted-foreground flex items-center gap-2">
                <stat.icon className="w-4 h-4" />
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-foreground">Depositos por Periodo</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#30363d" />
                  <XAxis dataKey="date" stroke="#7d8590" fontSize={12} />
                  <YAxis stroke="#7d8590" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#161b22",
                      border: "1px solid #30363d",
                      borderRadius: "8px",
                      color: "#e6edf3",
                    }}
                  />
                  <Line type="monotone" dataKey="depositos" stroke="#f472b6" strokeWidth={2} dot={{ fill: "#f472b6" }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-foreground">Saidas de caixa por Periodo</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#30363d" />
                  <XAxis dataKey="date" stroke="#7d8590" fontSize={12} />
                  <YAxis stroke="#7d8590" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#161b22",
                      border: "1px solid #30363d",
                      borderRadius: "8px",
                      color: "#e6edf3",
                    }}
                  />
                  <Line type="monotone" dataKey="saques" stroke="#f472b6" strokeWidth={2} dot={{ fill: "#f472b6" }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-foreground">Depositos / Saques por Periodo</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#30363d" />
                <XAxis dataKey="date" stroke="#7d8590" fontSize={12} />
                <YAxis stroke="#7d8590" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#161b22",
                    border: "1px solid #30363d",
                    borderRadius: "8px",
                    color: "#e6edf3",
                  }}
                />
                <Legend />
                <Line type="monotone" dataKey="depositos" stroke="#22c55e" strokeWidth={2} dot={{ fill: "#22c55e" }} name="Depositos" />
                <Line type="monotone" dataKey="saques" stroke="#60a5fa" strokeWidth={2} dot={{ fill: "#60a5fa" }} name="Saques" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
