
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
import { Coins, History, TrendingUp, Wallet, ArrowUpRight, ArrowDownRight, User, Loader2, Save, Camera, Star } from "lucide-react"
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
  const [profileForm, setProfileForm] = useState({
    firstName: "",
    profileImageUrl: ""
  })

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push("/login")
    }
  }, [user, isUserLoading, router])

  const userDocRef = useMemoFirebase(() => {
    if (!db || !user) return null
    return doc(db, "users", user.uid)
  }, [db, user])

  const transactionsQuery = useMemoFirebase(() => {
    if (!db || !user) return null
    return query(
      collection(db, "users", user.uid, "transactions"),
      orderBy("transactionDate", "desc"),
      limit(10)
    )
  }, [db, user])

  const { data: profile } = useDoc(userDocRef)
  const { data: transactions, isLoading: isTransactionsLoading } = useCollection(transactionsQuery)

  useEffect(() => {
    if (profile) {
      setProfileForm({
        firstName: profile.firstName || "",
        profileImageUrl: profile.profileImageUrl || ""
      })
    }
  }, [profile])

  const handleUpdateProfile = async () => {
    if (!db || !user) return

    try {
      await updateDoc(doc(db, "users", user.uid), {
        firstName: profileForm.firstName,
        profileImageUrl: profileForm.profileImageUrl
      })
      toast({ title: "Sucesso", description: "Perfil atualizado com sucesso." })
      setEditMode(false)
    } catch (e) {
      toast({ title: "Erro", description: "Falha ao atualizar perfil.", variant: "destructive" })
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
        <div className="flex flex-col md:flex-row md:items-center gap-6 mb-8 bg-secondary/20 p-6 md:p-8 rounded-[2rem] border border-white/5">
          <div className="flex items-center gap-6">
            <div className="relative group shrink-0">
              <div className="h-20 w-20 md:h-24 md:w-24 rounded-3xl bg-primary/20 flex items-center justify-center text-primary text-2xl md:text-3xl font-bold border-2 border-primary/50 overflow-hidden">
                {profile?.profileImageUrl ? (
                  <img src={profile.profileImageUrl} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  profile?.username?.substring(0, 2)?.toUpperCase() || "VB"
                )}
              </div>
              <Button 
                size="icon" 
                variant="secondary" 
                className="absolute -bottom-2 -right-2 h-8 w-8 rounded-full shadow-lg border border-border"
                onClick={() => setEditMode(!editMode)}
              >
                <Camera className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-2xl md:text-4xl font-bold font-headline tracking-tighter truncate">
                Cofre de {profile?.firstName || profile?.username || "Vlad"}
              </h1>
              <div className="flex flex-wrap items-center gap-2 mt-1">
                <Badge variant="outline" className="border-primary/30 text-primary uppercase text-[8px] h-5">
                  Membro VIP
                </Badge>
                <span className="text-xs text-muted-foreground whitespace-nowrap">
                  Desde {profile?.registrationDate ? format(new Date(profile.registrationDate), "MMM yyyy", { locale: ptBR }) : "Jan 2024"}
                </span>
              </div>
            </div>
          </div>
          {editMode && (
            <Card className="w-full md:flex-1 max-w-md bg-background/50 border-primary/20 p-4 animate-in fade-in slide-in-from-right-4 mt-4 md:mt-0">
              <div className="space-y-4">
                <div className="grid gap-2">
                  <Label>Seu Nome</Label>
                  <Input value={profileForm.firstName} onChange={(e) => setProfileForm({...profileForm, firstName: e.target.value})} className="h-9 text-sm" />
                </div>
                <div className="grid gap-2">
                  <Label>URL da Foto de Perfil</Label>
                  <Input value={profileForm.profileImageUrl} onChange={(e) => setProfileForm({...profileForm, profileImageUrl: e.target.value})} className="h-9 text-sm" placeholder="https://..." />
                </div>
                <div className="flex gap-2">
                  <Button size="sm" className="flex-1 gap-2" onClick={handleUpdateProfile}><Save className="h-4 w-4" /> Salvar</Button>
                  <Button size="sm" variant="ghost" onClick={() => setEditMode(false)}>Cancelar</Button>
                </div>
              </div>
            </Card>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-8 mb-12">
          <Card className="bg-primary/10 border-primary/20 relative overflow-hidden group">
            <CardHeader className="pb-2">
              <CardDescription className="text-primary/70">Saldo Principal</CardDescription>
              <CardTitle className="text-2xl md:text-4xl font-bold tabular-nums">
                R$ {profile?.mainBalance?.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) || "0,00"}
              </CardTitle>
            </CardHeader>
            <CardContent className="flex gap-2 relative z-10">
              <Button size="sm" className="bg-primary hover:bg-primary/90 rounded-full h-8 px-4 text-xs">Depositar</Button>
              <Button size="sm" variant="outline" className="border-primary/50 text-primary rounded-full h-8 px-4 text-xs">Sacar</Button>
            </CardContent>
            <Coins className="absolute bottom-[-10px] right-[-10px] h-24 w-24 text-primary/10 rotate-12 group-hover:rotate-45 transition-transform" />
          </Card>

          <Card className="bg-accent/10 border-accent/20 relative overflow-hidden group">
            <CardHeader className="pb-2">
              <CardDescription className="text-accent/70">Saldo de Bônus</CardDescription>
              <CardTitle className="text-2xl md:text-4xl font-bold tabular-nums">
                R$ {profile?.bonusBalance?.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) || "0,00"}
              </CardTitle>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-[10px] md:text-xs text-accent/70 flex items-center gap-1 font-bold uppercase tracking-wider">
                <TrendingUp className="h-3 w-3" /> Requisitos Ativos
              </div>
            </CardContent>
            <Wallet className="absolute bottom-[-10px] right-[-10px] h-24 w-24 text-accent/10 rotate-12 group-hover:rotate-45 transition-transform" />
          </Card>

          <Card className="bg-secondary/30 border-border hidden lg:block">
            <CardHeader className="pb-2">
              <CardDescription>Status da Conta</CardDescription>
              <CardTitle className="text-2xl md:text-4xl font-bold">
                {profile?.isBanned ? "Banido" : "Ativo"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="w-full bg-secondary h-2 rounded-full overflow-hidden">
                <div className={cn("h-full", profile?.isBanned ? "bg-red-500" : "bg-green-500")} style={{ width: '100%' }} />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Card className="lg:col-span-2 bg-secondary/30 border-border overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between px-4 py-6 md:p-6">
              <div>
                <CardTitle className="text-lg flex items-center gap-2">
                  <History className="h-5 w-5 text-primary" />
                  Atividade Recente
                </CardTitle>
              </div>
              <Button variant="ghost" size="sm" className="text-primary text-xs">Ver Tudo</Button>
            </CardHeader>
            <CardContent className="p-0">
              <ScrollArea className="w-full">
                <div className="min-w-[600px]">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-border hover:bg-transparent">
                        <TableHead className="w-[100px]">Tipo</TableHead>
                        <TableHead>Descrição</TableHead>
                        <TableHead>Valor</TableHead>
                        <TableHead>Data</TableHead>
                        <TableHead className="text-right">Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {isTransactionsLoading ? (
                        <TableRow><TableCell colSpan={5} className="text-center py-8">Carregando...</TableCell></TableRow>
                      ) : transactions?.length === 0 ? (
                        <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground italic">Nenhuma transação.</TableCell></TableRow>
                      ) : transactions?.map((tx) => (
                        <TableRow key={tx.id} className="hover:bg-primary/5 border-border">
                          <TableCell>
                            <div className="flex items-center gap-2 text-xs font-bold uppercase">
                              {tx.amount > 0 ? 
                                <ArrowUpRight className="h-3 w-3 text-green-500" /> : 
                                <ArrowDownRight className="h-3 w-3 text-red-500" />
                              }
                              {tx.type === 'deposit' ? 'Dep.' : 
                               tx.type === 'withdrawal' ? 'Saq.' :
                               tx.type === 'win' ? 'Vit.' : 'Apo.'}
                            </div>
                          </TableCell>
                          <TableCell className="text-[10px] md:text-xs max-w-[150px] truncate">{tx.description || "-"}</TableCell>
                          <TableCell className={cn(
                            "font-mono font-bold text-xs",
                            tx.amount > 0 ? "text-green-500" : "text-red-500"
                          )}>
                            {tx.amount > 0 ? "+" : ""}R$ {Math.abs(tx.amount).toLocaleString('pt-BR')}
                          </TableCell>
                          <TableCell className="text-[10px] text-muted-foreground whitespace-nowrap">
                            {tx.transactionDate ? format(new Date(tx.transactionDate), "dd/MM HH:mm") : "-"}
                          </TableCell>
                          <TableCell className="text-right">
                            <Badge variant={tx.status === 'completed' ? 'default' : 'secondary'} className="text-[8px] uppercase">
                              {tx.status === 'completed' ? 'OK' : '...'}
                            </Badge>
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

          <div className="space-y-6">
            <Card className="bg-secondary/30 border-border">
              <CardHeader className="p-6">
                <CardTitle className="text-sm md:text-lg flex items-center gap-2 uppercase tracking-widest font-black">
                  <User className="h-4 w-4 md:h-5 md:w-5 text-accent" />
                  Perfil & Segurança
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 px-6 pb-6">
                <div className="flex items-center justify-between text-xs md:text-sm">
                  <span className="text-muted-foreground">E-mail</span>
                  <span className="font-mono truncate ml-4">{profile?.email || user?.email}</span>
                </div>
                <div className="flex items-center justify-between text-xs md:text-sm">
                  <span className="text-muted-foreground">ID do Atleta</span>
                  <span className="font-mono text-[10px] opacity-50">#{user.uid.substring(0, 8)}</span>
                </div>
                <Button variant="outline" className="w-full text-[10px] md:text-xs h-9 font-bold uppercase tracking-widest" onClick={() => setEditMode(true)}>
                  Editar Detalhes
                </Button>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-primary/20 to-secondary/30 border-primary/20 p-6">
              <CardTitle className="text-lg mb-2">Programa Affiliados</CardTitle>
              <CardDescription className="mb-6 text-xs">Ganhe 15% de bônus sobre as apostas de seus convidados.</CardDescription>
              <div className="p-3 bg-black/40 rounded-xl border border-primary/20 font-mono text-center text-primary text-sm mb-4">
                {profile?.username?.toUpperCase() || "VLAD"}-2024
              </div>
              <Button className="w-full bg-primary hover:bg-primary/90 h-10 font-bold">COPIAR LINK</Button>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
