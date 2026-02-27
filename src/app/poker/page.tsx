
"use client"

import { useState } from "react"
import { Navigation } from "@/components/Navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Spade, Users, ShieldCheck, Zap, Loader2, Plus, Save } from "lucide-react"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { useFirestore, useCollection, useMemoFirebase, useUser } from "@/firebase"
import { collection, doc, setDoc } from "firebase/firestore"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { useToast } from "@/hooks/use-toast"
import { FirestorePermissionError } from "@/firebase/errors"
import { errorEmitter } from "@/firebase/error-emitter"

export default function PokerLobby() {
  const { toast } = useToast()
  const { user } = useUser()
  const db = useFirestore()
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [newRoom, setNewRoom] = useState({
    roomName: "",
    gameType: "Texas Hold'em",
    smallBlind: 10,
    bigBlind: 20,
    minBuyIn: 400,
    maxBuyIn: 2000,
    maxPlayers: 9,
    hasBots: true,
  })

  const roomsQuery = useMemoFirebase(() => {
    if (!db) return null
    return collection(db, "pokerRooms")
  }, [db])

  const { data: rooms, isLoading } = useCollection(roomsQuery)

  const handleCreateRoom = () => {
    if (!db || !user) {
      toast({
        title: "Acesso Negado",
        description: "Você precisa estar logado para criar uma mesa.",
        variant: "destructive"
      })
      return
    }

    if (!newRoom.roomName) {
      toast({
        title: "Campo Obrigatório",
        description: "Por favor, dê um nome à sua mesa.",
        variant: "destructive"
      })
      return
    }

    const roomRef = doc(collection(db, "pokerRooms"))
    const roomData = {
      ...newRoom,
      id: roomRef.id,
      status: "open",
      creationDate: new Date().toISOString(),
      creatorId: user.uid
    }

    setDoc(roomRef, roomData)
      .then(() => {
        toast({
          title: "Mesa Criada!",
          description: `Sua mesa "${newRoom.roomName}" já está disponível no lobby.`,
        })
        setIsCreateDialogOpen(false)
        setNewRoom({
          roomName: "",
          gameType: "Texas Hold'em",
          smallBlind: 10,
          bigBlind: 20,
          minBuyIn: 400,
          maxBuyIn: 2000,
          maxPlayers: 9,
          hasBots: true,
        })
      })
      .catch(async (error) => {
        const permissionError = new FirestorePermissionError({
          path: roomRef.path,
          operation: 'create',
          requestResourceData: roomData
        })
        errorEmitter.emit('permission-error', permissionError)
      })
  }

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
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" className="border-primary/30 text-primary gap-2">
                  <Plus className="h-4 w-4" /> Criar Mesa
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md bg-secondary border-border">
                <DialogHeader>
                  <DialogTitle>Criar Nova Mesa</DialogTitle>
                  <DialogDescription>Configure os parâmetros da sua mesa de poker personalizada.</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="name">Nome da Mesa</Label>
                    <Input 
                      id="name" 
                      placeholder="Ex: Mesa do Vlad" 
                      value={newRoom.roomName}
                      onChange={(e) => setNewRoom({...newRoom, roomName: e.target.value})}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="smallBlind">Small Blind (R$)</Label>
                      <Input 
                        id="smallBlind" 
                        type="number" 
                        value={newRoom.smallBlind}
                        onChange={(e) => setNewRoom({...newRoom, smallBlind: Number(e.target.value)})}
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="bigBlind">Big Blind (R$)</Label>
                      <Input 
                        id="bigBlind" 
                        type="number" 
                        value={newRoom.bigBlind}
                        onChange={(e) => setNewRoom({...newRoom, bigBlind: Number(e.target.value)})}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="minBuyIn">Min Buy-in (R$)</Label>
                      <Input 
                        id="minBuyIn" 
                        type="number" 
                        value={newRoom.minBuyIn}
                        onChange={(e) => setNewRoom({...newRoom, minBuyIn: Number(e.target.value)})}
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="maxBuyIn">Max Buy-in (R$)</Label>
                      <Input 
                        id="maxBuyIn" 
                        type="number" 
                        value={newRoom.maxBuyIn}
                        onChange={(e) => setNewRoom({...newRoom, maxBuyIn: Number(e.target.value)})}
                      />
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="players">Máximo de Jogadores</Label>
                    <Select 
                      value={newRoom.maxPlayers.toString()} 
                      onValueChange={(v) => setNewRoom({...newRoom, maxPlayers: Number(v)})}
                    >
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="2">2 (Heads-up)</SelectItem>
                        <SelectItem value="6">6 (6-Max)</SelectItem>
                        <SelectItem value="9">9 (Full Ring)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg bg-background/30 border border-border mt-2">
                    <div className="flex flex-col gap-0.5">
                      <Label className="text-sm font-bold">Com Bots de IA</Label>
                      <span className="text-[10px] text-muted-foreground">Adiciona oponentes inteligentes à mesa.</span>
                    </div>
                    <Switch 
                      checked={newRoom.hasBots} 
                      onCheckedChange={(checked) => setNewRoom({...newRoom, hasBots: checked})} 
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>Cancelar</Button>
                  <Button onClick={handleCreateRoom} className="gap-2">
                    <Save className="h-4 w-4" /> Criar Agora
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            <Button className="bg-primary hover:bg-primary/90">Jogo Rápido</Button>
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
          </div>
        ) : !rooms || rooms.length === 0 ? (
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
                      Bots de IA
                    </div>
                    <Badge variant={room.hasBots ? "default" : "outline"} className="text-[10px]">
                      {room.hasBots ? "Sim" : "Não"}
                    </Badge>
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
