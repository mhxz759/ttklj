"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  LayoutDashboard,
  ArrowDownToLine,
  ArrowUpFromLine,
  Key,
  HelpCircle,
  LogOut,
  ArrowRightLeft,
  Bell,
  Wallet,
} from "lucide-react"
import { useEffect, useState } from "react"

interface UserData {
  id: string
  name: string
  email: string
  role: string
  balance: number
}

const userLinks = [
  { href: "/dashboard", label: "Painel", icon: LayoutDashboard, section: "Geral" },
  { href: "/dashboard/deposits", label: "Depositos", icon: ArrowDownToLine, section: "Transacoes" },
  { href: "/dashboard/withdrawals", label: "Saques", icon: ArrowUpFromLine, section: "Transacoes" },
  { href: "/dashboard/api", label: "Minha API", icon: Key, section: "Sistema" },
  { href: "/dashboard/support", label: "Suporte", icon: HelpCircle, section: "Sistema" },
]

export function DashboardSidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const [user, setUser] = useState<UserData | null>(null)

  useEffect(() => {
    const stored = localStorage.getItem("user")
    if (stored) {
      setUser(JSON.parse(stored))
    } else {
      router.push("/")
    }
  }, [router])

  function handleLogout() {
    localStorage.removeItem("user")
    router.push("/")
  }

  const sections = userLinks.reduce<Record<string, typeof userLinks>>((acc, link) => {
    if (!acc[link.section]) acc[link.section] = []
    acc[link.section].push(link)
    return acc
  }, {})

  return (
    <aside className="w-64 min-h-screen bg-card border-r border-border flex flex-col">
      <div className="p-6">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary">
            <ArrowRightLeft className="w-4 h-4 text-primary-foreground" />
          </div>
          <span className="text-xl font-bold text-foreground tracking-tight">FlowPay</span>
        </div>
      </div>

      <div className="px-4 flex flex-col gap-1 mb-4">
        <Link
          href="/dashboard"
          className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:bg-secondary transition-colors"
        >
          <Bell className="w-4 h-4" />
          <span>Notificacoes</span>
          <span className="ml-auto text-xs bg-secondary px-2 py-0.5 rounded-full">0</span>
        </Link>
        <div className="flex items-center gap-3 px-3 py-2 rounded-lg bg-secondary">
          <Wallet className="w-4 h-4 text-primary" />
          <span className="text-sm text-foreground">Saldo</span>
          <span className="ml-auto text-sm font-semibold text-primary">
            R$ {(user?.balance || 0).toFixed(2).replace(".", ",")}
          </span>
        </div>
      </div>

      <nav className="flex-1 px-4 flex flex-col gap-1">
        {Object.entries(sections).map(([section, links]) => (
          <div key={section} className="mb-3">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-3 mb-2">
              {section}
            </p>
            {links.map((link) => {
              const isActive = pathname === link.href
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors",
                    isActive
                      ? "bg-primary/10 text-primary font-medium"
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                  )}
                >
                  <link.icon className="w-4 h-4" />
                  <span>{link.label}</span>
                </Link>
              )
            })}
          </div>
        ))}
      </nav>

      <div className="p-4 border-t border-border">
        <div className="flex items-center gap-3 px-3 py-2">
          <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
            <span className="text-xs font-bold text-primary">
              {user?.name?.charAt(0).toUpperCase() || "U"}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground truncate">{user?.name || "Usuario"}</p>
            <p className="text-xs text-muted-foreground truncate">{user?.email || ""}</p>
          </div>
          <button onClick={handleLogout} className="text-muted-foreground hover:text-destructive transition-colors" aria-label="Sair">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  )
}
