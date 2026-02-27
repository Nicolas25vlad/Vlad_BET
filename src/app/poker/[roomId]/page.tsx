
"use client"

import { useState, useEffect } from "react"
import { Navigation } from "@/components/Navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Spade, Heart, Diamond, Club, MessageSquare, Send, Loader2, User, ChevronLeft } from "lucide-react"
import { cn } from "@/lib/utils"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { playAgainstAIPokerBots } from "@/ai/flows/play-against-ai-poker-bots"
import { useFirestore, useDoc, useMemoFirebase, useUser } from "@/firebase"
import { doc } from "firebase/firestore"
import { useParams, useRouter } from "next/navigation"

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
        { user: "Sistema", text: `Mesa: ${room.roomName}. Blinds: R$ ${room.smallBlind}/${room.bigBlind}` }
      ])
    }
  }, [room])

  const handleAction = async (action: string) => {
    if (!room) return

    const actionMap: Record<string, string> = {
      fold: "Desistiu",
      check: "Mesa",
      call: "Pagou",
      raise: "Aumentou"
    }
    const actionText = actionMap[action] || action
    const playerName = user?.displayName || user?.email?.split('@')[0] || "Você"
    
    setMessages(prev => [...prev, { user: playerName, text: actionText }])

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
            fold: "DESISTIU",
            check: "MESA",
            call: "PAGOU",
            raise: "AUMENTOU"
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
    <div className="min-h-screen bg-background flex flex-col text-foreground overflow-hidden">
      <Navigation />
      
      <main className="flex-1 flex flex-col p-2 md:p-4 gap-2 md:gap-4 max-h-[calc(100vh-64px)] overflow-hidden">
        {/* Header da Sala - Mais compacto no mobile */}
        <div className="flex items-center justify-between px-2 py-1">
          <Button variant="ghost" size="sm" onClick={() => router.back()} className="h-8 px-2 gap-1 text-xs">
            <ChevronLeft className="h-4 w-4" /> Sair
          </Button>
          <div className="text-center flex-1">
            <h2 className="text-sm md:text-lg font-bold font-headline truncate max-w-[150px] md:max-w-none mx-auto">{room.roomName}</h2>
            <p className="text-[10px] text-muted-foreground uppercase tracking-widest hidden md:block">Blinds: R$ {room.smallBlind} / R$ {room.bigBlind}</p>
          </div>
          <Badge variant="outline" className="text-[10px] border-primary/30 text-primary h-6">#{roomId.substring(0,4)}</Badge>
        </div>

        {/* Área da Mesa - Centralizada e Escalável */}
        <div className="relative flex-1 flex flex-col items-center justify-center p-4">
          <div className="w-full max-w-4xl aspect-[16/9] poker-table rounded-[60px] md:rounded-[120px] lg:rounded-[200px] flex items-center justify-center relative shadow-2xl transition-all">
            
            {/* Pote Central */}
            <div className="flex flex-col items-center gap-2 md:gap-4 z-10">
              <div className="bg-black/80 backdrop-blur-md px-4 py-1 md:px-6 md:py-2 rounded-full border border-yellow-500/50 shadow-lg scale-75 md:scale-100">
                <p className="text-[8px] md:text-[10px] text-yellow-500/70 font-bold text-center uppercase">Pote</p>
                <p className="text-lg md:text-3xl font-bold text-yellow-500 tabular-nums">R$ {pot.toLocaleString()}</p>
              </div>
              <div className="flex gap-1 md:gap-2 scale-75 md:scale-100">
                {communityCards.map((card, idx) => (
                  <PokerCard key={idx} card={card} />
                ))}
              </div>
            </div>

            {/* Assento Você (Embaixo) */}
            <div className="absolute bottom-[-20px] md:bottom-[-40px] flex flex-col items-center gap-1 md:gap-2">
              <div className="flex gap-1 md:gap-2 scale-75 md:scale-110">
                {playerHand.map((card, idx) => (
                  <PokerCard key={idx} card={card} large />
                ))}
              </div>
              <div className="bg-primary px-3 py-1 rounded-full border border-white/20 shadow-xl flex items-center gap-1.5 min-w-[80px] justify-center">
                <User className="h-3 w-3" />
                <span className="text-[10px] md:text-xs font-bold truncate">VOCÊ</span>
              </div>
            </div>

            {/* Assento Bot (Em cima) */}
            {room.hasBots && (
              <div className="absolute top-[-10px] md:top-[-20px] flex flex-col items-center">
                <div className="bg-secondary/90 px-2 py-0.5 md:px-3 md:py-1 rounded-full border border-accent/30 flex items-center gap-1.5 mb-1 scale-90 md:scale-100">
                  <Badge variant="outline" className="h-3 px-1 text-[8px] bg-accent/20 border-accent/40">IA</Badge>
                  <span className="text-[10px] font-bold">Bot_Estrategista</span>
                </div>
                <div className="flex gap-0.5 opacity-40 scale-75 md:scale-100">
                  <div className="w-4 h-6 md:w-6 md:h-9 bg-primary/20 rounded border border-white/10" />
                  <div className="w-4 h-6 md:w-6 md:h-9 bg-primary/20 rounded border border-white/10" />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Painel Inferior: Controles e Chat */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-4 items-end px-2 pb-2">
          
          {/* Ações de Jogo */}
          <div className="md:col-span-7 lg:col-span-8">
             <Card className="glass-card border-none shadow-none md:shadow-lg">
               <CardContent className="p-2 md:p-3 flex flex-col gap-2">
                 {/* Botões de Ação Rápida */}
                 <div className="grid grid-cols-3 gap-1 md:gap-2">
                   <Button 
                    variant="destructive" 
                    className="h-10 md:h-12 text-xs md:text-sm font-bold rounded-xl"
                    onClick={() => handleAction("fold")}
                    disabled={currentTurn !== "player"}
                   >
                     FOLD
                   </Button>
                   <Button 
                    variant="outline" 
                    className="h-10 md:h-12 text-xs md:text-sm font-bold rounded-xl border-primary text-primary"
                    onClick={() => handleAction("check")}
                    disabled={currentTurn !== "player"}
                   >
                     MESA
                   </Button>
                   <Button 
                    className="h-10 md:h-12 text-xs md:text-sm font-bold rounded-xl bg-primary hover:bg-primary/90"
                    onClick={() => handleAction("call")}
                    disabled={currentTurn !== "player"}
                   >
                     CALL {room.bigBlind}
                   </Button>
                 </div>
                 
                 {/* Controle de Aumento (Raise) */}
                 <div className="flex items-center gap-2 bg-background/60 p-1 rounded-xl border border-white/5">
                   <span className="text-[10px] font-bold text-muted-foreground ml-2 hidden sm:inline uppercase">RAISE</span>
                   <Input 
                    type="number" 
                    defaultValue={room.bigBlind * 4} 
                    className="flex-1 h-8 md:h-9 bg-transparent border-none text-right font-bold focus-visible:ring-0 text-xs md:text-sm" 
                   />
                   <Button size="sm" className="h-8 md:h-9 px-3 md:px-6 rounded-lg bg-accent hover:bg-accent/90 text-[10px] md:text-xs font-bold" onClick={() => handleAction("raise")} disabled={currentTurn !== "player"}>RAISE</Button>
                 </div>
               </CardContent>
             </Card>
          </div>

          {/* Chat Compacto e Histórico */}
          <div className="md:col-span-5 lg:col-span-4">
            <Card className="glass-card flex flex-col h-[100px] md:h-[160px] shadow-2xl overflow-hidden border-none md:border">
              <div className="px-3 py-1 border-b border-white/5 flex items-center justify-between bg-black/20">
                <div className="flex items-center gap-2 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                  <MessageSquare className="h-3 w-3 text-primary" /> Log da Mesa
                </div>
                {currentTurn === 'bot' && <Loader2 className="h-3 w-3 animate-spin text-primary" />}
              </div>
              <ScrollArea className="flex-1 p-2 md:p-3">
                <div className="space-y-1">
                  {messages.map((m, i) => (
                    <div key={i} className="text-[9px] md:text-[11px] animate-in fade-in slide-in-from-bottom-1">
                      <span className={cn(
                        "font-bold mr-1",
                        m.user === "Sistema" ? "text-muted-foreground" : 
                        m.user.includes("Bot") ? "text-accent" : "text-primary"
                      )}>{m.user}:</span>
                      <span className="text-muted-foreground/90">{m.text}</span>
                    </div>
                  ))}
                </div>
              </ScrollArea>
              <div className="p-1.5 border-t border-white/5 flex gap-2 bg-black/10">
                <Input 
                  placeholder="Mensagem..." 
                  className="h-7 text-[10px] bg-background/40 border-white/5 rounded-full" 
                  value={inputMsg}
                  onChange={(e) => setInputMsg(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                />
                <Button size="icon" className="h-7 w-7 rounded-full bg-primary" onClick={sendMessage}>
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
      "bg-white rounded-md md:rounded-lg flex flex-col items-center justify-between p-1 md:p-1.5 shadow-xl transition-all duration-300",
      large 
        ? "w-10 h-14 md:w-16 md:h-24 lg:w-20 lg:h-28" 
        : "w-8 h-11 md:w-10 md:h-14 lg:w-12 lg:h-18",
      isRed ? "text-red-600" : "text-black",
      "hover:-translate-y-1 md:hover:-translate-y-2 hover:shadow-primary/20"
    )}>
      <div className="w-full flex justify-start">
        <span className={cn("font-black leading-none", large ? "text-xs md:text-xl lg:text-2xl" : "text-[10px] md:text-sm lg:text-base")}>{value}</span>
      </div>
      <SuitIcon className={cn(large ? "h-4 w-4 md:h-8 md:w-8 lg:h-10 lg:w-10" : "h-3 w-3 md:h-4 md:w-4 lg:h-5 lg:w-5")} fill="currentColor" />
      <div className="w-full flex justify-end rotate-180">
        <span className={cn("font-black leading-none", large ? "text-xs md:text-xl lg:text-2xl" : "text-[10px] md:text-sm lg:text-base")}>{value}</span>
      </div>
    </div>
  )
}
