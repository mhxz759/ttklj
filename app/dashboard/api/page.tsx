"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Key, Copy, Check, Eye, EyeOff } from "lucide-react"

export default function ApiPage() {
  const router = useRouter()
  const [apiKey, setApiKey] = useState("")
  const [showKey, setShowKey] = useState(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const stored = localStorage.getItem("user")
    if (!stored) {
      router.push("/")
      return
    }
    const user = JSON.parse(stored)
    setApiKey(user.apiKey || "")
  }, [router])

  function copyKey() {
    navigator.clipboard.writeText(apiKey)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="p-6 flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-foreground">Minha API</h1>

      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-foreground flex items-center gap-2">
            <Key className="w-5 h-5 text-primary" />
            Chave de API
          </CardTitle>
          <CardDescription className="text-muted-foreground">
            Use esta chave para integrar o gateway ao seu sistema.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex gap-2">
            <Input
              value={showKey ? apiKey : apiKey.replace(/./g, "*")}
              readOnly
              className="bg-secondary border-border text-foreground font-mono text-sm"
            />
            <Button
              onClick={() => setShowKey(!showKey)}
              variant="outline"
              size="icon"
              className="shrink-0 border-border text-foreground hover:bg-secondary"
            >
              {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </Button>
            <Button
              onClick={copyKey}
              variant="outline"
              size="icon"
              className="shrink-0 border-border text-foreground hover:bg-secondary"
            >
              {copied ? <Check className="w-4 h-4 text-primary" /> : <Copy className="w-4 h-4" />}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-foreground">Documentacao da API</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="p-4 rounded-lg bg-secondary border border-border">
            <h3 className="text-sm font-semibold text-foreground mb-2">Gerar Deposito PIX</h3>
            <code className="text-xs text-muted-foreground block">
              POST /api/deposit
            </code>
            <pre className="text-xs text-muted-foreground mt-2 whitespace-pre-wrap">
{`{
  "userId": "seu-user-id",
  "amount": 100.00,
  "name": "Nome do pagador",
  "document": "CPF/CNPJ",
  "description": "Descricao"
}`}
            </pre>
          </div>

          <div className="p-4 rounded-lg bg-secondary border border-border">
            <h3 className="text-sm font-semibold text-foreground mb-2">Solicitar Saque PIX</h3>
            <code className="text-xs text-muted-foreground block">
              POST /api/withdraw
            </code>
            <pre className="text-xs text-muted-foreground mt-2 whitespace-pre-wrap">
{`{
  "userId": "seu-user-id",
  "amount": 50.00,
  "pixKey": "chave-pix",
  "pixKeyType": "cpf|cnpj|email|phone|random",
  "name": "Nome do recebedor",
  "document": "CPF/CNPJ"
}`}
            </pre>
          </div>

          <div className="p-4 rounded-lg bg-secondary border border-border">
            <h3 className="text-sm font-semibold text-foreground mb-2">Webhook de Notificacao</h3>
            <code className="text-xs text-muted-foreground block">
              POST /api/webhook
            </code>
            <p className="text-xs text-muted-foreground mt-2">
              Configure o webhook na plataforma de pagamento para receber notificacoes de status.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
