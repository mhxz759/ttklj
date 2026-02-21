"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  LayoutDashboard,
  Users,
  ArrowDownToLine,
  ArrowUpFromLine,
  Settings,
  DollarSign,
  LogOut,
  ArrowRightLeft,
  Shield,
} from "lucide-react"

const adminLinks = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, section: "Geral" },
  { href: "/admin/users", label: "Usuarios", icon: Users, section: "Gerenciamento" },
  { href: "/admin/deposits", label: "Depositos", icon: ArrowDownToLine, section: "Gerenciamento" },
  { href: "/admin/withdrawals", label: "Saques", icon: ArrowUpFromLine, section: "Gerenciamento" },
  { href: "/admin/fees", label: "Taxas de Usuario", icon: Settings, section: "Sistema" },
  { href: "/admin/finances", label: "Financeiro", icon: DollarSign, section: "Sistema" },
]

export function AdminSidebar() {
  const pathname = usePathname()
  const router = useRouter()

  function handleLogout() {
    localStorage.removeItem("user")
    router.push("/")
  }

  const sections = adminLinks.reduce<Record<string, typeof adminLinks>>((acc, link) => {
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
          <span className="text-xs bg-primary/20 text-primary px-2 py-0.5 rounded-full font-medium">
            Admin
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
            <Shield className="w-4 h-4 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground">Admin</p>
            <p className="text-xs text-muted-foreground">adminlynx@gmail.com</p>
          </div>
          <button onClick={handleLogout} className="text-muted-foreground hover:text-destructive transition-colors" aria-label="Sair">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  )
}
