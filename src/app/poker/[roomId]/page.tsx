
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
  const roomId = (params?.roomId as string) || ""
  const db = useFirestore()
  const { user } = useUser()
  
  const [pot, setPot] = useState(1200)
  const [playerHand] = useState(["As", "Ks"])
  const [communityCards] = useState(["Th", "Jh", "2d"])
  const [currentTurn, setCurrentTurn] = useState("player")
  const [messages, setMessages] = useState<any[]>([])
  const [inputMsg, setInputMsg] = useState("")

  const roomRef = useMemoFirebase(() => (db && roomId) ? doc(db, "pokerRooms", roomId) : null, [db, roomId])
  const { data: room, isLoading } = useDoc(roomRef)

  useEffect(() => {
    if (room) {
      setMessages([
        { user: "Sistema", text: `Mesa: ${room.roomName || "Poker"}. Blinds: R$ ${room.smallBlind}/${room.bigBlind}` }
      ])
    }
  }, [room])

  const handleAction = async (action: string) => {
    if (!room) return
    const playerName = profileName(user)
    setMessages(prev => [...prev, { user: playerName, text: action.toUpperCase() }])

    if (room.hasBots) {
      setCurrentTurn("bot")
      setTimeout(async () => {
        try {
          const response = await playAgainstAIPokerBots({
            hand: ["Qc", "Qs"], communityCards, potSize: pot, currentBet: room.bigBlind * 2,
            playerStack: 5000, playersInHand: 2, botPersonality: "aggressive",
          })
          setMessages(prev => [...prev, { user: "Bot", text: `${response.action.toUpperCase()} - ${response.reasoning}` }])
          if (response.action === "raise" && response.raiseAmount) setPot(p => p + response.raiseAmount!)
        } catch (e) {
          console.error(e)
        } finally {
          setCurrentTurn("player")
        }
      }, 1500)
    }
  }

  function profileName(u: any) {
    return u?.displayName || u?.email?.split('@')[0] || "Você"
  }

  const sendMessage = () => {
    if (!inputMsg.trim()) return
    setMessages(prev => [...prev, { user: profileName(user), text: inputMsg }])
    setInputMsg("")
  }

  if (isLoading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin" /></div>
  if (!room || !roomId) return <div className="min-h-screen flex items-center justify-center">Mesa não encontrada.</div>

  const roomIdShort = roomId && roomId.length > 4 ? roomId.substring(0, 4).toUpperCase() : (roomId || "").toUpperCase()

  return (
    <div className="min-h-screen bg-background flex flex-col text-foreground overflow-hidden">
      <Navigation />
      <main className="flex-1 flex flex-col p-2 md:p-4 gap-2 md:gap-4 max-h-[calc(100vh-64px)] overflow-hidden">
        <div className="flex items-center justify-between px-2 py-1">
          <Button variant="ghost" size="sm" onClick={() => router.back()} className="text-xs h-8"><ChevronLeft className="h-4 w-4" /> Sair</Button>
          <div className="text-center"><h2 className="text-sm md:text-lg font-bold truncate max-w-[150px]">{room.roomName}</h2></div>
          <Badge variant="outline" className="text-[10px] h-6">#{roomIdShort}</Badge>
        </div>

        <div className="relative flex-1 flex flex-col items-center justify-center p-4">
          <div className="w-full max-w-4xl aspect-[16/9] poker-table rounded-[60px] md:rounded-[200px] flex items-center justify-center relative shadow-2xl">
            <div className="flex flex-col items-center gap-2 z-10">
              <div className="bg-black/80 px-4 py-2 rounded-full border border-yellow-500/50 shadow-lg">
                <p className="text-lg md:text-3xl font-bold text-yellow-500">R$ {pot.toLocaleString()}</p>
              </div>
              <div className="flex gap-1 md:gap-2">
                {communityCards.map((card, idx) => <PokerCard key={idx} card={card} />)}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end px-4 pb-4">
          <div className="md:col-span-8">
             <Card className="glass-card"><CardContent className="p-3 grid grid-cols-3 gap-2">
               <Button variant="destructive" onClick={() => handleAction("fold")} disabled={currentTurn !== "player"}>FOLD</Button>
               <Button variant="outline" onClick={() => handleAction("check")} disabled={currentTurn !== "player"}>MESA</Button>
               <Button className="bg-primary" onClick={() => handleAction("call")} disabled={currentTurn !== "player"}>CALL</Button>
             </CardContent></Card>
          </div>
          <div className="md:col-span-4">
            <Card className="glass-card flex flex-col h-[120px] md:h-[180px] overflow-hidden">
              <ScrollArea className="flex-1 p-2">
                <div className="space-y-1">
                  {messages.map((m, i) => (
                    <div key={i} className="text-[11px]"><span className="font-bold mr-1">{m.user}:</span><span className="text-muted-foreground">{m.text}</span></div>
                  ))}
                </div>
              </ScrollArea>
              <div className="p-2 border-t border-white/5 flex gap-2">
                <Input placeholder="Chat..." className="h-8 text-xs bg-background/40" value={inputMsg} onChange={(e) => setInputMsg(e.target.value)} />
                <Button size="icon" className="h-8 w-8" onClick={sendMessage}><Send className="h-3 w-3" /></Button>
              </div>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}

function PokerCard({ card, large = false }: { card: string, large?: boolean }) {
  if (!card) return null;
  const suit = card[1]; 
  const value = card[0]; 
  const isRed = suit === 'h' || suit === 'd'
  const SuitIcon = suit === 's' ? Spade : suit === 'h' ? Heart : suit === 'd' ? Diamond : Club
  return (
    <div className={cn("bg-white rounded-lg flex flex-col items-center justify-between p-1.5 shadow-xl", large ? "w-16 h-24" : "w-10 h-14", isRed ? "text-red-600" : "text-black")}>
      <span className="font-black text-sm">{value}</span>
      <SuitIcon className="h-4 w-4" fill="currentColor" />
      <span className="font-black text-sm rotate-180">{value}</span>
    </div>
  )
}
