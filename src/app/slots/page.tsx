
"use client"

import { useState } from "react"
import { Navigation } from "@/components/Navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Coins, RotateCw, History, Info, Trophy, AlertCircle, Gamepad2, TrendingUp } from "lucide-react"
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
  const [reels, setReels] = useState(["🍒", "7️⃣", "💎"])
  const [isSpinning, setIsSpinning] = useState(false)
  const [betAmount, setBetAmount] = useState(10)

  const userDocRef = useMemoFirebase(() => user ? doc(db, "users", user.uid) : null, [db, user])
  const { data: profile } = useDoc(userDocRef)

  const spinsQuery = useMemoFirebase(() => {
    if (!db || !user) return null
    return query(collection(db, "users", user.uid, "slotSpins"), orderBy("spinDate", "desc"), limit(5))
  }, [db, user])
  const { data: history } = useCollection(spinsQuery)

  const postWebhookMessage = async (userName: string, amount: number) => {
    if (!db) return
    await addDoc(collection(db, "globalChat"), {
      userId: "system",
      userName: "BOT_PREMIAÇÕES",
      userImageUrl: "https://picsum.photos/seed/system/200/200",
      text: `🔥 UAU! ${userName.toUpperCase()} acaba de ganhar R$ ${amount.toFixed(2)} nos Slots Neon!`,
      isSystem: true,
      timestamp: new Date().toISOString()
    })
  }

  const spin = async () => {
    if (!user || !db || !profile) {
      toast({ title: "Erro", description: "Você precisa estar logado para jogar.", variant: "destructive" })
      return
    }

    if (profile.mainBalance < betAmount) {
      toast({ title: "Saldo Insuficiente", description: "Deposite fundos para continuar.", variant: "destructive" })
      return
    }

    setIsSpinning(true)

    setTimeout(async () => {
      const newReels = Array(REEL_COUNT).fill(null).map(() => 
        SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)]
      )
      
      setReels(newReels)
      setIsSpinning(false)

      const isJackpot = newReels.every(s => s === newReels[0])
      const isAnyPair = newReels[0] === newReels[1] || newReels[1] === newReels[2] || newReels[0] === newReels[2]
      
      const win = isJackpot ? betAmount * 15 : isAnyPair ? betAmount * 2 : 0

      const userRef = doc(db, "users", user.uid)
      updateDoc(userRef, { mainBalance: increment(win - betAmount) })

      const spinData = {
        userId: user.uid,
        slotGameConfigurationId: "classic-neon",
        spinDate: new Date().toISOString(),
        betAmount: betAmount,
        resultSymbols: newReels,
        isWin: win > 0,
        winAmount: win,
        balanceBefore: profile.mainBalance,
        balanceAfter: profile.mainBalance - betAmount + win
      }
      addDoc(collection(db, "users", user.uid, "slotSpins"), spinData)

      if (win > 0) {
        toast({
          title: isJackpot ? "JACKPOT ABSOLUTO!" : "VITÓRIA!",
          description: `Você faturou R$ ${win.toFixed(2)}!`,
        })

        // Webhook Mock: Se o ganho for alto (jackpot), posta no chat global
        if (isJackpot) {
          postWebhookMessage(profile.firstName || profile.username || "Um jogador", win)
        }
      }
    }, 1200)
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      <Navigation />
      
      <main className="container mx-auto px-4 py-8 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Slot Machine Main Area */}
          <div className="lg:col-span-8 space-y-6">
            <Card className="bg-secondary/20 border-border overflow-hidden rounded-3xl shadow-2xl border-white/5">
              <CardHeader className="bg-primary/10 border-b border-white/5 py-6">
                <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/20 rounded-xl">
                      <Gamepad2 className="text-primary h-6 w-6" />
                    </div>
                    <div>
                      <CardTitle className="text-2xl font-black font-headline tracking-tighter uppercase italic">Fortuna <span className="text-primary">Neon</span></CardTitle>
                      <Badge variant="outline" className="text-[10px] text-muted-foreground uppercase tracking-widest mt-1">Classic 3-Reel Edition</Badge>
                    </div>
                  </div>
                  <div className="bg-black/60 px-4 py-2 rounded-2xl border border-primary/30 neon-glow">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase text-center">Grand Jackpot</p>
                    <p className="text-xl font-black text-primary tabular-nums tracking-tight">R$ 1.245.203,50</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-8 lg:p-12">
                {/* Reels Area */}
                <div className="flex justify-center gap-3 lg:gap-6 mb-12">
                  {reels.map((symbol, idx) => (
                    <div 
                      key={idx}
                      className={cn(
                        "w-full max-w-[140px] h-40 lg:h-64 rounded-2xl flex items-center justify-center text-5xl lg:text-8xl shadow-inner border-2 border-white/5 relative overflow-hidden",
                        "bg-gradient-to-b from-black via-zinc-900 to-black",
                        isSpinning && "animate-slot-spin"
                      )}
                    >
                      <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-transparent to-black/80 z-10 pointer-events-none" />
                      <span className="z-0 drop-shadow-[0_0_15px_rgba(255,255,255,0.4)]">{symbol}</span>
                    </div>
                  ))}
                </div>

                {/* Controls Area */}
                <div className="flex flex-col md:flex-row items-center justify-center gap-8">
                  <div className="flex items-center gap-2 p-1.5 bg-background/50 rounded-2xl border border-white/5 shadow-xl">
                    {[10, 50, 100, 500].map(amt => (
                      <Button
                        key={amt}
                        variant={betAmount === amt ? "default" : "ghost"}
                        onClick={() => setBetAmount(amt)}
                        className={cn(
                          "rounded-xl h-12 w-16 lg:w-20 text-xs font-bold transition-all",
                          betAmount === amt ? "bg-primary shadow-lg shadow-primary/20 scale-105" : "text-muted-foreground"
                        )}
                        disabled={isSpinning}
                      >
                        R$ {amt}
                      </Button>
                    ))}
                  </div>

                  <Button 
                    size="lg" 
                    className="h-20 lg:h-24 w-full md:w-56 rounded-3xl bg-primary hover:bg-primary/90 text-2xl font-black italic tracking-tighter shadow-2xl shadow-primary/30 transition-all hover:scale-105 active:scale-95 border-b-8 border-primary/50"
                    onClick={spin}
                    disabled={isSpinning || !profile}
                  >
                    {isSpinning ? (
                      <RotateCw className="h-10 w-10 animate-spin" />
                    ) : (
                      "GIRAR"
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Payout Table */}
            <Card className="glass-card">
              <CardHeader className="py-4 px-6 border-b border-white/5">
                <CardTitle className="text-xs uppercase tracking-[0.2em] font-bold text-muted-foreground flex items-center gap-2">
                  <Info className="h-3 w-3" /> Tabela de Pagamentos
                </CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4 p-6">
                {[
                  { sym: "7️⃣ 7️⃣ 7️⃣", label: "Jackpot", mult: "x15" },
                  { sym: "💎 💎 💎", label: "Luxo", mult: "x15" },
                  { sym: "🍀 🍀 🍀", label: "Sorte", mult: "x15" },
                  { sym: "Qualquer Par", label: "Consolação", mult: "x2" }
                ].map((item, i) => (
                  <div key={i} className="p-4 bg-background/40 rounded-2xl text-center border border-white/5 shadow-lg group hover:border-primary/30 transition-all">
                    <p className="text-2xl mb-2 group-hover:scale-110 transition-transform">{item.sym}</p>
                    <p className="text-[9px] text-muted-foreground uppercase font-black tracking-widest">{item.label}</p>
                    <p className="text-lg font-bold text-primary mt-1">{item.mult}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar Area */}
          <div className="lg:col-span-4 space-y-6">
            <Card className="glass-card shadow-xl">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm uppercase tracking-widest font-black text-muted-foreground flex items-center gap-2">
                  <Coins className="text-primary h-4 w-4" /> Carteira Atual
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-4xl font-black tabular-nums tracking-tighter">
                  R$ {profile?.mainBalance?.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) || "0,00"}
                </div>
                <div className="flex items-center gap-2 text-[10px] text-green-500 font-bold mt-2 uppercase tracking-widest">
                  <TrendingUp className="h-3 w-3" /> Transações Instantâneas
                </div>
                <Button variant="outline" className="w-full mt-6 rounded-xl border-primary/20 hover:bg-primary/10 transition-all h-12 font-bold">Adicionar Créditos</Button>
              </CardContent>
            </Card>

            <Card className="glass-card shadow-xl">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm uppercase tracking-widest font-black text-muted-foreground flex items-center gap-2">
                  <History className="text-primary h-4 w-4" /> Histórico Recente
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-white/5">
                  {!history || history.length === 0 ? (
                    <div className="p-8 text-center text-muted-foreground italic text-xs">Ainda sem giros nesta sessão.</div>
                  ) : (
                    history.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between p-4 hover:bg-white/5 transition-colors">
                        <div className="flex gap-1.5 text-xl bg-black/40 px-3 py-1 rounded-full border border-white/5">
                          {item.resultSymbols?.map((s, i) => <span key={i}>{s}</span>)}
                        </div>
                        <div className={cn(
                          "font-black text-sm tabular-nums",
                          item.winAmount > 0 ? "text-green-500" : "text-red-400"
                        )}>
                          {item.winAmount > 0 ? `+ R$ ${item.winAmount.toFixed(0)}` : `- R$ ${item.betAmount.toFixed(0)}`}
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
