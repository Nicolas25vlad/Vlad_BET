"use client"

import { useState, useEffect } from "react"
import { Navigation } from "@/components/Navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Coins, RotateCw, History, Info, Trophy, AlertCircle, Gamepad2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { useToast } from "@/hooks/use-toast"
import { Badge } from "@/components/ui/badge"
import { useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase"
import { doc, collection, updateDoc, increment, addDoc, query, orderBy, limit } from "firebase/firestore"
import { useCollection } from "@/firebase"

const SYMBOLS = ["🍒", "🍋", "🔔", "💎", "7️⃣", "🍀"]
const REEL_COUNT = 3

export default function SlotsPage() {
  const { toast } = useToast()
  const { user } = useUser()
  const db = useFirestore()
  const [reels, setReels] = useState(["🍒", "🍒", "🍒"])
  const [isSpinning, setIsSpinning] = useState(false)
  const [betAmount, setBetAmount] = useState(10)

  // Get user profile for real balance
  const userDocRef = useMemoFirebase(() => user ? doc(db, "users", user.uid) : null, [db, user])
  const { data: profile } = useDoc(userDocRef)

  // Get recent spins
  const spinsQuery = useMemoFirebase(() => {
    if (!db || !user) return null
    return query(collection(db, "users", user.uid, "slotSpins"), orderBy("spinDate", "desc"), limit(10))
  }, [db, user])
  const { data: history } = useCollection(spinsQuery)

  const spin = async () => {
    if (!user || !db || !profile) {
      toast({ title: "Erro", description: "Você precisa estar logado para jogar.", variant: "destructive" })
      return
    }

    if (profile.mainBalance < betAmount) {
      toast({
        title: "Saldo Insuficiente",
        description: "Por favor, deposite mais fundos para continuar jogando.",
        variant: "destructive"
      })
      return
    }

    setIsSpinning(true)

    // Optimistic balance update locally (UI will reflect change via profile hook after Firestore update)
    const newBalanceBefore = profile.mainBalance - betAmount

    setTimeout(async () => {
      const newReels = Array(REEL_COUNT).fill(null).map(() => 
        SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)]
      )
      
      setReels(newReels)
      setIsSpinning(false)

      const win = newReels.every(s => s === newReels[0]) 
        ? betAmount * 10 
        : newReels[0] === newReels[1] || newReels[1] === newReels[2]
        ? betAmount * 2
        : 0

      // Update Firestore Balance
      const userRef = doc(db, "users", user.uid)
      await updateDoc(userRef, {
        mainBalance: increment(win - betAmount)
      })

      // Record Spin
      const spinRef = collection(db, "users", user.uid, "slotSpins")
      await addDoc(spinRef, {
        userId: user.uid,
        slotGameConfigurationId: "classic-neon",
        spinDate: new Date().toISOString(),
        betAmount: betAmount,
        resultSymbols: newReels,
        isWin: win > 0,
        winAmount: win,
        balanceBefore: profile.mainBalance,
        balanceAfter: profile.mainBalance - betAmount + win
      })

      // Record Transaction
      const txRef = collection(db, "users", user.uid, "transactions")
      await addDoc(txRef, {
        userId: user.uid,
        type: win > 0 ? 'win' : 'bet',
        amount: win > 0 ? win : -betAmount,
        currency: 'BRL',
        transactionDate: new Date().toISOString(),
        status: 'completed',
        description: win > 0 ? `Vitória no Slots Neon` : `Aposta no Slots Neon`
      })

      if (win > 0) {
        toast({
          title: "GRANDE VITÓRIA!",
          description: `Você ganhou R$ ${win.toFixed(2)}!`,
        })
      }
    }, 1500)
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          <div className="lg:col-span-2 space-y-6">
            <Card className="bg-secondary/40 border-border overflow-hidden">
              <CardHeader className="bg-primary/5 border-b">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-2xl font-headline flex items-center gap-2">
                    <Gamepad2 className="text-primary" />
                    Slots Fortuna Neon
                  </CardTitle>
                  <Badge variant="outline" className="text-accent border-accent/30 animate-pulse">
                    JACKPOT: R$ 1.245.203
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="p-8">
                <div className="flex justify-center gap-4 mb-12">
                  {reels.map((symbol, idx) => (
                    <div 
                      key={idx}
                      className={cn(
                        "w-24 h-40 md:w-32 md:h-48 bg-black rounded-xl border-4 border-primary/20 flex items-center justify-center text-4xl md:text-6xl shadow-[0_0_30px_rgba(128,38,217,0.2)]",
                        isSpinning && "animate-slot-spin"
                      )}
                    >
                      {symbol}
                    </div>
                  ))}
                </div>

                <div className="flex flex-col md:flex-row items-center justify-center gap-6">
                  <div className="flex items-center gap-2 md:gap-4 bg-background/50 p-2 rounded-full border border-border">
                    {[10, 50, 100, 500].map(amt => (
                      <Button
                        key={amt}
                        variant={betAmount === amt ? "default" : "ghost"}
                        onClick={() => setBetAmount(amt)}
                        className="rounded-full h-8 w-14 md:h-10 md:w-16 text-xs"
                        disabled={isSpinning}
                      >
                        R$ {amt}
                      </Button>
                    ))}
                  </div>

                  <Button 
                    size="lg" 
                    className="h-16 w-40 md:h-20 md:w-48 rounded-2xl bg-primary text-xl md:text-2xl font-bold shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all hover:scale-105"
                    onClick={spin}
                    disabled={isSpinning || !profile}
                  >
                    {isSpinning ? (
                      <RotateCw className="h-8 w-8 animate-spin" />
                    ) : (
                      "GIRAR"
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-secondary/20 border-border">
              <CardHeader>
                <CardTitle className="text-sm flex items-center gap-2">
                  <Info className="h-4 w-4 text-muted-foreground" />
                  Multiplicadores de Pagamento
                </CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-3 bg-background/40 rounded-lg text-center border border-border/50">
                  <p className="text-xl md:text-2xl mb-1">💎💎💎</p>
                  <p className="text-[10px] text-muted-foreground uppercase">Multiplicador x10</p>
                </div>
                <div className="p-3 bg-background/40 rounded-lg text-center border border-border/50">
                  <p className="text-xl md:text-2xl mb-1">7️⃣7️⃣7️⃣</p>
                  <p className="text-[10px] text-muted-foreground uppercase">Multiplicador x10</p>
                </div>
                <div className="p-3 bg-background/40 rounded-lg text-center border border-border/50">
                  <p className="text-xl md:text-2xl mb-1">Quaisquer 3</p>
                  <p className="text-[10px] text-muted-foreground uppercase">Multiplicador x10</p>
                </div>
                <div className="p-3 bg-background/40 rounded-lg text-center border border-border/50">
                  <p className="text-xl md:text-2xl mb-1">Quaisquer 2</p>
                  <p className="text-[10px] text-muted-foreground uppercase">Multiplicador x2</p>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="bg-secondary/40 border-border">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Coins className="text-accent" />
                  Carteira
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold mb-4 tabular-nums">
                  R$ {profile?.mainBalance?.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) || "0,00"}
                </div>
                <Button variant="outline" className="w-full">Adicionar Fundos</Button>
              </CardContent>
            </Card>

            <Card className="bg-secondary/40 border-border flex-1">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <History className="text-primary" />
                  Histórico Real
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {!history || history.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <AlertCircle className="h-8 w-8 mx-auto mb-2 opacity-20" />
                      <p className="text-sm">Nenhum giro gravado no banco.</p>
                    </div>
                  ) : (
                    history.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between p-2 rounded bg-background/30 border border-border/30">
                        <div className="flex gap-1 text-base md:text-lg">
                          {item.resultSymbols?.map((s, i) => <span key={i}>{s}</span>)}
                        </div>
                        <div className={cn(
                          "font-bold text-sm",
                          item.winAmount > 0 ? "text-green-500" : "text-red-400"
                        )}>
                          {item.winAmount > 0 ? `+R$ ${item.winAmount}` : `-R$ ${item.betAmount}`}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
