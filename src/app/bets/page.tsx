"use client"

import { useState } from "react"
import { Navigation } from "@/components/Navigation"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Trophy, Clock, Search, Info, Loader2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useFirestore, useCollection, useMemoFirebase, useUser } from "@/firebase"
import { collection, doc, serverTimestamp, setDoc } from "firebase/firestore"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"

export default function CustomBets() {
  const { toast } = useToast()
  const { user } = useUser()
  const db = useFirestore()
  const [betValues, setBetValues] = useState<Record<string, string>>({})

  const eventsQuery = useMemoFirebase(() => {
    if (!db) return null
    return collection(db, "customBetEvents")
  }, [db])

  const { data: events, isLoading } = useCollection(eventsQuery)

  const placeBet = (eventId: string, eventName: string) => {
    if (!user) {
      toast({
        title: "Acesso Negado",
        description: "Você precisa estar logado para apostar.",
        variant: "destructive"
      })
      return
    }

    const amount = betValues[eventId]
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      toast({
        title: "Valor Inválido",
        description: "Por favor, insira um valor válido para apostar.",
        variant: "destructive"
      })
      return
    }

    const betRef = doc(collection(db, "users", user.uid, "userBets"))
    const betData = {
      id: betRef.id,
      userId: user.uid,
      betOfferId: eventId, // In this prototype, we bet directly on events
      wagerAmount: Number(amount),
      betDate: new Date().toISOString(),
      status: "placed",
      eventName: eventName
    }

    setDoc(betRef, betData).then(() => {
      toast({
        title: "Aposta Realizada",
        description: `Você apostou R$ ${amount} em: ${eventName}`,
      })
      setBetValues(prev => ({ ...prev, [eventId]: "" }))
    }).catch((e) => {
      toast({
        title: "Erro ao Apostar",
        description: "Não foi possível registrar sua aposta.",
        variant: "destructive"
      })
    })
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
            <p className="text-muted-foreground">Preveja o futuro e ganhe com nossas odds dinâmicas.</p>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Buscar mercados..." className="pl-10 w-full md:w-80 bg-secondary/50 border-border" />
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {events?.map((event) => (
              <Card key={event.id} className="bg-secondary/30 border-border overflow-hidden hover:border-primary/50 transition-all group">
                <div className="relative h-40 w-full bg-muted">
                  <img 
                    src={`https://picsum.photos/seed/${event.id}/400/200`} 
                    alt={event.eventName} 
                    className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500" 
                  />
                  <div className="absolute top-3 left-3">
                    <Badge className="bg-black/60 backdrop-blur-md text-[10px]">{event.status === 'active' ? 'Ativo' : 'Encerrado'}</Badge>
                  </div>
                </div>
                <CardHeader>
                  <CardTitle className="text-xl leading-tight mb-2 group-hover:text-primary transition-colors">
                    {event.eventName}
                  </CardTitle>
                  <CardDescription className="text-xs line-clamp-2 italic">
                    {event.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-3 rounded-xl bg-background/50 border border-border">
                      <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider mb-1">Status</p>
                      <p className="text-sm font-bold text-accent capitalize">{event.status}</p>
                    </div>
                    <div className="p-3 rounded-xl bg-background/50 border border-border">
                      <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider mb-1">Data</p>
                      <p className="text-sm font-bold">
                        {event.eventDate ? format(new Date(event.eventDate), "dd/MM/yy", { locale: ptBR }) : "-"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" /> Criado em {event.creationDate ? format(new Date(event.creationDate), "dd/MM/yy", { locale: ptBR }) : "-"}
                  </div>
                </CardContent>
                <CardFooter className="flex-col gap-3">
                  <div className="flex w-full gap-2">
                    <div className="relative flex-1">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">R$</span>
                      <Input 
                        placeholder="Valor" 
                        className="pl-8 bg-background/50" 
                        type="number"
                        value={betValues[event.id] || ""}
                        onChange={(e) => setBetValues(prev => ({ ...prev, [event.id]: e.target.value }))}
                        disabled={event.status !== 'active'}
                      />
                    </div>
                    <Button 
                      onClick={() => placeBet(event.id, event.eventName)}
                      disabled={event.status !== 'active'}
                    >
                      Apostar
                    </Button>
                  </div>
                  <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                    <Info className="h-3 w-3" /> Apostas sujeitas a termos e condições.
                  </div>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}

        {/* Market Stats */}
        <section className="mt-16 p-8 rounded-3xl bg-primary/5 border border-primary/10">
          <div className="flex items-center gap-3 mb-6">
            <Trophy className="h-6 w-6 text-primary" />
            <h2 className="text-2xl font-bold">Resumo do Mercado</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Eventos Ativos</p>
              <p className="text-3xl font-bold">{events?.filter(e => e.status === 'active').length || 0}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Total Resolvido</p>
              <p className="text-3xl font-bold text-green-500">{events?.filter(e => e.status === 'resolved').length || 0}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Próximo Evento</p>
              <p className="text-xl font-bold text-accent">Breve</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Participantes</p>
              <p className="text-3xl font-bold">Milhares</p>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
