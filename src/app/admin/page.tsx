"use client"

import { useState } from "react"
import { Navigation } from "@/components/Navigation"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Users, LayoutDashboard, Settings, Trophy, Ban, Pencil, Plus, Database, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { useFirestore, useCollection, useMemoFirebase, useUser } from "@/firebase"
import { collection, doc, writeBatch } from "firebase/firestore"
import { useToast } from "@/hooks/use-toast"

export default function AdminPanel() {
  const { toast } = useToast()
  const db = useFirestore()
  const { user } = useUser()
  const [isSeeding, setIsSeeding] = useState(false)

  // Fetch real data for display, only if user is the admin
  const usersQuery = useMemoFirebase(() => {
    if (!db || !user || user.email !== 'admin@vladbet.com') return null
    return collection(db, "users")
  }, [db, user])

  const eventsQuery = useMemoFirebase(() => {
    if (!db || !user || user.email !== 'admin@vladbet.com') return null
    return collection(db, "customBetEvents")
  }, [db, user])

  const { data: usersData, isLoading: loadingUsers } = useCollection(usersQuery)
  const { data: eventsData, isLoading: loadingEvents } = useCollection(eventsQuery)

  const seedDatabase = async () => {
    if (!db) return
    setIsSeeding(true)
    try {
      const batch = writeBatch(db)

      // Seed Poker Rooms
      const rooms = [
        { id: "room1", roomName: "Texas Hold'em - Iniciantes", gameType: "Texas Hold'em", smallBlind: 1, bigBlind: 2, minBuyIn: 40, maxBuyIn: 200, maxPlayers: 9, status: "open", creationDate: new Date().toISOString() },
        { id: "room2", roomName: "Vegas High Stakes", gameType: "Texas Hold'em", smallBlind: 50, bigBlind: 100, minBuyIn: 2000, maxBuyIn: 10000, maxPlayers: 6, status: "open", creationDate: new Date().toISOString() },
        { id: "room3", roomName: "Omaha Pro", gameType: "Omaha", smallBlind: 10, bigBlind: 20, minBuyIn: 400, maxBuyIn: 2000, maxPlayers: 9, status: "open", creationDate: new Date().toISOString() }
      ]
      rooms.forEach(room => batch.set(doc(db, "pokerRooms", room.id), room))

      // Seed Custom Bet Events
      const events = [
        { id: "event1", eventName: "Vencedor do Oscar 2025", description: "Quem ganhará o prêmio de Melhor Filme?", creationDate: new Date().toISOString(), eventDate: "2025-03-10T00:00:00Z", status: "active", adminId: "system" },
        { id: "event2", eventName: "Final da Champions League", description: "Resultado final do tempo regulamentar.", creationDate: new Date().toISOString(), eventDate: "2025-05-31T21:00:00Z", status: "active", adminId: "system" },
        { id: "event3", eventName: "Preço do Bitcoin (Final do Ano)", description: "O BTC estará acima de $100k em 31/12?", creationDate: new Date().toISOString(), eventDate: "2024-12-31T23:59:59Z", status: "active", adminId: "system" }
      ]
      events.forEach(event => batch.set(doc(db, "customBetEvents", event.id), event))

      await batch.commit()
      toast({ title: "Sucesso!", description: "Banco de dados populado com dados iniciais." })
    } catch (e) {
      toast({ title: "Erro", description: "Falha ao popular banco de dados.", variant: "destructive" })
    } finally {
      setIsSeeding(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <main className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <Settings className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold font-headline">Centro de Controle Admin</h1>
          </div>
          <Button variant="outline" onClick={seedDatabase} disabled={isSeeding} className="gap-2 border-primary/50 text-primary">
            {isSeeding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Database className="h-4 w-4" />}
            Popular Banco de Dados
          </Button>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="bg-secondary/50 border border-border p-1">
            <TabsTrigger value="overview" className="gap-2">
              <LayoutDashboard className="h-4 w-4" /> Visão Geral
            </TabsTrigger>
            <TabsTrigger value="users" className="gap-2">
              <Users className="h-4 w-4" /> Gestão de Usuários
            </TabsTrigger>
            <TabsTrigger value="bets" className="gap-2">
              <Trophy className="h-4 w-4" /> Apostas Personalizadas
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card className="bg-secondary/30 border-border">
                <CardHeader className="pb-2">
                  <CardDescription>Total de Usuários</CardDescription>
                  <CardTitle className="text-2xl">{usersData?.length || 0}</CardTitle>
                </CardHeader>
                <CardContent>
                  <Badge className="bg-green-500/10 text-green-500 border-green-500/20">
                    Sincronizado com Firestore
                  </Badge>
                </CardContent>
              </Card>
              <Card className="bg-secondary/30 border-border">
                <CardHeader className="pb-2">
                  <CardDescription>Eventos Ativos</CardDescription>
                  <CardTitle className="text-2xl">{eventsData?.filter(e => e.status === 'active').length || 0}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Trophy className="h-3 w-3" /> Gestão em tempo real
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="users">
            <Card className="bg-secondary/30 border-border">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Usuários Registrados</CardTitle>
                  <CardDescription>Visualize e gerencie todos os participantes do Firestore.</CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Usuário</TableHead>
                      <TableHead>Saldo Principal</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loadingUsers ? (
                      <TableRow><TableCell colSpan={4} className="text-center py-10"><Loader2 className="h-6 w-6 animate-spin mx-auto" /></TableCell></TableRow>
                    ) : usersData?.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell>
                          <div className="font-medium">{user.username}</div>
                          <div className="text-xs text-muted-foreground">{user.email}</div>
                        </TableCell>
                        <TableCell className="font-mono">R$ {user.mainBalance?.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</TableCell>
                        <TableCell>
                          <Badge variant={user.isBanned ? 'destructive' : 'default'} className="text-[10px]">
                            {user.isBanned ? 'Banido' : 'Ativo'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button size="icon" variant="ghost" className="h-8 w-8 text-primary">
                            <Pencil className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="bets">
            <Card className="bg-secondary/30 border-border">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Eventos Customizados</CardTitle>
                  <CardDescription>Eventos vindos diretamente do banco de dados.</CardDescription>
                </div>
                <Button className="bg-primary hover:bg-primary/90 gap-2">
                  <Plus className="h-4 w-4" /> Criar Novo
                </Button>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nome do Evento</TableHead>
                      <TableHead>Data</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loadingEvents ? (
                      <TableRow><TableCell colSpan={4} className="text-center py-10"><Loader2 className="h-6 w-6 animate-spin mx-auto" /></TableCell></TableRow>
                    ) : eventsData?.map((event) => (
                      <TableRow key={event.id}>
                        <TableCell className="font-medium">{event.eventName}</TableCell>
                        <TableCell className="text-xs">{event.eventDate}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className={cn(
                            "text-[10px]",
                            event.status === 'active' ? "border-green-500 text-green-500" : "border-yellow-500 text-yellow-500"
                          )}>
                            {event.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button size="sm" variant="ghost">Gerenciar</Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}