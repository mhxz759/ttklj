"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { HelpCircle, MessageCircle, Mail } from "lucide-react"

export default function SupportPage() {
  return (
    <div className="p-6 flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-foreground">Suporte</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-foreground flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-primary" />
              FAQ
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="p-3 rounded-lg bg-secondary">
              <h4 className="text-sm font-medium text-foreground">Quanto tempo leva um deposito?</h4>
              <p className="text-xs text-muted-foreground mt-1">
                Os depositos via PIX sao confirmados em poucos segundos apos o pagamento.
              </p>
            </div>
            <div className="p-3 rounded-lg bg-secondary">
              <h4 className="text-sm font-medium text-foreground">Como funciona o saque?</h4>
              <p className="text-xs text-muted-foreground mt-1">
                Os saques sao aprovados manualmente pelo administrador. Apos aprovacao, o PIX e enviado.
              </p>
            </div>
            <div className="p-3 rounded-lg bg-secondary">
              <h4 className="text-sm font-medium text-foreground">Quais sao as taxas?</h4>
              <p className="text-xs text-muted-foreground mt-1">
                As taxas sao definidas individualmente pelo administrador para cada usuario.
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-foreground flex items-center gap-2">
              <MessageCircle className="w-5 h-5 text-primary" />
              Contato
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="p-3 rounded-lg bg-secondary flex items-center gap-3">
              <Mail className="w-5 h-5 text-primary" />
              <div>
                <p className="text-sm font-medium text-foreground">Email</p>
                <p className="text-xs text-muted-foreground">suporte@flowpay.com</p>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              Entre em contato conosco para qualquer duvida ou problema com sua conta.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
