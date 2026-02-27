"use client"

import { Navigation } from "@/components/Navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Spade, Users, ShieldCheck, Zap, Loader2 } from "lucide-react"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase"
import { collection } from "firebase/firestore"

export default function PokerLobby() {
  const db = useFirestore()

  const roomsQuery = useMemoFirebase(() => {
    if (!db) return null
    return collection(db, "pokerRooms")
  }, [db])

  const { data: rooms, isLoading } = useCollection(roomsQuery)

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <main className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold font-headline flex items-center gap-3">
              <Spade className="text-primary h-8 w-8" />
              Lobby de Poker
            </h1>
            <p className="text-muted-foreground mt-1">Selecione uma mesa e comece seu legado.</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" className="border-primary/30 text-primary">Criar Mesa</Button>
            <Button className="bg-primary hover:bg-primary/90">Jogo Rápido</Button>
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
          </div>
        ) : rooms?.length === 0 ? (
          <Card className="bg-secondary/30 border-border p-12 text-center">
            <CardTitle>Nenhuma mesa disponível</CardTitle>
            <CardDescription className="mt-2">Tente criar uma nova mesa ou volte mais tarde.</CardDescription>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {rooms?.map((room) => (
              <Card key={room.id} className="bg-secondary/30 border-border hover:border-primary/50 transition-colors group">
                <CardHeader>
                  <div className="flex justify-between items-start mb-2">
                    <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20">
                      R$ {room.smallBlind}/R$ {room.bigBlind}
                    </Badge>
                    <Badge className="bg-accent/10 text-accent border-accent/20">
                      {room.gameType}
                    </Badge>
                  </div>
                  <CardTitle className="text-xl group-hover:text-primary transition-colors">{room.roomName}</CardTitle>
                  <CardDescription>Status: <span className="capitalize">{room.status}</span></CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Users className="h-4 w-4" />
                      Capacidade
                    </div>
                    <span className="font-medium">{room.maxPlayers} Jogadores</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Zap className="h-4 w-4" />
                      Buy-in Mín.
                    </div>
                    <span className="font-medium">R$ {room.minBuyIn}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <ShieldCheck className="h-4 w-4" />
                      Integridade
                    </div>
                    <span className="text-green-500 font-medium">Verificada</span>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button asChild className="w-full bg-secondary hover:bg-primary transition-colors group-hover:bg-primary">
                    <Link href={`/poker/${room.id}`}>Entrar na Mesa</Link>
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}

        {/* Info Section */}
        <section className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="flex flex-col items-center text-center p-6 bg-secondary/20 rounded-2xl border border-border">
            <div className="h-12 w-12 rounded-full bg-primary/20 flex items-center justify-center text-primary mb-4">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h3 className="font-bold mb-2">Jogo Justo Garantido</h3>
            <p className="text-sm text-muted-foreground">Todas as mãos são distribuídas usando um RNG criptograficamente seguro.</p>
          </div>
          <div className="flex flex-col items-center text-center p-6 bg-secondary/20 rounded-2xl border border-border">
            <div className="h-12 w-12 rounded-full bg-accent/20 flex items-center justify-center text-accent mb-4">
              <Users className="h-6 w-6" />
            </div>
            <h3 className="font-bold mb-2">Bots de IA Inteligentes</h3>
            <p className="text-sm text-muted-foreground">Enfrente oponentes de IA que se adaptam ao seu estilo de jogo.</p>
          </div>
          <div className="flex flex-col items-center text-center p-6 bg-secondary/20 rounded-2xl border border-border">
            <div className="h-12 w-12 rounded-full bg-yellow-500/20 flex items-center justify-center text-yellow-500 mb-4">
              <Zap className="h-6 w-6" />
            </div>
            <h3 className="font-bold mb-2">Torneios Diários</h3>
            <p className="text-sm text-muted-foreground">Participe de competições exclusivas com grandes premiações todos os dias.</p>
          </div>
        </section>
      </main>
    </div>
  )
}
