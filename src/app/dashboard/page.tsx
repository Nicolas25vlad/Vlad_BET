"use client"

import { Navigation } from "@/components/Navigation"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Coins, History, TrendingUp, Wallet, ArrowUpRight, ArrowDownRight, User } from "lucide-react"
import { cn } from "@/lib/utils"

export default function UserDashboard() {
  const transactions = [
    { id: 1, type: "Win", game: "Neon Fortune Slots", amount: "+$1,240.00", date: "2024-03-20 14:22", status: "Completed" },
    { id: 2, type: "Bet", game: "Royal Poker Room", amount: "-$50.00", date: "2024-03-20 13:45", status: "Completed" },
    { id: 3, type: "Deposit", game: "External Wallet", amount: "+$5,000.00", date: "2024-03-19 10:12", status: "Completed" },
    { id: 4, type: "Withdraw", game: "External Wallet", amount: "-$1,000.00", date: "2024-03-18 16:30", status: "Pending" },
  ]

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <main className="container mx-auto px-4 py-8">
        <div className="flex items-center gap-4 mb-8">
          <div className="h-16 w-16 rounded-full bg-primary/20 flex items-center justify-center text-primary text-2xl font-bold border-2 border-primary/50">
            VB
          </div>
          <div>
            <h1 className="text-3xl font-bold font-headline">Vlad's Vault</h1>
            <p className="text-muted-foreground">Member since Jan 2024 • VIP Level 4</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          <Card className="bg-primary/10 border-primary/20 relative overflow-hidden group">
            <CardHeader className="pb-2">
              <CardDescription className="text-primary/70">Main Balance</CardDescription>
              <CardTitle className="text-4xl font-bold tabular-nums">$25,430.40</CardTitle>
            </CardHeader>
            <CardContent className="flex gap-2">
              <Button size="sm" className="bg-primary hover:bg-primary/90 rounded-full h-8">Deposit</Button>
              <Button size="sm" variant="outline" className="border-primary/50 text-primary rounded-full h-8">Withdraw</Button>
            </CardContent>
            <Coins className="absolute bottom-[-20px] right-[-20px] h-32 w-32 text-primary/10 rotate-12 group-hover:rotate-45 transition-transform" />
          </Card>

          <Card className="bg-accent/10 border-accent/20 relative overflow-hidden group">
            <CardHeader className="pb-2">
              <CardDescription className="text-accent/70">Bonus Credits</CardDescription>
              <CardTitle className="text-4xl font-bold tabular-nums">4,200 <span className="text-sm font-normal">pts</span></CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xs text-accent/70 flex items-center gap-1">
                <TrendingUp className="h-3 w-3" /> Expiring in 12 days
              </div>
            </CardContent>
            <Wallet className="absolute bottom-[-20px] right-[-20px] h-32 w-32 text-accent/10 rotate-12 group-hover:rotate-45 transition-transform" />
          </Card>

          <Card className="bg-secondary/30 border-border">
            <CardHeader className="pb-2">
              <CardDescription>Win Rate (L30D)</CardDescription>
              <CardTitle className="text-4xl font-bold">58.4%</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="w-full bg-secondary h-2 rounded-full overflow-hidden">
                <div className="bg-green-500 h-full" style={{ width: '58.4%' }} />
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
                  Transaction History
                </CardTitle>
                <CardDescription>Recent activity across all games and wallet.</CardDescription>
              </div>
              <Button variant="ghost" size="sm" className="text-primary">Download CSV</Button>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Type</TableHead>
                    <TableHead>Game/Source</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactions.map((tx) => (
                    <TableRow key={tx.id} className="hover:bg-primary/5">
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {tx.amount.startsWith('+') ? 
                            <ArrowUpRight className="h-3 w-3 text-green-500" /> : 
                            <ArrowDownRight className="h-3 w-3 text-red-500" />
                          }
                          {tx.type}
                        </div>
                      </TableCell>
                      <TableCell className="text-xs">{tx.game}</TableCell>
                      <TableCell className={cn(
                        "font-mono font-bold",
                        tx.amount.startsWith('+') ? "text-green-500" : "text-red-500"
                      )}>{tx.amount}</TableCell>
                      <TableCell className="text-[10px] text-muted-foreground">{tx.date}</TableCell>
                      <TableCell>
                        <Badge variant={tx.status === 'Completed' ? 'default' : 'secondary'} className="text-[8px] uppercase tracking-wider">
                          {tx.status}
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
                  Profile Security
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="text-sm">2FA Authentication</div>
                  <Badge className="bg-green-500/20 text-green-500 border-green-500/20">Enabled</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <div className="text-sm">Last Login</div>
                  <div className="text-xs text-muted-foreground">Today, 14:02 PM</div>
                </div>
                <Button variant="outline" className="w-full text-xs h-8">Update Password</Button>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-primary/20 to-secondary/30 border-primary/20">
              <CardHeader>
                <CardTitle className="text-lg">Invite Friends</CardTitle>
                <CardDescription>Earn $50 for every referred player.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="p-3 bg-black/40 rounded-lg border border-primary/20 font-mono text-center text-primary text-sm mb-4">
                  VLAD-BETS-REWARD-2024
                </div>
                <Button className="w-full bg-primary hover:bg-primary/90">Copy Invite Link</Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
