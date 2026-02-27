
"use client"

import { useState, useEffect, useRef } from "react"
import { Navigation } from "@/components/Navigation"
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { MessageCircle, Send, Loader2, User, Zap } from "lucide-react"
import { useUser, useFirestore, useCollection, useMemoFirebase, useDoc } from "@/firebase"
import { collection, query, orderBy, limit, addDoc, doc } from "firebase/firestore"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import { cn } from "@/lib/utils"

export default function GlobalChat() {
  const { user } = useUser()
  const db = useFirestore()
  const [msgInput, setMsgInput] = useState("")
  const scrollRef = useRef<HTMLDivElement>(null)

  // Fetch user profile for name and photo in chat
  const userDocRef = useMemoFirebase(() => (user && db) ? doc(db, "users", user.uid) : null, [db, user])
  const { data: profile } = useDoc(userDocRef)

  const chatQuery = useMemoFirebase(() => {
    if (!db || !user) return null
    return query(
      collection(db, "globalChat"),
      orderBy("timestamp", "asc"),
      limit(100)
    )
  }, [db, user])

  const { data: messages, isLoading } = useCollection(chatQuery)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" })
    }
  }, [messages])

  const handleSendMessage = () => {
    if (!user || !db || !msgInput.trim() || !profile) return

    const messageData = {
      userId: user.uid,
      userName: profile.firstName || profile.username || "Jogador",
      userImageUrl: profile.profileImageUrl || "",
      text: msgInput,
      isSystem: false,
      timestamp: new Date().toISOString()
    }

    addDoc(collection(db, "globalChat"), messageData)
    setMsgInput("")
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navigation />
      
      <main className="container mx-auto px-4 py-8 flex-1 flex flex-col max-w-4xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-primary/10 rounded-2xl">
            <MessageCircle className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold font-headline">Chat Global Vlad Bet</h1>
            <p className="text-sm text-muted-foreground">Converse e veja premiações em tempo real.</p>
          </div>
        </div>

        <Card className="flex-1 flex flex-col bg-secondary/20 border-border overflow-hidden rounded-3xl shadow-2xl">
          <CardContent className="flex-1 p-0 overflow-hidden">
            <ScrollArea className="h-[calc(100vh-350px)] p-6">
              {!user ? (
                <div className="flex flex-col items-center justify-center h-full text-center space-y-4 opacity-60">
                  <div className="p-4 bg-secondary rounded-full">
                    <MessageCircle className="h-10 w-10 text-muted-foreground" />
                  </div>
                  <div className="max-w-xs">
                    <p className="text-sm font-bold uppercase tracking-widest mb-1">Área Restrita</p>
                    <p className="text-xs text-muted-foreground">O chat é exclusivo para membros da Vlad Bet. Faça login para ver o histórico e participar.</p>
                  </div>
                </div>
              ) : isLoading ? (
                <div className="flex justify-center items-center h-full">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : (
                <div className="space-y-6">
                  {messages?.map((msg) => (
                    <div 
                      key={msg.id} 
                      className={cn(
                        "flex gap-3",
                        msg.userId === user?.uid ? "flex-row-reverse" : "flex-row",
                        msg.isSystem && "justify-center"
                      )}
                    >
                      {!msg.isSystem && (
                        <Avatar className="h-10 w-10 border border-primary/20 shrink-0">
                          <AvatarImage src={msg.userImageUrl} />
                          <AvatarFallback><User className="h-4 w-4" /></AvatarFallback>
                        </Avatar>
                      )}
                      
                      {msg.isSystem ? (
                        <div className="bg-yellow-500/10 border border-yellow-500/20 px-6 py-3 rounded-full flex items-center gap-2 animate-pulse">
                          <Zap className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                          <span className="text-xs font-bold text-yellow-500 italic tracking-tight">{msg.text}</span>
                        </div>
                      ) : (
                        <div className={cn(
                          "flex flex-col max-w-[70%]",
                          msg.userId === user?.uid ? "items-end" : "items-start"
                        )}>
                          <div className="flex items-center gap-2 mb-1 px-1">
                            <span className="text-[10px] font-black uppercase tracking-widest text-primary">
                              {msg.userName}
                            </span>
                            <span className="text-[8px] text-muted-foreground italic">
                              {msg.timestamp ? format(new Date(msg.timestamp), "HH:mm", { locale: ptBR }) : ""}
                            </span>
                          </div>
                          <div className={cn(
                            "px-4 py-3 rounded-2xl text-sm leading-relaxed",
                            msg.userId === user?.uid 
                              ? "bg-primary text-white rounded-tr-none" 
                              : "bg-background/80 border border-white/5 rounded-tl-none"
                          )}>
                            {msg.text}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                  <div ref={scrollRef} />
                </div>
              )}
            </ScrollArea>
          </CardContent>
          <CardFooter className="p-4 border-t border-white/5 bg-black/20">
            <div className="flex w-full gap-3">
              <Input 
                placeholder={user ? "Digite sua mensagem..." : "Faça login para participar"} 
                className="flex-1 bg-background/50 border-white/5 rounded-full h-12 px-6" 
                value={msgInput}
                onChange={(e) => setMsgInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                disabled={!user}
              />
              <Button 
                className="h-12 w-12 rounded-full bg-primary hover:bg-primary/90" 
                size="icon"
                onClick={handleSendMessage}
                disabled={!user || !msgInput.trim()}
              >
                <Send className="h-5 w-5" />
              </Button>
            </div>
          </CardFooter>
        </Card>
      </main>
    </div>
  )
}
