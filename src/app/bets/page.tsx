"use client"

import { useState } from "react"
import { Navigation } from "@/components/Navigation"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Trophy, Clock, Zap, TrendingUp, Search, Info } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export default function CustomBets() {
  const { toast } = useToast()
  const [betValues, setBetValues] = useState<Record<number, string>>({})

  const events = [
    { 
      id: 1, 
      category: "Espaço & Tecnologia", 
      title: "Primeiro Humano em Marte até 2030", 
      description: "Resolvido com base em anúncios oficiais da NASA ou SpaceX.",
      odds: 12.5,
      volume: "R$ 2,4M",
      endsIn: "4 anos",
      image: "https://picsum.photos/seed/mars/400/200"
    },
    { 
      id: 2, 
      category: "Eventos Atuais", 
      title: "IA Passando no Teste de Turing (Padrão Global)", 
      description: "Com base no consenso da Conferência Internacional IEEE de 2026.",
      odds: 1.85,
      volume: "R$ 890K",
      endsIn: "14 meses",
      image: "https://picsum.photos/seed/ai/400/200"
    },
    { 
      id: 3, 
      category: "Finanças", 
      title: "BTC Atinge U$ 250k em 2025", 
      description: "Resolvido em 31 de Dez de 2025 usando o preço do índice Coinbase.",
      odds: 3.40,
      volume: "R$ 14,2M",
      endsIn: "9 meses",
      image: "https://picsum.photos/seed/btc/400/200"
    }
  ]

  const placeBet = (id: number) => {
    const amount = betValues[id]
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      toast({
        title: "Valor Inválido",
        description: "Por favor, insira um valor válido para apostar.",
        variant: "destructive"
      })
      return
    }

    toast({
      title: "Aposta Realizada com Sucesso",
      description: `Você apostou R$ ${amount} no evento #${id}. Retorno potencial: R$ ${(Number(amount) * events.find(e => e.id === id)!.odds).toFixed(2)}`,
    })
    setBetValues(prev => ({ ...prev, [id]: "" }))
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <main className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          <div>
            <h1 className="text-4xl font-bold font-headline mb-2 flex items-center gap-3">
              <Trophy className="text-primary h-10 w-10" />
              Mercados de Eventos Personalizados
            </h1>
            <p className="text-muted-foreground">Preveja o futuro e ganhe muito com nossas odds dinâmicas.</p>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Buscar mercados..." className="pl-10 w-full md:w-80 bg-secondary/50 border-border" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {events.map((event) => (
            <Card key={event.id} className="bg-secondary/30 border-border overflow-hidden hover:border-primary/50 transition-all group">
              <div className="relative h-40 w-full">
                <img src={event.image} alt={event.title} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500" />
                <div className="absolute top-3 left-3">
                  <Badge className="bg-black/60 backdrop-blur-md text-[10px]">{event.category}</Badge>
                </div>
              </div>
              <CardHeader>
                <CardTitle className="text-xl leading-tight mb-2 group-hover:text-primary transition-colors">
                  {event.title}
                </CardTitle>
                <CardDescription className="text-xs line-clamp-2 italic">
                  {event.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 rounded-xl bg-background/50 border border-border">
                    <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider mb-1">Odds</p>
                    <p className="text-2xl font-bold text-accent">{event.odds}x</p>
                  </div>
                  <div className="p-3 rounded-xl bg-background/50 border border-border">
                    <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider mb-1">Volume</p>
                    <p className="text-2xl font-bold">{event.volume}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Clock className="h-3 w-3" /> Termina em {event.endsIn}
                </div>
              </CardContent>
              <CardFooter className="flex-col gap-3">
                <div className="flex w-full gap-2">
                  <div className="relative flex-1">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">R$</span>
                    <Input 
                      placeholder="Valor da Aposta" 
                      className="pl-8 bg-background/50" 
                      type="number"
                      value={betValues[event.id] || ""}
                      onChange={(e) => setBetValues(prev => ({ ...prev, [event.id]: e.target.value }))}
                    />
                  </div>
                  <Button onClick={() => placeBet(event.id)}>Apostar</Button>
                </div>
                <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                  <Info className="h-3 w-3" /> As odds são atualizadas dinamicamente com base no tamanho do pote.
                </div>
              </CardFooter>
            </Card>
          ))}
        </div>

        {/* Market Stats */}
        <section className="mt-16 p-8 rounded-3xl bg-primary/5 border border-primary/10">
          <div className="flex items-center gap-3 mb-6">
            <TrendingUp className="h-6 w-6 text-primary" />
            <h2 className="text-2xl font-bold">Tendências Globais de Mercado</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Interesse Aberto Total</p>
              <p className="text-3xl font-bold">R$ 142.8M</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Liquidado Hoje</p>
              <p className="text-3xl font-bold text-green-500">R$ 1.2M</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Apostadores Ativos</p>
              <p className="text-3xl font-bold text-accent">12.504</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">ROI Médio</p>
              <p className="text-3xl font-bold">14.2%</p>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
