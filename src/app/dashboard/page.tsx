
"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Navigation } from "@/components/Navigation"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"
import { Coins, History, TrendingUp, Wallet, ArrowUpRight, ArrowDownRight, User, Loader2, Save, Camera } from "lucide-react"
import { cn } from "@/lib/utils"
import { useUser, useFirestore, useDoc, useMemoFirebase, useCollection } from "@/firebase"
import { collection, doc, query, orderBy, limit, updateDoc } from "firebase/firestore"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import { useToast } from "@/hooks/use-toast"

export default function UserDashboard() {
  const { user, isUserLoading } = useUser()
  const router = useRouter()
  const db = useFirestore()
  const { toast } = useToast()

  const [editMode, setEditMode] = useState(false)
  const [profileForm, setProfileForm] = useState({ firstName: "", profileImageUrl: "" })

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push("/login")
    }
  }, [user, isUserLoading, router])

  const userDocRef = useMemoFirebase(() => (db && user) ? doc(db, "users", user.uid) : null, [db, user])
  const transactionsQuery = useMemoFirebase(() => (db && user) ? query(collection(db, "users", user.uid, "transactions"), orderBy("transactionDate", "desc"), limit(10)) : null, [db, user])

  const { data: profile } = useDoc(userDocRef)
  const { data: transactions, isLoading: isTransactionsLoading } = useCollection(transactionsQuery)

  useEffect(() => {
    if (profile) {
      setProfileForm({ firstName: profile.firstName || "", profileImageUrl: profile.profileImageUrl || "" })
    }
  }, [profile])

  const handleUpdateProfile = async () => {
    if (!db || !user) return
    try {
      await updateDoc(doc(db, "users", user.uid), { firstName: profileForm.firstName, profileImageUrl: profileForm.profileImageUrl })
      toast({ title: "Sucesso", description: "Perfil atualizado." })
      setEditMode(false)
    } catch (e) {
      toast({ title: "Erro", variant: "destructive" })
    }
  }

  if (isUserLoading || !user) {
    return <div className="min-h-screen bg-background flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
  }

  const nameForInitials = profile?.username || user?.email || "VB"
  const userInitials = nameForInitials.length >= 2 ? nameForInitials.substring(0, 2).toUpperCase() : nameForInitials.toUpperCase()
  const uidShort = user?.uid ? user.uid.substring(0, 8) : "..."

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row md:items-center gap-6 mb-8 bg-secondary/20 p-6 md:p-8 rounded-[2rem] border border-white/5">
          <div className="flex items-center gap-6">
            <div className="relative group shrink-0">
              <div className="h-20 w-20 md:h-24 md:w-24 rounded-3xl bg-primary/20 flex items-center justify-center text-primary text-2xl font-bold border-2 border-primary/50 overflow-hidden">
                {profile?.profileImageUrl ? <img src={profile.profileImageUrl} alt="Avatar" className="w-full h-full object-cover" /> : userInitials}
              </div>
              <Button size="icon" variant="secondary" className="absolute -bottom-2 -right-2 h-8 w-8 rounded-full shadow-lg border border-border" onClick={() => setEditMode(!editMode)}>
                <Camera className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-2xl md:text-4xl font-bold font-headline tracking-tighter truncate">Cofre de {profile?.firstName || profile?.username || "Vlad"}</h1>
              <div className="flex flex-wrap items-center gap-2 mt-1">
                <Badge variant="outline" className="border-primary/30 text-primary uppercase text-[8px] h-5">Membro VIP</Badge>
                <span className="text-xs text-muted-foreground">ID #{uidShort}</span>
              </div>
            </div>
          </div>
          {editMode && (
            <Card className="w-full md:flex-1 max-w-md bg-background/50 p-4">
              <div className="space-y-4">
                <div className="grid gap-1"><Label className="text-xs">Seu Nome</Label><Input value={profileForm.firstName} onChange={(e) => setProfileForm({...profileForm, firstName: e.target.value})} className="h-8 text-sm" /></div>
                <div className="grid gap-1"><Label className="text-xs">URL da Foto</Label><Input value={profileForm.profileImageUrl} onChange={(e) => setProfileForm({...profileForm, profileImageUrl: e.target.value})} className="h-8 text-sm" /></div>
                <div className="flex gap-2"><Button size="sm" className="flex-1" onClick={handleUpdateProfile}><Save className="h-4 w-4" /> Salvar</Button></div>
              </div>
            </Card>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
          <Card className="bg-primary/10 border-primary/20 relative overflow-hidden group">
            <CardHeader><CardDescription className="text-primary/70">Saldo Principal</CardDescription><CardTitle className="text-4xl font-bold">R$ {profile?.mainBalance?.toLocaleString('pt-BR') || "0,00"}</CardTitle></CardHeader>
            <Coins className="absolute bottom-[-10px] right-[-10px] h-24 w-24 text-primary/10 rotate-12" />
          </Card>
        </div>

        <Card className="bg-secondary/30 border-border overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between p-6">
            <CardTitle className="text-lg flex items-center gap-2"><History className="h-5 w-5 text-primary" /> Atividade</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="w-full">
              <div className="min-w-[600px]">
                <Table>
                  <TableHeader><TableRow><TableHead>Tipo</TableHead><TableHead>Valor</TableHead><TableHead>Data</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {transactions?.map((tx) => (
                      <TableRow key={tx.id}>
                        <TableCell><div className="flex items-center gap-2 text-xs font-bold uppercase">{tx.type}</div></TableCell>
                        <TableCell className={cn("font-bold text-xs", tx.amount > 0 ? "text-green-500" : "text-red-500")}>R$ {tx.amount?.toLocaleString('pt-BR') || "0"}</TableCell>
                        <TableCell className="text-[10px] text-muted-foreground">{tx.transactionDate ? format(new Date(tx.transactionDate), "dd/MM HH:mm") : "-"}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              <ScrollBar orientation="horizontal" />
            </ScrollArea>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
