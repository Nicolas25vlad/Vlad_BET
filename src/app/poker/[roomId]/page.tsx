"use client"

import { useState, useEffect, useMemo } from "react"
import { Navigation } from "@/components/Navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Spade, Heart, Diamond, Club, MessageSquare, Send, Loader2, User, ChevronLeft } from "lucide-react"
import { cn } from "@/lib/utils"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { playAgainstAIPokerBots, type PokerBotInput } from "@/ai/flows/play-against-ai-poker-bots"
import { useFirestore, useDoc, useMemoFirebase, useUser } from "@/firebase"
import { doc } from "firebase/firestore"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"

export default function PokerTable() {
  const params = useParams()
  const router = useRouter()
  const roomId = params?.roomId as string
  const db = useFirestore()
  const { user } = useUser()
  
  const [pot, setPot] = useState(1200)
  const [playerHand] = useState(["As", "Ks"])
  const [communityCards] = useState(["Th", "Jh", "2d"])
  const [currentTurn, setCurrentTurn] = useState("player")
  const [messages, setMessages] = useState<any[]>([])
  const [inputMsg, setInputMsg] = useState("")

  const roomRef = useMemoFirebase(() => db ? doc(db, "pokerRooms", roomId) : null, [db, roomId])
  const { data: room, isLoading } = useDoc(roomRef)

  useEffect(() => {
    if (room) {
      setMessages([
        { user: "Sistema", text: `Jogo iniciado na mesa: ${room.roomName}.` }
      ])
    }
  }, [room])

  const handleAction = async (action: string) => {
    if (!room) return

    let actionText = action
    const actionMap: Record<string, string> = {
      fold: "Desistiu",
      check: "Mesa",
      call: "Pagou",
      raise: "Aumentou"
    }
    actionText = actionMap[action] || action

    const playerName = user?.displayName || user?.email?.split('@')[0] || "Você"
    setMessages(prev => [...prev, { user: playerName, text: `Escolheu: ${actionText}` }])

    if (room.hasBots) {
      setCurrentTurn("bot")
      setTimeout(async () => {
        try {
          const response = await playAgainstAIPokerBots({
            hand: ["Qc", "Qs"],
            communityCards,
            potSize: pot,
            currentBet: room.bigBlind * 2,
            playerStack: 5000,
            playersInHand: 2,
            botPersonality: "aggressive",
          })
          
          const botActionPTMap: Record<string, string> = {
            fold: "DESISTIR",
            check: "MESA",
            call: "PAGAR",
            raise: "AUMENTAR"
          }

          setMessages(prev => [...prev, { user: "Bot_Estrategista", text: `${botActionPTMap[response.action]} - ${response.reasoning}` }])
          if (response.action === "raise" && response.raiseAmount) {
            setPot(prev => prev + response.raiseAmount!)
          }
        } catch (e) {
          console.error(e)
        } finally {
          setCurrentTurn("player")
        }
      }, 1500)
    }
  }

  const sendMessage = () => {
    if (!inputMsg.trim()) return
    const playerName = user?.displayName || user?.email?.split('@')[0] || "Você"
    setMessages(prev => [...prev, { user: playerName, text: inputMsg }])
    setInputMsg("")
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    )
  }

  if (!room) return null

  return (
    <div className="min-h-screen bg-background flex flex-col text-foreground overflow-x-hidden">
      <Navigation />
      
      <main className="flex-1 container mx-auto p-4 flex flex-col max-w-7xl">
        {/* Header da Sala */}
        <div className="flex items-center justify-between mb-6">
          <Button variant="ghost" size="sm" onClick={() => router.back()} className="gap-2">
            <ChevronLeft className="h-4 w-4" /> Sair da Mesa
          </Button>
          <div className="text-center">
            <h2 className="text-xl font-bold font-headline">{room.roomName}</h2>
            <p className="text-xs text-muted-foreground uppercase tracking-widest">Blinds: R$ {room.smallBlind} / R$ {room.bigBlind}</p>
          </div>
          <Badge variant="outline" className="border-primary/30 text-primary">ID: #{roomId.substring(0,6)}</Badge>
        </div>

        {/* Área da Mesa Responsiva */}
        <div className="relative flex-1 min-h-[400px] lg:min-h-[550px] flex items-center justify-center">
          <div className="w-full aspect-[16/9] max-w-4xl poker-table rounded-[120px] lg:rounded-[200px] flex items-center justify-center transition-all duration-500">
            
            {/* Pote Central */}
            <div className="flex flex-col items-center gap-4 z-10">
              <div className="bg-black/80 backdrop-blur-md px-6 py-2 rounded-full border border-yellow-500/50 shadow-lg">
                <p className="text-[10px] text-yellow-500/70 font-bold text-center uppercase">Pote Atual</p>
                <p className="text-xl lg:text-3xl font-bold text-yellow-500 tabular-nums">R$ {pot.toLocaleString()}</p>
              </div>
              <div className="flex gap-1.5 lg:gap-3 scale-90 lg:scale-100">
                {communityCards.map((card, idx) => (
                  <PokerCard key={idx} card={card} />
                ))}
              </div>
            </div>

            {/* Assentos (Responsividade Absoluta) */}
            {/* Você (Baixo) */}
            <div className="absolute -bottom-6 flex flex-col items-center gap-2">
              <div className="flex gap-2 scale-110 lg:scale-125">
                {playerHand.map((card, idx) => (
                  <PokerCard key={idx} card={card} large />
                ))}
              </div>
              <div className="bg-primary px-4 py-1.5 rounded-full border border-white/20 shadow-xl flex items-center gap-2">
                <User className="h-3 w-3" />
                <span className="text-xs font-bold truncate max-w-[100px]">VOCÊ</span>
              </div>
            </div>

            {/* Bots (Cima e Lados) */}
            {room.hasBots && (
              <>
                <div className="absolute -top-4 flex flex-col items-center">
                  <div className="bg-secondary/90 px-3 py-1 rounded-full border border-accent/30 flex items-center gap-2 mb-2">
                    <Badge variant="outline" className="h-4 px-1 text-[8px] bg-accent/20">BOT</Badge>
                    <span className="text-[10px] font-bold">Bot_Estrategista</span>
                  </div>
                  <div className="flex gap-1 opacity-60">
                    <div className="w-6 h-9 bg-primary/20 rounded border border-white/10" />
                    <div className="w-6 h-9 bg-primary/20 rounded border border-white/10" />
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Controles e Chat (Fundo) */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
          
          {/* Ações de Jogo */}
          <div className="lg:col-span-8 space-y-4">
             <Card className="glass-card">
               <CardContent className="p-4 flex flex-wrap items-center justify-center lg:justify-between gap-4">
                 <div className="flex gap-2">
                   <Button 
                    variant="destructive" 
                    className="rounded-xl h-12 px-6 lg:px-10 shadow-lg font-bold"
                    onClick={() => handleAction("fold")}
                    disabled={currentTurn !== "player"}
                   >
                     Desistir
                   </Button>
                   <Button 
                    variant="outline" 
                    className="rounded-xl h-12 px-6 lg:px-10 border-primary text-primary font-bold"
                    onClick={() => handleAction("check")}
                    disabled={currentTurn !== "player"}
                   >
                     Mesa
                   </Button>
                   <Button 
                    className="rounded-xl h-12 px-6 lg:px-10 bg-primary hover:bg-primary/90 shadow-lg font-bold"
                    onClick={() => handleAction("call")}
                    disabled={currentTurn !== "player"}
                   >
                     Pagar R$ {room.bigBlind}
                   </Button>
                 </div>
                 
                 <div className="flex items-center gap-2 bg-background/40 p-1.5 rounded-xl border border-white/5 w-full lg:w-auto">
                   <span className="text-[10px] font-bold text-muted-foreground ml-2 uppercase">Raise</span>
                   <Input 
                    type="number" 
                    defaultValue={room.bigBlind * 4} 
                    className="w-20 lg:w-24 h-9 bg-transparent border-none text-right font-bold focus-visible:ring-0" 
                   />
                   <Button size="sm" className="h-9 px-4 rounded-lg bg-accent hover:bg-accent/90" onClick={() => handleAction("raise")} disabled={currentTurn !== "player"}>Confirmar</Button>
                 </div>
               </CardContent>
             </Card>
          </div>

          {/* Chat Compacto */}
          <div className="lg:col-span-4">
            <Card className="glass-card h-[200px] flex flex-col shadow-2xl">
              <div className="px-3 py-2 border-b border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase">
                  <MessageSquare className="h-3 w-3 text-primary" /> Chat da Mesa
                </div>
                {currentTurn === 'bot' && <Loader2 className="h-3 w-3 animate-spin text-primary" />}
              </div>
              <ScrollArea className="flex-1 p-3">
                <div className="space-y-2">
                  {messages.map((m, i) => (
                    <div key={i} className="text-[11px] animate-in fade-in slide-in-from-bottom-1">
                      <span className={cn(
                        "font-bold mr-1.5",
                        m.user === "Sistema" ? "text-muted-foreground" : 
                        m.user.includes("Bot") ? "text-accent" : "text-primary"
                      )}>{m.user}:</span>
                      <span className="text-muted-foreground/90">{m.text}</span>
                    </div>
                  ))}
                </div>
              </ScrollArea>
              <div className="p-2 border-t border-white/5 flex gap-2">
                <Input 
                  placeholder="Chat..." 
                  className="h-8 text-xs bg-background/20 border-white/5 rounded-full" 
                  value={inputMsg}
                  onChange={(e) => setInputMsg(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                />
                <Button size="icon" className="h-8 w-8 rounded-full bg-primary" onClick={sendMessage}>
                  <Send className="h-3 w-3" />
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}

function PokerCard({ card, large = false }: { card: string, large?: boolean }) {
  const suit = card[1]
  const value = card[0]
  const isRed = suit === 'h' || suit === 'd'
  
  const SuitIcon = suit === 's' ? Spade : suit === 'h' ? Heart : suit === 'd' ? Diamond : Club

  return (
    <div className={cn(
      "bg-white rounded-lg flex flex-col items-center justify-between p-1.5 shadow-2xl transition-all duration-300",
      large ? "w-14 h-20 lg:w-20 lg:h-28" : "w-10 h-14 lg:w-12 lg:h-18",
      isRed ? "text-red-600" : "text-black",
      "hover:-translate-y-2 hover:rotate-1"
    )}>
      <div className="w-full flex justify-start">
        <span className={cn("font-black leading-none", large ? "text-lg lg:text-2xl" : "text-sm lg:text-base")}>{value}</span>
      </div>
      <SuitIcon className={cn(large ? "h-6 w-6 lg:h-10 lg:w-10" : "h-4 w-4 lg:h-5 lg:w-5")} fill="currentColor" />
      <div className="w-full flex justify-end rotate-180">
        <span className={cn("font-black leading-none", large ? "text-lg lg:text-2xl" : "text-sm lg:text-base")}>{value}</span>
      </div>
    </div>
  )
}