"use client"

import { useState, useEffect } from "react"
import { Navigation } from "@/components/Navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Spade, Heart, Diamond, Club, MessageSquare, Send, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { playAgainstAIPokerBots, type PokerBotInput, type PokerBotOutput } from "@/ai/flows/play-against-ai-poker-bots"
import { useFirestore, useDoc, useMemoFirebase, useUser } from "@/firebase"
import { doc } from "firebase/firestore"
import { useParams } from "next/navigation"

export default function PokerTable() {
  const params = useParams()
  const roomId = params?.roomId as string
  const db = useFirestore()
  const { user } = useUser()
  
  const [pot, setPot] = useState(1200)
  const [playerHand] = useState(["As", "Ks"])
  const [communityCards] = useState(["Th", "Jh", "2d"])
  const [currentTurn, setCurrentTurn] = useState("player")
  const [messages, setMessages] = useState<any[]>([])
  const [inputMsg, setInputMsg] = useState("")

  // Fetch real room data
  const roomRef = useMemoFirebase(() => db ? doc(db, "pokerRooms", roomId) : null, [db, roomId])
  const { data: room, isLoading } = useDoc(roomRef)

  useEffect(() => {
    if (room) {
      setMessages([
        { user: "Sistema", text: `Jogo iniciado na mesa: ${room.roomName}. Apostas: R$ ${room.smallBlind}/R$ ${room.bigBlind}` }
      ])
      if (room.hasBots) {
        setMessages(prev => [...prev, { user: "Bot_Agressivo", text: "Boa sorte a todos. Eu não facilito." }])
      }
    }
  }, [room])

  const handleAction = async (action: string) => {
    if (!room) return

    let actionText = action
    if (action === "fold") actionText = "Desistiu"
    if (action === "check") actionText = "Pediu Mesa"
    if (action === "call") actionText = "Pagou"
    if (action === "raise") actionText = "Aumentou"

    const playerName = user?.displayName || "Você"
    setMessages(prev => [...prev, { user: playerName, text: `Eu escolhi: ${actionText}` }])

    // Only trigger AI if room has bots enabled
    if (room.hasBots) {
      setCurrentTurn("bot")
      
      const botInput: PokerBotInput = {
        hand: ["Qc", "Qs"],
        communityCards: communityCards,
        potSize: pot,
        currentBet: room.bigBlind * 2,
        playerStack: 5000,
        playersInHand: 2,
        botPersonality: "aggressive",
      }

      try {
        const response = await playAgainstAIPokerBots(botInput)
        
        let botActionPT = response.action
        if (response.action === "fold") botActionPT = "DESISTIR"
        if (response.action === "check") botActionPT = "MESA"
        if (response.action === "call") botActionPT = "PAGAR"
        if (response.action === "raise") botActionPT = "AUMENTAR"

        setMessages(prev => [...prev, { user: "Bot_Agressivo", text: `${botActionPT} - ${response.reasoning}` }])
        
        if (response.action === "raise" && response.raiseAmount) {
          setPot(prev => prev + response.raiseAmount!)
        }
      } catch (error) {
        console.error("AI Error:", error)
      } finally {
        setCurrentTurn("player")
      }
    } else {
      setMessages(prev => [...prev, { user: "Sistema", text: "Aguardando outros jogadores reais entrarem..." }])
    }
  }

  const sendMessage = () => {
    if (!inputMsg.trim()) return
    const playerName = user?.displayName || "Você"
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

  if (!room) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container mx-auto p-20 text-center">
          <h1 className="text-2xl font-bold">Mesa não encontrada.</h1>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navigation />
      
      <main className="flex-1 container mx-auto p-4 flex flex-col">
        {/* Table Area */}
        <div className="relative flex-1 poker-table rounded-[150px] my-12 flex flex-col items-center justify-center min-h-[500px]">
          {/* Pot Display */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
            <Badge className="bg-black/60 text-yellow-500 text-2xl px-6 py-2 border-2 border-yellow-500/30 mb-4">
              POTE: R$ {pot}
            </Badge>
            <div className="flex gap-2">
              {communityCards.map((card, idx) => (
                <PokerCard key={idx} card={card} />
              ))}
            </div>
          </div>

          {/* Player Seat (Bottom) */}
          <div className="absolute -bottom-12 flex flex-col items-center">
            <div className="flex gap-4 mb-4">
              {playerHand.map((card, idx) => (
                <PokerCard key={idx} card={card} large />
              ))}
            </div>
            <Badge variant="secondary" className="px-4 py-1 text-lg border-primary/50 bg-black/80">
              {user?.displayName || user?.email?.split('@')[0] || "Vlad"} (VOCÊ)
            </Badge>
          </div>

          {/* Bot Seats - Only show if room has bots */}
          {room.hasBots && (
            <>
              <div className="absolute -top-8 left-1/4 flex flex-col items-center">
                <Badge variant="outline" className="bg-black/80 text-accent border-accent/40 mb-2">
                  Bot_Agressivo - R$ 4.820
                </Badge>
                <div className="flex gap-1">
                  <div className="w-8 h-12 bg-primary/20 rounded border border-primary/40" />
                  <div className="w-8 h-12 bg-primary/20 rounded border border-primary/40" />
                </div>
              </div>

              <div className="absolute top-1/2 -right-8 -translate-y-1/2 flex flex-col items-center">
                <Badge variant="outline" className="bg-black/80 text-muted-foreground border-border mb-2">
                  Bot_Neutro - R$ 2.100
                </Badge>
                <div className="flex gap-1">
                  <div className="w-8 h-12 bg-primary/20 rounded border border-primary/40" />
                  <div className="w-8 h-12 bg-primary/20 rounded border border-primary/40" />
                </div>
              </div>
            </>
          )}

          {/* Empty Seats if no bots */}
          {!room.hasBots && (
             <div className="absolute top-1/4 text-muted-foreground text-sm opacity-50 italic">
               Aguardando jogadores reais...
             </div>
          )}
        </div>

        {/* Controls and Chat */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="md:col-span-2 bg-secondary/50 border-border">
            <CardContent className="p-6 flex items-center justify-between gap-4">
              <div className="flex gap-2">
                <Button 
                  variant="destructive" 
                  className="rounded-xl px-8"
                  onClick={() => handleAction("fold")}
                  disabled={currentTurn !== "player"}
                >
                  Desistir
                </Button>
                <Button 
                  variant="outline" 
                  className="rounded-xl px-8 border-primary text-primary"
                  onClick={() => handleAction("check")}
                  disabled={currentTurn !== "player"}
                >
                  Mesa
                </Button>
                <Button 
                  className="rounded-xl px-8 bg-primary hover:bg-primary/90"
                  onClick={() => handleAction("call")}
                  disabled={currentTurn !== "player"}
                >
                  Pagar R$ {room.bigBlind}
                </Button>
              </div>
              <div className="flex items-center gap-3 bg-background/50 p-2 rounded-xl border border-border">
                <span className="text-sm font-medium text-muted-foreground">Aumentar para:</span>
                <Input type="number" defaultValue={room.bigBlind * 5} className="w-24 h-8 bg-transparent border-none text-right font-bold" />
                <Button size="sm" onClick={() => handleAction("raise")} disabled={currentTurn !== "player"}>Confirmar</Button>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-secondary/50 border-border h-48 flex flex-col">
            <div className="p-3 border-b flex items-center gap-2 text-sm font-bold">
              <MessageSquare className="h-4 w-4 text-primary" />
              CHAT DA MESA
            </div>
            <ScrollArea className="flex-1 p-3">
              <div className="space-y-2">
                {messages.map((m, i) => (
                  <div key={i} className="text-xs">
                    <span className={cn(
                      "font-bold mr-2",
                      m.user === "Sistema" ? "text-muted-foreground" : 
                      m.user === "Bot_Agressivo" ? "text-accent" : "text-primary"
                    )}>{m.user}:</span>
                    <span className="text-muted-foreground">{m.text}</span>
                  </div>
                ))}
              </div>
            </ScrollArea>
            <div className="p-2 border-t flex gap-2">
              <Input 
                placeholder="Digite uma mensagem..." 
                className="h-8 text-xs bg-background/30" 
                value={inputMsg}
                onChange={(e) => setInputMsg(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
              />
              <Button size="sm" className="h-8 w-8 p-0" onClick={sendMessage}>
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </Card>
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
      "bg-white rounded-md flex flex-col items-center justify-between p-1 shadow-md border border-gray-300 transition-transform hover:scale-110",
      large ? "w-16 h-24" : "w-10 h-14",
      isRed ? "text-red-600" : "text-black"
    )}>
      <span className={cn("font-bold leading-none", large ? "text-xl" : "text-sm")}>{value}</span>
      <SuitIcon className={large ? "h-6 w-6" : "h-4 w-4"} fill="currentColor" />
      <span className={cn("font-bold leading-none rotate-180", large ? "text-xl" : "text-sm")}>{value}</span>
    </div>
  )
}
