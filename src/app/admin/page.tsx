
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
  Users, LayoutDashboard, Settings, Trophy, Pencil, Plus, 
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
  
  const [isEditing, setIsEditing] = useState(false)
  const [editType, setEditType] = useState<"user" | "event" | "room" | "slot" | null>(null)
  const [currentData, setCurrentData] = useState<any>(null)

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push("/login")
    }
  }, [user, isUserLoading, router])

  const usersQuery = useMemoFirebase(() => (db && user) ? collection(db, "users") : null, [db, user])
  const eventsQuery = useMemoFirebase(() => (db && user) ? collection(db, "customBetEvents") : null, [db, user])
  const roomsQuery = useMemoFirebase(() => (db && user) ? collection(db, "pokerRooms") : null, [db, user])
  const slotsQuery = useMemoFirebase(() => (db && user) ? collection(db, "slotGameConfigurations") : null, [db, user])

  const { data: usersData, isLoading: loadingUsers } = useCollection(usersQuery)
  const { data: eventsData, isLoading: loadingEvents } = useCollection(eventsQuery)
  const { data: roomsData, isLoading: loadingRooms } = useCollection(roomsQuery)
  const { data: slotsData, isLoading: loadingSlots } = useCollection(slotsQuery)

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

    const docRef = currentData?.id 
      ? doc(db, collectionName, currentData.id)
      : doc(collection(db, collectionName))

    const finalData = { 
      ...currentData, 
      id: docRef.id,
      updatedAt: new Date().toISOString()
    }

    setDoc(docRef, finalData, { merge: true })
      .then(() => {
        toast({ title: "Sucesso", description: "Dados salvos com sucesso." })
        setIsEditing(false)
      })
      .catch((e) => {
        const permissionError = new FirestorePermissionError({
          path: docRef.path,
          operation: currentData?.id ? 'update' : 'create',
          requestResourceData: finalData
        })
        errorEmitter.emit('permission-error', permissionError)
      })
  }

  const handleDelete = (type: string, id: string) => {
    if (!db || !confirm("Deseja excluir este item?")) return
    const col = type === "user" ? "users" : type === "event" ? "customBetEvents" : type === "room" ? "pokerRooms" : "slotGameConfigurations"
    const docRef = doc(db, col, id)
    deleteDoc(docRef).catch((e) => {
      errorEmitter.emit('permission-error', new FirestorePermissionError({ path: docRef.path, operation: 'delete' }))
    })
  }

  const wipeAllData = async () => {
    if (!db || !confirm("CUIDADO: Isso apagará TODOS os dados. Deseja continuar?")) return
    setIsSeeding(true)
    try {
      const cols = ["globalChat", "directMessages", "customBetEvents", "pokerRooms", "slotGameConfigurations", "users", "roles_admin"]
      for (const colName of cols) {
        const snapshot = await getDocs(query(collection(db, colName)))
        const batch = writeBatch(db)
        snapshot.docs.forEach((doc) => {
          if (colName === "roles_admin" && doc.id === user?.uid) return
          batch.delete(doc.ref)
        })
        await batch.commit()
      }
      toast({ title: "Nuke Concluído" })
    } catch (e) {
      toast({ title: "Erro no Nuke", variant: "destructive" })
    } finally {
      setIsSeeding(false)
    }
  }

  if (isUserLoading || !user) {
    return <div className="min-h-screen bg-background flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-4">
          <div className="flex items-center gap-3">
            <Settings className="h-8 w-8 text-primary" />
            <h1 className="text-2xl md:text-3xl font-bold font-headline uppercase italic">Admin Center</h1>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
            <Button variant="destructive" size="sm" onClick={wipeAllData} disabled={isSeeding} className="gap-2">
              <Bomb className="h-4 w-4" /> LIMPAR TUDO (NUKE)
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
              <Card className="bg-secondary/30">
                <CardHeader className="p-4"><CardDescription className="text-xs uppercase font-bold">Usuários</CardDescription><CardTitle className="text-2xl">{usersData?.length || 0}</CardTitle></CardHeader>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="users">
            <Card className="bg-secondary/30 border-border">
              <CardContent className="p-0">
                <ScrollArea className="w-full">
                  <div className="min-w-[600px]">
                    <Table>
                      <TableHeader><TableRow><TableHead>Usuário</TableHead><TableHead>Saldo</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Ações</TableHead></TableRow></TableHeader>
                      <TableBody>
                        {loadingUsers ? <TableRow><TableCell colSpan={4} className="text-center py-10"><Loader2 className="h-6 w-6 animate-spin mx-auto" /></TableCell></TableRow> : 
                          usersData?.map((u) => (
                          <TableRow key={u.id}>
                            <TableCell><div className="font-bold text-sm">{u.username || "Sem nome"}</div><div className="text-[10px] text-muted-foreground">{u.email}</div></TableCell>
                            <TableCell className="font-mono text-xs text-primary font-bold">R$ {u.mainBalance?.toLocaleString('pt-BR') || "0,00"}</TableCell>
                            <TableCell><Badge variant={u.isBanned ? 'destructive' : 'outline'} className="text-[8px]">{u.isBanned ? 'BAN' : 'OK'}</Badge></TableCell>
                            <TableCell className="text-right flex justify-end gap-1">
                              <Button size="icon" variant="ghost" onClick={() => handleOpenEdit("user", u)}><Pencil className="h-4 w-4 text-primary" /></Button>
                              <Button size="icon" variant="ghost" onClick={() => handleDelete("user", u.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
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
            <Card className="bg-secondary/30">
              <CardHeader className="flex flex-row items-center justify-between p-4">
                <CardTitle className="text-lg uppercase">Mercados</CardTitle>
                <Button size="sm" onClick={() => handleOpenEdit("event")} className="h-8 rounded-xl"><Plus className="h-3.5 w-3.5" /> Novo</Button>
              </CardHeader>
              <CardContent className="p-0">
                <ScrollArea className="w-full">
                  <Table>
                    <TableHeader><TableRow><TableHead>Evento</TableHead><TableHead className="text-right">Ações</TableHead></TableHeader>
                    <TableBody>
                      {eventsData?.map((e) => (
                        <TableRow key={e.id}>
                          <TableCell className="text-sm font-bold">{e.eventName}</TableCell>
                          <TableCell className="text-right flex justify-end gap-1">
                            <Button size="icon" variant="ghost" onClick={() => handleOpenEdit("event", e)}><Pencil className="h-4 w-4" /></Button>
                            <Button size="icon" variant="ghost" onClick={() => handleDelete("event", e.id)}><Trash2 className="h-4 w-4" /></Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  <ScrollBar orientation="horizontal" />
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="rooms">
            <Card className="bg-secondary/30">
              <CardHeader className="p-4"><CardTitle className="text-sm uppercase font-bold text-muted-foreground">Poker Rooms</CardTitle></CardHeader>
              <CardContent className="p-4 text-center text-xs text-muted-foreground italic">Gerencie salas de poker através do lobby.</CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="slots">
             <Card className="bg-secondary/30">
              <CardHeader className="p-4"><CardTitle className="text-sm uppercase font-bold text-muted-foreground">Configurações de Slots</CardTitle></CardHeader>
              <CardContent className="p-4 text-center text-xs text-muted-foreground italic">Ajuste probabilidades e jackpots.</CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <Dialog open={isEditing} onOpenChange={setIsEditing}>
          <DialogContent className="max-w-md bg-secondary border-border">
            <DialogHeader>
              <DialogTitle className="uppercase italic">
                {currentData?.id ? 'EDITAR' : 'CRIAR'} {editType ? editType.toUpperCase() : ""}
              </DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              {editType === "user" && (
                <div className="grid gap-2">
                  <Label>Saldo (R$)</Label>
                  <Input type="number" value={currentData?.mainBalance || 0} onChange={(e) => setCurrentData({...currentData, mainBalance: Number(e.target.value)})} />
                  <div className="flex items-center justify-between mt-2 p-3 bg-background/20 rounded-xl">
                    <Label className="text-sm">Status da Conta</Label>
                    <Switch checked={!currentData?.isBanned} onCheckedChange={(v) => setCurrentData({...currentData, isBanned: !v})} />
                  </div>
                </div>
              )}
              {editType === "event" && (
                <div className="grid gap-2">
                  <Label>Nome do Evento</Label>
                  <Input value={currentData?.eventName || ""} onChange={(e) => setCurrentData({...currentData, eventName: e.target.value})} />
                </div>
              )}
            </div>
            <DialogFooter>
              <Button onClick={handleSave} className="w-full gap-2"><Save className="h-4 w-4" /> SALVAR</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  )
}
