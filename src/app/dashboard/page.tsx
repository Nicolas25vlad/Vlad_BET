
"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Navigation } from "@/components/Navigation"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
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

  const { data: profile, isLoading: isProfileLoading } = useDoc(userDocRef)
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
        <div className="flex flex-col md:flex-row md:items-center gap-6 mb-12 bg-secondary/20 p-8 rounded-[2rem] border border-white/5">
          <div className="relative group">
            <div className="h-24 w-24 rounded-3xl bg-primary/20 flex items-center justify-center text-primary text-3xl font-bold border-2 border-primary/50 overflow-hidden">
              {profile?.profileImageUrl ? (
                <img src={profile.profileImageUrl} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                profile?.username?.substring(0, 2).toUpperCase() || "VB"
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
          <div className="flex-1">
            <h1 className="text-4xl font-bold font-headline tracking-tighter">Cofre de {profile?.firstName || profile?.username || "Vlad"}</h1>
            <div className="text-muted-foreground flex items-center gap-2 mt-1 text-sm">
              <Badge variant="outline" className="border-primary/30 text-primary uppercase text-[8px]">Membro VIP</Badge>
              <span>• Desde {profile?.registrationDate ? format(new Date(profile.registrationDate), "MMM yyyy", { locale: ptBR }) : "Jan 2024"}</span>
            </div>
          </div>
          {editMode && (
            <Card className="flex-1 max-w-md bg-background/50 border-primary/20 p-4 animate-in fade-in slide-in-from-right-4">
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

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          <Card className="bg-primary/10 border-primary/20 relative overflow-hidden group">
            <CardHeader className="pb-2">
              <CardDescription className="text-primary/70">Saldo Principal</CardDescription>
              <CardTitle className="text-4xl font-bold tabular-nums">
                R$ {profile?.mainBalance?.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) || "0,00"}
              </CardTitle>
            </CardHeader>
            <CardContent className="flex gap-2">
              <Button size="sm" className="bg-primary hover:bg-primary/90 rounded-full h-8">Depositar</Button>
              <Button size="sm" variant="outline" className="border-primary/50 text-primary rounded-full h-8">Sacar</Button>
            </CardContent>
            <Coins className="absolute bottom-[-20px] right-[-20px] h-32 w-32 text-primary/10 rotate-12 group-hover:rotate-45 transition-transform" />
          </Card>

          <Card className="bg-accent/10 border-accent/20 relative overflow-hidden group">
            <CardHeader className="pb-2">
              <CardDescription className="text-accent/70">Saldo de Bônus</CardDescription>
              <CardTitle className="text-4xl font-bold tabular-nums">
                R$ {profile?.bonusBalance?.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) || "0,00"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xs text-accent/70 flex items-center gap-1">
                <TrendingUp className="h-3 w-3" /> Requisitos de aposta ativos
              </div>
            </CardContent>
            <Wallet className="absolute bottom-[-20px] right-[-20px] h-32 w-32 text-accent/10 rotate-12 group-hover:rotate-45 transition-transform" />
          </Card>

          <Card className="bg-secondary/30 border-border">
            <CardHeader className="pb-2">
              <CardDescription>Status da Conta</CardDescription>
              <CardTitle className="text-4xl font-bold">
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
          <Card className="lg:col-span-2 bg-secondary/30 border-border">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <History className="h-5 w-5 text-primary" />
                  Histórico de Transações
                </CardTitle>
                <CardDescription>Atividade recente em todos os jogos e carteira.</CardDescription>
              </div>
              <Button variant="ghost" size="sm" className="text-primary">Ver Tudo</Button>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Descrição</TableHead>
                    <TableHead>Valor</TableHead>
                    <TableHead>Data</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isTransactionsLoading ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8">Carregando transações...</TableCell>
                    </TableRow>
                  ) : transactions?.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8">Nenhuma transação encontrada.</TableCell>
                    </TableRow>
                  ) : transactions?.map((tx) => (
                    <TableRow key={tx.id} className="hover:bg-primary/5">
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {tx.amount > 0 ? 
                            <ArrowUpRight className="h-3 w-3 text-green-500" /> : 
                            <ArrowDownRight className="h-3 w-3 text-red-500" />
                          }
                          {tx.type === 'deposit' ? 'Depósito' : 
                           tx.type === 'withdrawal' ? 'Saque' :
                           tx.type === 'win' ? 'Vitória' : 'Aposta'}
                        </div>
                      </TableCell>
                      <TableCell className="text-xs">{tx.description || "-"}</TableCell>
                      <TableCell className={cn(
                        "font-mono font-bold",
                        tx.amount > 0 ? "text-green-500" : "text-red-500"
                      )}>
                        {tx.amount > 0 ? "+" : ""}R$ {Math.abs(tx.amount).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </TableCell>
                      <TableCell className="text-[10px] text-muted-foreground">
                        {tx.transactionDate ? format(new Date(tx.transactionDate), "dd/MM/yyyy HH:mm") : "-"}
                      </TableCell>
                      <TableCell>
                        <Badge variant={tx.status === 'completed' ? 'default' : 'secondary'} className="text-[8px] uppercase tracking-wider">
                          {tx.status === 'completed' ? 'Concluído' : tx.status === 'pending' ? 'Pendente' : 'Falhou'}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <div className="space-y-6">
            <Card className="bg-secondary/30 border-border">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <User className="h-5 w-5 text-accent" />
                  Segurança do Perfil
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="text-sm">E-mail</div>
                  <div className="text-xs text-muted-foreground">{profile?.email || user?.email}</div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="text-sm">Último Login</div>
                  <div className="text-xs text-muted-foreground">
                    {profile?.lastLoginDate ? format(new Date(profile.lastLoginDate), "dd/MM HH:mm") : "Hoje"}
                  </div>
                </div>
                <Button variant="outline" className="w-full text-xs h-8" onClick={() => setEditMode(true)}>Atualizar Perfil</Button>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-primary/20 to-secondary/30 border-primary/20">
              <CardHeader>
                <CardTitle className="text-lg">Convidar Amigos</CardTitle>
                <CardDescription>Ganhe créditos de bônus para cada indicação.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="p-3 bg-black/40 rounded-lg border border-primary/20 font-mono text-center text-primary text-sm mb-4">
                  {profile?.username?.toUpperCase() || "VLAD"}-2024
                </div>
                <Button className="w-full bg-primary hover:bg-primary/90">Copiar Link</Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
