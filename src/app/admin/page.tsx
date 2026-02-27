"use client"

import { Navigation } from "@/components/Navigation"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Users, LayoutDashboard, Settings, Trophy, TrendingUp, Ban, Pencil, Plus } from "lucide-react"
import { cn } from "@/lib/utils"

export default function AdminPanel() {
  const users = [
    { id: 1, name: "Vlad Dracula", email: "vlad@vladbet.com", balance: "R$ 25.430,00", status: "Ativo" },
    { id: 2, name: "Van Helsing", email: "helsing@hunt.com", balance: "R$ 1.200,00", status: "Ativo" },
    { id: 3, name: "Mina Harker", email: "mina@journal.com", balance: "R$ 450,00", status: "Banido" },
    { id: 4, name: "Renfield", email: "flies@bug.com", balance: "R$ 0,00", status: "Ativo" },
  ]

  const customBets = [
    { id: 1, event: "Sucesso Lançamento SpaceX", odds: "1.45", status: "Ativo", participants: 124 },
    { id: 2, event: "Chuva em Londres (Amanhã)", odds: "2.10", status: "Ativo", participants: 45 },
    { id: 3, event: "Próxima Alta Histórica do BTC", odds: "5.80", status: "Pausado", participants: 890 },
  ]

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <main className="container mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-8">
          <Settings className="h-8 w-8 text-primary" />
          <h1 className="text-3xl font-bold font-headline">Centro de Controle Admin</h1>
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
                  <CardDescription>Volume Total da Plataforma</CardDescription>
                  <CardTitle className="text-2xl">R$ 1.245.000</CardTitle>
                </CardHeader>
                <CardContent>
                  <Badge className="bg-green-500/10 text-green-500 border-green-500/20">
                    +12.5% vs mês anterior
                  </Badge>
                </CardContent>
              </Card>
              <Card className="bg-secondary/30 border-border">
                <CardHeader className="pb-2">
                  <CardDescription>Jogadores Ativos</CardDescription>
                  <CardTitle className="text-2xl">4.231</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <TrendingUp className="h-3 w-3" /> 142 novos hoje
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
                  <CardDescription>Visualize e gerencie todos os participantes da plataforma.</CardDescription>
                </div>
                <div className="flex gap-2">
                  <Input placeholder="Buscar usuários..." className="w-64 bg-background/50 h-9" />
                  <Button size="sm">Buscar</Button>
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
                    {users.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell>
                          <div className="font-medium">{user.name}</div>
                          <div className="text-xs text-muted-foreground">{user.email}</div>
                        </TableCell>
                        <TableCell className="font-mono">{user.balance}</TableCell>
                        <TableCell>
                          <Badge variant={user.status === 'Ativo' ? 'default' : 'destructive'} className="text-[10px]">
                            {user.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button size="icon" variant="ghost" className="h-8 w-8 text-primary">
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive">
                              <Ban className="h-4 w-4" />
                            </Button>
                          </div>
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
                  <CardTitle>Apostas em Eventos Personalizados</CardTitle>
                  <CardDescription>Crie e atualize odds para eventos especiais.</CardDescription>
                </div>
                <Button className="bg-primary hover:bg-primary/90 gap-2">
                  <Plus className="h-4 w-4" /> Criar Nova Aposta
                </Button>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nome do Evento</TableHead>
                      <TableHead>Odds</TableHead>
                      <TableHead>Participantes</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {customBets.map((bet) => (
                      <TableRow key={bet.id}>
                        <TableCell className="font-medium">{bet.event}</TableCell>
                        <TableCell className="font-mono text-accent">{bet.odds}</TableCell>
                        <TableCell>{bet.participants}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className={cn(
                            "text-[10px]",
                            bet.status === 'Ativo' ? "border-green-500 text-green-500" : "border-yellow-500 text-yellow-500"
                          )}>
                            {bet.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button size="sm" variant="ghost">Editar Odds</Button>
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
