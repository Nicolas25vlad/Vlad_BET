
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
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { 
  Users, LayoutDashboard, Settings, Trophy, Ban, Pencil, Plus, 
  Database, Loader2, Trash2, Spade, Gamepad2, Save, Bomb 
} from "lucide-react"
import { useFirestore, useCollection, useMemoFirebase, useUser } from "@/firebase"
import { collection, doc, writeBatch, deleteDoc, setDoc, getDocs, query } from "firebase/firestore"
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

  /**
   * Remove TODOS os dados de todas as coleções do sistema.
   */
  const wipeAllData = async () => {
    if (!db || !confirm("CUIDADO: Isso apagará TODOS os dados do cassino (usuários, mensagens, apostas, etc). Esta ação é irreversível. Deseja continuar?")) return
    
    setIsSeeding(true)
    try {
      const collectionsToWipe = [
        "globalChat", 
        "directMessages", 
        "customBetEvents", 
        "pokerRooms", 
        "slotGameConfigurations",
        "users",
        "roles_admin" // Sempre por último para não perder permissão no meio do processo
      ]

      for (const colName of collectionsToWipe) {
        const q = query(collection(db, colName))
        const snapshot = await getDocs(q)
        
        if (snapshot.empty) continue

        const batch = writeBatch(db)
        snapshot.docs.forEach((doc) => {
          // Mantém apenas o admin atual na roles_admin para não perder o acesso ao painel imediatamente
          if (colName === "roles_admin" && doc.id === user?.uid) return
          batch.delete(doc.ref)
        })
        
        await batch.commit()
      }

      toast({ title: "Nuke Concluído", description: "O banco de dados foi limpo (com exceção do seu acesso admin)." })
    } catch (e: any) {
      console.error("Erro no nuke:", e)
      toast({ title: "Erro no Nuke", description: "Falha ao limpar alguns dados. Verifique o console.", variant: "destructive" })
    } finally {
      setIsSeeding(false)
    }
  }

  /**
   * Função de seed limpa para o lançamento.
   */
  const seedDatabase = async () => {
    if (!db) return
    setIsSeeding(true)
    try {
      const batch = writeBatch(db)

      const slots = [
        { 
          id: "classic-neon", 
          gameName: "Slots Neon Inicial", 
          reelCount: 3, 
          symbolSet: ["🍒", "🍋", "🔔", "💎", "7️⃣", "🍀"], 
          minBet: 10, 
          maxBet: 500, 
          rtpPercentage: 96, 
          isActive: true, 
          paylineConfigurations: "{}", 
          payoutTable: "{}", 
          probabilities: "{}" 
        }
      ]
      slots.forEach(slot => batch.set(doc(db, "slotGameConfigurations", slot.id), slot))

      await batch.commit()
      toast({ title: "Sucesso!", description: "Configurações base de sistema aplicadas com sucesso." })
    } catch (e) {
      toast({ title: "Erro", description: "Falha ao aplicar configurações base.", variant: "destructive" })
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
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-4">
          <div className="flex items-center gap-3">
            <Settings className="h-7 w-7 md:h-8 md:w-8 text-primary" />
            <h1 className="text-2xl md:text-3xl font-bold font-headline uppercase italic">Admin Center</h1>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={seedDatabase} 
              disabled={isSeeding} 
              className="gap-2 border-primary/30 text-primary"
            >
              {isSeeding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Database className="h-4 w-4" />}
              Configs Base
            </Button>
            <Button 
              variant="destructive" 
              size="sm" 
              onClick={wipeAllData} 
              disabled={isSeeding} 
              className="gap-2 bg-red-600 hover:bg-red-700"
            >
              {isSeeding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Bomb className="h-4 w-4" />}
              LIMPAR TUDO (NUKE)
            </Button>
          </div>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <ScrollArea className="w-full">
            <TabsList className="bg-secondary/50 border border-border p-1 mb-2">
              <TabsTrigger value="overview" className="gap-2 text-xs uppercase font-bold"><LayoutDashboard className="h-3.5 w-3.5" /> Painel</TabsTrigger>
              <TabsTrigger value="users" className="gap-2 text-xs uppercase font-bold"><Users className="h-3.5 w-3.5" /> Usuários</TabsTrigger>
              <TabsTrigger value="events" className="gap-2 text-xs uppercase font-bold"><Trophy className="h-3.5 w-3.5" /> Eventos</TabsTrigger>
              <TabsTrigger value="rooms" className="gap-2 text-xs uppercase font-bold"><Spade className="h-3.5 w-3.5" /> Poker</TabsTrigger>
              <TabsTrigger value="slots" className="gap-2 text-xs uppercase font-bold"><Gamepad2 className="h-3.5 w-3.5" /> Slots</TabsTrigger>
            </TabsList>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>

          <TabsContent value="overview">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card className="bg-secondary/30 border-border">
                <CardHeader className="p-4 md:p-6 pb-2">
                  <CardDescription className="text-[10px] md:text-xs uppercase font-bold">Usuários Totais</CardDescription>
                  <CardTitle className="text-xl md:text-2xl tabular-nums">{usersData?.length || 0}</CardTitle>
                </CardHeader>
              </Card>
              <Card className="bg-secondary/30 border-border">
                <CardHeader className="p-4 md:p-6 pb-2">
                  <CardDescription className="text-[10px] md:text-xs uppercase font-bold">Eventos Ativos</CardDescription>
                  <CardTitle className="text-xl md:text-2xl tabular-nums">{eventsData?.filter(e => e.status === 'active').length || 0}</CardTitle>
                </CardHeader>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="users">
            <Card className="bg-secondary/30 border-border overflow-hidden">
              <CardHeader className="px-4 py-6 md:p-6 border-b border-white/5">
                <CardTitle className="text-lg uppercase tracking-tighter">Gestão de Usuários</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <ScrollArea className="w-full">
                  <div className="min-w-[700px]">
                    <Table>
                      <TableHeader>
                        <TableRow className="border-border">
                          <TableHead>Usuário</TableHead>
                          <TableHead>Saldo</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className="text-right">Ações</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {loadingUsers ? <TableRow><TableCell colSpan={4} className="text-center py-10"><Loader2 className="h-6 w-6 animate-spin mx-auto" /></TableCell></TableRow> : 
                          usersData?.map((u) => (
                          <TableRow key={u.id} className="border-border hover:bg-white/5">
                            <TableCell>
                              <div className="font-bold text-sm truncate max-w-[150px]">{u.username}</div>
                              <div className="text-[10px] text-muted-foreground truncate max-w-[150px]">{u.email}</div>
                            </TableCell>
                            <TableCell className="font-mono text-xs font-bold text-primary">R$ {u.mainBalance?.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</TableCell>
                            <TableCell><Badge variant={u.isBanned ? 'destructive' : 'outline'} className="text-[8px]">{u.isBanned ? 'BAN' : 'OK'}</Badge></TableCell>
                            <TableCell className="text-right flex justify-end gap-1">
                              <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => handleOpenEdit("user", u)}><Pencil className="h-4 w-4 text-primary" /></Button>
                              <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => handleDelete("user", u.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                  <ScrollBar orientation="horizontal" />
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="events">
             <Card className="bg-secondary/30 border-border">
              <CardHeader className="flex flex-row items-center justify-between p-4 md:p-6 border-b border-white/5">
                <CardTitle className="text-lg uppercase tracking-tighter">Eventos de Apostas</CardTitle>
                <Button size="sm" onClick={() => handleOpenEdit("event")} className="h-8 gap-1 rounded-xl"><Plus className="h-3.5 w-3.5" /> Novo Mercado</Button>
              </CardHeader>
              <CardContent className="p-0">
                <ScrollArea className="w-full">
                  <div className="min-w-[600px]">
                    <Table>
                      <TableHeader><TableRow className="border-border"><TableHead>Evento</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Ações</TableHead></TableRow></TableHeader>
                      <TableBody>
                        {loadingEvents ? <TableRow><TableCell colSpan={3} className="text-center py-10"><Loader2 className="h-6 w-6 animate-spin mx-auto" /></TableCell></TableRow> : 
                          eventsData?.map((e) => (
                          <TableRow key={e.id} className="border-border hover:bg-white/5">
                            <TableCell className="font-bold text-sm">{e.eventName}</TableCell>
                            <TableCell><Badge variant="secondary" className="text-[8px] uppercase">{e.status}</Badge></TableCell>
                            <TableCell className="text-right flex justify-end gap-1">
                              <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => handleOpenEdit("event", e)}><Pencil className="h-4 w-4 text-primary" /></Button>
                              <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => handleDelete("event", e.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                  <ScrollBar orientation="horizontal" />
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="rooms">
            <Card className="bg-secondary/30 border-border">
              <CardHeader className="flex flex-row items-center justify-between p-4 md:p-6 border-b border-white/5">
                <CardTitle className="text-lg uppercase tracking-tighter">Salas de Poker</CardTitle>
                <Button size="sm" onClick={() => handleOpenEdit("room")} className="h-8 gap-1 rounded-xl"><Plus className="h-3.5 w-3.5" /> Nova Sala</Button>
              </CardHeader>
              <CardContent className="p-0">
                <ScrollArea className="w-full">
                  <div className="min-w-[600px]">
                    <Table>
                      <TableHeader><TableRow className="border-border"><TableHead>Mesa</TableHead><TableHead>Blinds</TableHead><TableHead>Bots</TableHead><TableHead className="text-right">Ações</TableHead></TableHeader>
                      <TableBody>
                        {loadingRooms ? <TableRow><TableCell colSpan={4} className="text-center py-10"><Loader2 className="h-6 w-6 animate-spin mx-auto" /></TableCell></TableRow> : 
                          roomsData?.map((r) => (
                          <TableRow key={r.id} className="border-border hover:bg-white/5">
                            <TableCell className="font-bold text-sm">{r.roomName}</TableCell>
                            <TableCell className="text-[10px] font-mono">R$ {r.smallBlind}/{r.bigBlind}</TableCell>
                            <TableCell><Badge variant={r.hasBots ? "default" : "outline"} className="text-[8px]">{r.hasBots ? 'SIM' : 'NÃO'}</Badge></TableCell>
                            <TableCell className="text-right flex justify-end gap-1">
                              <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => handleOpenEdit("room", r)}><Pencil className="h-4 w-4 text-primary" /></Button>
                              <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => handleDelete("room", r.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                  <ScrollBar orientation="horizontal" />
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="slots">
            <Card className="bg-secondary/30 border-border">
              <CardHeader className="flex flex-row items-center justify-between p-4 md:p-6 border-b border-white/5">
                <CardTitle className="text-lg uppercase tracking-tighter">Configurações de Slots</CardTitle>
                <Button size="sm" onClick={() => handleOpenEdit("slot")} className="h-8 gap-1 rounded-xl"><Plus className="h-3.5 w-3.5" /> Novo Slot</Button>
              </CardHeader>
              <CardContent className="p-0">
                <ScrollArea className="w-full">
                  <div className="min-w-[600px]">
                    <Table>
                      <TableHeader><TableRow className="border-border"><TableHead>Jogo</TableHead><TableHead>RTP</TableHead><TableHead>Aposta Min/Max</TableHead><TableHead className="text-right">Ações</TableHead></TableHeader>
                      <TableBody>
                        {loadingSlots ? <TableRow><TableCell colSpan={4} className="text-center py-10"><Loader2 className="h-6 w-6 animate-spin mx-auto" /></TableCell></TableRow> : 
                          slotsData?.map((s) => (
                          <TableRow key={s.id} className="border-border hover:bg-white/5">
                            <TableCell className="font-bold text-sm">{s.gameName}</TableCell>
                            <TableCell className="text-[10px] font-mono">{s.rtpPercentage}%</TableCell>
                            <TableCell className="text-[10px] font-mono text-muted-foreground">R$ {s.minBet} - R$ {s.maxBet}</TableCell>
                            <TableCell className="text-right flex justify-end gap-1">
                              <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => handleOpenEdit("slot", s)}><Pencil className="h-4 w-4 text-primary" /></Button>
                              <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => handleDelete("slot", s.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                  <ScrollBar orientation="horizontal" />
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* --- CRUD MODAL --- */}
        <Dialog open={isEditing} onOpenChange={setIsEditing}>
          <DialogContent className="max-w-2xl bg-secondary border-border p-6 rounded-3xl">
            <DialogHeader>
              <DialogTitle className="text-xl md:text-2xl font-headline tracking-tighter italic uppercase">
                {currentData?.id ? 'EDITAR' : 'CRIAR'} {editType?.toUpperCase() || ""}
              </DialogTitle>
              <DialogDescription className="text-xs uppercase tracking-widest text-muted-foreground">As alterações serão aplicadas instantaneamente ao banco de dados.</DialogDescription>
            </DialogHeader>

            <div className="grid gap-4 py-4 max-h-[60vh] overflow-y-auto pr-2">
              {editType === "user" && (
                <>
                  <div className="grid gap-2">
                    <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Saldo Principal (R$)</Label>
                    <Input type="number" value={currentData?.mainBalance || 0} onChange={(e) => setCurrentData({...currentData, mainBalance: Number(e.target.value)})} className="bg-background/50 h-10 rounded-xl" />
                  </div>
                  <div className="flex items-center justify-between p-4 bg-background/30 rounded-2xl border border-white/5 mt-2">
                    <div className="grid gap-1">
                      <Label className="text-sm font-bold uppercase tracking-tighter italic">Status da Conta</Label>
                      <span className="text-[10px] text-muted-foreground">Bloqueia o acesso total do usuário ao cassino.</span>
                    </div>
                    <Button variant={currentData?.isBanned ? "destructive" : "outline"} className="h-9 px-4 text-[10px] font-black uppercase tracking-widest rounded-xl" onClick={() => setCurrentData({...currentData, isBanned: !currentData.isBanned})}>
                      {currentData?.isBanned ? 'DESBANIR' : 'BANIR AGORA'}
                    </Button>
                  </div>
                </>
              )}

              {editType === "event" && (
                <>
                  <div className="grid gap-2">
                    <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Nome do Evento</Label>
                    <Input value={currentData?.eventName || ""} onChange={(e) => setCurrentData({...currentData, eventName: e.target.value})} className="bg-background/50 h-10 rounded-xl" />
                  </div>
                  <div className="grid gap-2">
                    <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Status do Mercado</Label>
                    <Select value={currentData?.status} onValueChange={(v) => setCurrentData({...currentData, status: v})}>
                      <SelectTrigger className="bg-background/50 h-10 rounded-xl"><SelectValue /></SelectTrigger>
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
                <div className="space-y-4">
                  <div className="grid gap-2">
                    <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Nome da Sala</Label>
                    <Input value={currentData?.roomName || ""} onChange={(e) => setCurrentData({...currentData, roomName: e.target.value})} className="bg-background/50 h-10 rounded-xl" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-1">
                      <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Small Blind (R$)</Label>
                      <Input type="number" value={currentData?.smallBlind || 0} onChange={(e) => setCurrentData({...currentData, smallBlind: Number(e.target.value)})} className="bg-background/50 h-10 rounded-xl" />
                    </div>
                    <div className="grid gap-1">
                      <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Big Blind (R$)</Label>
                      <Input type="number" value={currentData?.bigBlind || 0} onChange={(e) => setCurrentData({...currentData, bigBlind: Number(e.target.value)})} className="bg-background/50 h-10 rounded-xl" />
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-background/30 rounded-2xl border border-white/5">
                    <div className="flex flex-col gap-0.5">
                      <Label className="text-sm font-bold uppercase tracking-tighter italic">Oponentes IA (Bots)</Label>
                      <span className="text-[10px] text-muted-foreground">Ativa oponentes inteligentes nesta mesa.</span>
                    </div>
                    <Switch checked={currentData?.hasBots || false} onCheckedChange={(v) => setCurrentData({...currentData, hasBots: v})} />
                  </div>
                </div>
              )}

              {editType === "slot" && (
                <div className="space-y-4">
                   <div className="grid gap-2">
                    <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Nome do Jogo</Label>
                    <Input value={currentData?.gameName || ""} onChange={(e) => setCurrentData({...currentData, gameName: e.target.value})} className="bg-background/50 h-10 rounded-xl" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-1">
                      <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">RTP (%)</Label>
                      <Input type="number" value={currentData?.rtpPercentage || 0} onChange={(e) => setCurrentData({...currentData, rtpPercentage: Number(e.target.value)})} className="bg-background/50 h-10 rounded-xl" />
                    </div>
                    <div className="grid gap-1">
                      <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Jogo Ativo</Label>
                      <Switch checked={currentData?.isActive || false} onCheckedChange={(v) => setCurrentData({...currentData, isActive: v})} className="mt-2" />
                    </div>
                  </div>
                </div>
              )}
            </div>

            <DialogFooter className="flex-col sm:flex-row gap-2">
              <Button variant="outline" className="w-full sm:w-auto h-12 rounded-xl text-[10px] font-black uppercase tracking-widest" onClick={() => setIsEditing(false)}>Cancelar</Button>
              <Button onClick={handleSave} className="w-full sm:w-auto h-12 rounded-xl gap-2 font-black uppercase tracking-widest bg-primary hover:bg-primary/90">
                <Save className="h-4 w-4" /> SALVAR ALTERAÇÕES
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  )
}
