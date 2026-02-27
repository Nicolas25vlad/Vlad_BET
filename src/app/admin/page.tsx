
"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Navigation } from "@/components/Navigation"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { 
  Users, LayoutDashboard, Settings, Trophy, Ban, Pencil, Plus, 
  Database, Loader2, Trash2, Spade, Gamepad2, Save 
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useFirestore, useCollection, useMemoFirebase, useUser } from "@/firebase"
import { collection, doc, writeBatch, deleteDoc, setDoc } from "firebase/firestore"
import { useToast } from "@/hooks/use-toast"
import { errorEmitter } from "@/firebase/error-emitter"
import { FirestorePermissionError } from "@/firebase/errors"

export default function AdminPanel() {
  const { toast } = useToast()
  const router = useRouter()
  const db = useFirestore()
  const { user, isUserLoading } = useUser()
  const [isSeeding, setIsSeeding] = useState(false)
  
  // CRUD State
  const [isEditing, setIsEditing] = useState(false)
  const [editType, setEditType] = useState<"user" | "event" | "room" | "slot" | null>(null)
  const [currentData, setCurrentData] = useState<any>(null)

  // Redirect if not logged in
  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push("/login")
    }
  }, [user, isUserLoading, router])

  // Firestore Queries
  const usersQuery = useMemoFirebase(() => (db && user) ? collection(db, "users") : null, [db, user])
  const eventsQuery = useMemoFirebase(() => (db && user) ? collection(db, "customBetEvents") : null, [db, user])
  const roomsQuery = useMemoFirebase(() => (db && user) ? collection(db, "pokerRooms") : null, [db, user])
  const slotsQuery = useMemoFirebase(() => (db && user) ? collection(db, "slotGameConfigurations") : null, [db, user])

  const { data: usersData, isLoading: loadingUsers } = useCollection(usersQuery)
  const { data: eventsData, isLoading: loadingEvents } = useCollection(eventsQuery)
  const { data: roomsData, isLoading: loadingRooms } = useCollection(roomsQuery)
  const { data: slotsData, isLoading: loadingSlots } = useCollection(slotsQuery)

  // --- CRUD Handlers ---

  const handleOpenEdit = (type: any, data: any = null) => {
    setEditType(type)
    setCurrentData(data || {})
    setIsEditing(true)
  }

  const handleSave = () => {
    if (!db || !editType) return

    const collectionName = 
      editType === "user" ? "users" : 
      editType === "event" ? "customBetEvents" : 
      editType === "room" ? "pokerRooms" : "slotGameConfigurations"

    const docRef = currentData.id 
      ? doc(db, collectionName, currentData.id)
      : doc(collection(db, collectionName))

    const finalData = { 
      ...currentData, 
      id: docRef.id,
      updatedAt: new Date().toISOString()
    }

    if (!currentData.id && editType === "event") {
      finalData.creationDate = new Date().toISOString()
      finalData.adminId = user?.uid || "admin"
    }

    const operation = setDoc(docRef, finalData, { merge: true })

    operation.then(() => {
      toast({ title: "Sucesso", description: "Dados salvos com sucesso no Firestore." })
      setIsEditing(false)
    }).catch(async (e) => {
      const permissionError = new FirestorePermissionError({
        path: docRef.path,
        operation: currentData.id ? 'update' : 'create',
        requestResourceData: finalData
      })
      errorEmitter.emit('permission-error', permissionError)
    })
  }

  const handleDelete = (type: string, id: string) => {
    if (!db || !confirm("Tem certeza que deseja excluir este item?")) return

    const collectionName = 
      type === "user" ? "users" : 
      type === "event" ? "customBetEvents" : 
      type === "room" ? "pokerRooms" : "slotGameConfigurations"

    const docRef = doc(db, collectionName, id)
    
    deleteDoc(docRef).then(() => {
      toast({ title: "Excluído", description: "O item foi removido permanentemente." })
    }).catch(async (e) => {
      const permissionError = new FirestorePermissionError({
        path: docRef.path,
        operation: 'delete'
      })
      errorEmitter.emit('permission-error', permissionError)
    })
  }

  const seedDatabase = async () => {
    if (!db) return
    setIsSeeding(true)
    try {
      const batch = writeBatch(db)

      const rooms = [
        { id: "room1", roomName: "Texas Hold'em - Iniciantes", gameType: "Texas Hold'em", smallBlind: 1, bigBlind: 2, minBuyIn: 40, maxBuyIn: 200, maxPlayers: 9, status: "open", creationDate: new Date().toISOString(), hasBots: true },
        { id: "room2", roomName: "Vegas High Stakes", gameType: "Texas Hold'em", smallBlind: 50, bigBlind: 100, minBuyIn: 2000, maxBuyIn: 10000, maxPlayers: 6, status: "open", creationDate: new Date().toISOString(), hasBots: false }
      ]
      rooms.forEach(room => batch.set(doc(db, "pokerRooms", room.id), room))

      const events = [
        { id: "event1", eventName: "Vencedor do Oscar 2025", description: "Quem ganhará Melhor Filme?", creationDate: new Date().toISOString(), eventDate: "2025-03-10T00:00:00Z", status: "active", adminId: "system" }
      ]
      events.forEach(event => batch.set(doc(db, "customBetEvents", event.id), event))

      const slots = [
        { id: "classic-neon", gameName: "Classic Neon Slots", reelCount: 3, symbolSet: ["🍒", "7️⃣", "💎"], minBet: 10, maxBet: 1000, rtpPercentage: 96, isActive: true, paylineConfigurations: "{}", payoutTable: "{}", probabilities: "{}" }
      ]
      slots.forEach(slot => batch.set(doc(db, "slotGameConfigurations", slot.id), slot))

      await batch.commit()
      toast({ title: "Sucesso!", description: "Banco de dados populado com dados iniciais." })
    } catch (e) {
      toast({ title: "Erro", description: "Falha ao popular banco de dados.", variant: "destructive" })
    } finally {
      setIsSeeding(false)
    }
  }

  if (isUserLoading || !user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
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
            Popular Banco Inicial
          </Button>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="bg-secondary/50 border border-border p-1">
            <TabsTrigger value="overview" className="gap-2"><LayoutDashboard className="h-4 w-4" /> Visão Geral</TabsTrigger>
            <TabsTrigger value="users" className="gap-2"><Users className="h-4 w-4" /> Usuários</TabsTrigger>
            <TabsTrigger value="events" className="gap-2"><Trophy className="h-4 w-4" /> Apostas</TabsTrigger>
            <TabsTrigger value="rooms" className="gap-2"><Spade className="h-4 w-4" /> Poker</TabsTrigger>
            <TabsTrigger value="slots" className="gap-2"><Gamepad2 className="h-4 w-4" /> Slots</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card className="bg-secondary/30 border-border">
                <CardHeader className="pb-2">
                  <CardDescription>Total de Usuários</CardDescription>
                  <CardTitle className="text-2xl">{usersData?.length || 0}</CardTitle>
                </CardHeader>
              </Card>
              <Card className="bg-secondary/30 border-border">
                <CardHeader className="pb-2">
                  <CardDescription>Eventos Ativos</CardDescription>
                  <CardTitle className="text-2xl">{eventsData?.filter(e => e.status === 'active').length || 0}</CardTitle>
                </CardHeader>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="users">
            <Card className="bg-secondary/30 border-border">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Gestão de Usuários</CardTitle>
                  <CardDescription>Edite saldos e status de conta.</CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Usuário</TableHead>
                      <TableHead>Saldo</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loadingUsers ? <TableRow><TableCell colSpan={4} className="text-center py-10"><Loader2 className="h-6 w-6 animate-spin mx-auto" /></TableCell></TableRow> : 
                      usersData?.map((u) => (
                      <TableRow key={u.id}>
                        <TableCell>
                          <div className="font-medium">{u.username}</div>
                          <div className="text-xs text-muted-foreground">{u.email}</div>
                        </TableCell>
                        <TableCell className="font-mono">R$ {u.mainBalance?.toLocaleString('pt-BR')}</TableCell>
                        <TableCell><Badge variant={u.isBanned ? 'destructive' : 'default'}>{u.isBanned ? 'Banido' : 'Ativo'}</Badge></TableCell>
                        <TableCell className="text-right flex justify-end gap-2">
                          <Button size="icon" variant="ghost" onClick={() => handleOpenEdit("user", u)}><Pencil className="h-4 w-4 text-primary" /></Button>
                          <Button size="icon" variant="ghost" onClick={() => handleDelete("user", u.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="events">
            <Card className="bg-secondary/30 border-border">
              <CardHeader className="flex flex-row items-center justify-between">
                <div><CardTitle>Eventos de Apostas</CardTitle><CardDescription>Gerencie mercados customizados.</CardDescription></div>
                <Button onClick={() => handleOpenEdit("event")} className="gap-2"><Plus className="h-4 w-4" /> Novo Evento</Button>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Evento</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loadingEvents ? <TableRow><TableCell colSpan={3} className="text-center py-10"><Loader2 className="h-6 w-6 animate-spin mx-auto" /></TableCell></TableRow> : 
                      eventsData?.map((e) => (
                      <TableRow key={e.id}>
                        <TableCell className="font-medium">{e.eventName}</TableCell>
                        <TableCell><Badge variant="outline">{e.status}</Badge></TableCell>
                        <TableCell className="text-right flex justify-end gap-2">
                          <Button size="icon" variant="ghost" onClick={() => handleOpenEdit("event", e)}><Pencil className="h-4 w-4 text-primary" /></Button>
                          <Button size="icon" variant="ghost" onClick={() => handleDelete("event", e.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="rooms">
            <Card className="bg-secondary/30 border-border">
              <CardHeader className="flex flex-row items-center justify-between">
                <div><CardTitle>Salas de Poker</CardTitle><CardDescription>Gerencie as mesas de jogo.</CardDescription></div>
                <Button onClick={() => handleOpenEdit("room")} className="gap-2"><Plus className="h-4 w-4" /> Nova Mesa</Button>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Mesa</TableHead>
                      <TableHead>Blinds</TableHead>
                      <TableHead>Bots</TableHead>
                      <TableHead className="text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loadingRooms ? <TableRow><TableCell colSpan={4} className="text-center py-10"><Loader2 className="h-6 w-6 animate-spin mx-auto" /></TableCell></TableRow> : 
                      roomsData?.map((r) => (
                      <TableRow key={r.id}>
                        <TableCell className="font-medium">{r.roomName}</TableCell>
                        <TableCell className="text-xs">R$ {r.smallBlind} / R$ {r.bigBlind}</TableCell>
                        <TableCell><Badge variant={r.hasBots ? "default" : "outline"}>{r.hasBots ? 'Sim' : 'Não'}</Badge></TableCell>
                        <TableCell className="text-right flex justify-end gap-2">
                          <Button size="icon" variant="ghost" onClick={() => handleOpenEdit("room", r)}><Pencil className="h-4 w-4 text-primary" /></Button>
                          <Button size="icon" variant="ghost" onClick={() => handleDelete("room", r.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="slots">
            <Card className="bg-secondary/30 border-border">
              <CardHeader className="flex flex-row items-center justify-between">
                <div><CardTitle>Configurações de Slots</CardTitle><CardDescription>Ajuste parâmetros de jogo.</CardDescription></div>
                <Button onClick={() => handleOpenEdit("slot")} className="gap-2"><Plus className="h-4 w-4" /> Novo Slot</Button>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Jogo</TableHead>
                      <TableHead>RTP %</TableHead>
                      <TableHead className="text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loadingSlots ? <TableRow><TableCell colSpan={3} className="text-center py-10"><Loader2 className="h-6 w-6 animate-spin mx-auto" /></TableCell></TableRow> : 
                      slotsData?.map((s) => (
                      <TableRow key={s.id}>
                        <TableCell className="font-medium">{s.gameName}</TableCell>
                        <TableCell>{s.rtpPercentage}%</TableCell>
                        <TableCell className="text-right flex justify-end gap-2">
                          <Button size="icon" variant="ghost" onClick={() => handleOpenEdit("slot", s)}><Pencil className="h-4 w-4 text-primary" /></Button>
                          <Button size="icon" variant="ghost" onClick={() => handleDelete("slot", s.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* --- CRUD MODAL --- */}
        <Dialog open={isEditing} onOpenChange={setIsEditing}>
          <DialogContent className="max-w-2xl bg-secondary border-border">
            <DialogHeader>
              <DialogTitle>{currentData?.id ? 'Editar' : 'Criar'} {editType?.toUpperCase()}</DialogTitle>
              <DialogDescription>Preencha as informações para atualizar o banco de dados.</DialogDescription>
            </DialogHeader>

            <div className="grid gap-4 py-4 max-h-[60vh] overflow-y-auto">
              {editType === "user" && (
                <>
                  <div className="grid gap-2">
                    <Label>Saldo Principal (R$)</Label>
                    <Input type="number" value={currentData?.mainBalance || 0} onChange={(e) => setCurrentData({...currentData, mainBalance: Number(e.target.value)})} />
                  </div>
                  <div className="flex items-center gap-4 mt-4">
                    <Label>Banido:</Label>
                    <Button variant={currentData?.isBanned ? "destructive" : "outline"} onClick={() => setCurrentData({...currentData, isBanned: !currentData.isBanned})}>
                      {currentData?.isBanned ? <Ban className="mr-2 h-4 w-4" /> : null}
                      {currentData?.isBanned ? 'Sim (Desbanir)' : 'Não (Banir)'}
                    </Button>
                  </div>
                </>
              )}

              {editType === "event" && (
                <>
                  <div className="grid gap-2">
                    <Label>Nome do Evento</Label>
                    <Input value={currentData?.eventName || ""} onChange={(e) => setCurrentData({...currentData, eventName: e.target.value})} />
                  </div>
                  <div className="grid gap-2">
                    <Label>Descrição</Label>
                    <Input value={currentData?.description || ""} onChange={(e) => setCurrentData({...currentData, description: e.target.value})} />
                  </div>
                  <div className="grid gap-2">
                    <Label>Data do Evento</Label>
                    <Input type="datetime-local" value={currentData?.eventDate?.split('Z')[0] || ""} onChange={(e) => setCurrentData({...currentData, eventDate: e.target.value + "Z"})} />
                  </div>
                  <div className="grid gap-2">
                    <Label>Status</Label>
                    <Select value={currentData?.status} onValueChange={(v) => setCurrentData({...currentData, status: v})}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">Ativo</SelectItem>
                        <SelectItem value="inactive">Inativo</SelectItem>
                        <SelectItem value="resolved">Resolvido</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </>
              )}

              {editType === "room" && (
                <>
                  <div className="grid gap-2">
                    <Label>Nome da Sala</Label>
                    <Input value={currentData?.roomName || ""} onChange={(e) => setCurrentData({...currentData, roomName: e.target.value})} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div><Label>Small Blind</Label><Input type="number" value={currentData?.smallBlind || 0} onChange={(e) => setCurrentData({...currentData, smallBlind: Number(e.target.value)})} /></div>
                    <div><Label>Big Blind</Label><Input type="number" value={currentData?.bigBlind || 0} onChange={(e) => setCurrentData({...currentData, bigBlind: Number(e.target.value)})} /></div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div><Label>Min Buy-in</Label><Input type="number" value={currentData?.minBuyIn || 0} onChange={(e) => setCurrentData({...currentData, minBuyIn: Number(e.target.value)})} /></div>
                    <div><Label>Max Buy-in</Label><Input type="number" value={currentData?.maxBuyIn || 0} onChange={(e) => setCurrentData({...currentData, maxBuyIn: Number(e.target.value)})} /></div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label>Status</Label>
                      <Select value={currentData?.status} onValueChange={(v) => setCurrentData({...currentData, status: v})}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="open">Aberta</SelectItem>
                          <SelectItem value="full">Cheia</SelectItem>
                          <SelectItem value="closed">Fechada</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex flex-col justify-center gap-2">
                      <Label className="flex items-center gap-2 cursor-pointer">
                        <Switch 
                          checked={currentData?.hasBots || false} 
                          onCheckedChange={(v) => setCurrentData({...currentData, hasBots: v})} 
                        />
                        Com Bots de IA
                      </Label>
                    </div>
                  </div>
                </>
              )}

              {editType === "slot" && (
                <>
                  <div className="grid gap-2">
                    <Label>Nome do Jogo</Label>
                    <Input value={currentData?.gameName || ""} onChange={(e) => setCurrentData({...currentData, gameName: e.target.value})} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div><Label>Min Aposta</Label><Input type="number" value={currentData?.minBet || 0} onChange={(e) => setCurrentData({...currentData, minBet: Number(e.target.value)})} /></div>
                    <div><Label>Max Aposta</Label><Input type="number" value={currentData?.maxBet || 0} onChange={(e) => setCurrentData({...currentData, maxBet: Number(e.target.value)})} /></div>
                  </div>
                  <div className="grid gap-2">
                    <Label>RTP (%)</Label>
                    <Input type="number" value={currentData?.rtpPercentage || 96} onChange={(e) => setCurrentData({...currentData, rtpPercentage: Number(e.target.value)})} />
                  </div>
                </>
              )}
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setIsEditing(false)}>Cancelar</Button>
              <Button onClick={handleSave} className="gap-2"><Save className="h-4 w-4" /> Salvar Alterações</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  )
}
