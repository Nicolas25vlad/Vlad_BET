
"use client"

import { useState, useEffect, useRef } from "react"
import { Navigation } from "@/components/Navigation"
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Mail, Send, Loader2, User, Search } from "lucide-react"
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase"
import { collection, query, where, orderBy, limit, addDoc, or } from "firebase/firestore"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import { cn } from "@/lib/utils"

export default function DirectMessages() {
  const { user } = useUser()
  const db = useFirestore()
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null)
  const [msgInput, setMsgInput] = useState("")
  const [userSearch, setUserSearch] = useState("")
  const scrollRef = useRef<HTMLDivElement>(null)

  // Fetch all users for the list - only if logged in
  const usersQuery = useMemoFirebase(() => (db && user) ? collection(db, "users") : null, [db, user])
  const { data: allUsers } = useCollection(usersQuery)

  const filteredUsers = allUsers?.filter(u => 
    u.id !== user?.uid && 
    (u.username?.toLowerCase().includes(userSearch.toLowerCase()) || 
     u.firstName?.toLowerCase().includes(userSearch.toLowerCase()))
  )

  const selectedUser = allUsers?.find(u => u.id === selectedUserId)

  const messagesQuery = useMemoFirebase(() => {
    if (!db || !user || !selectedUserId) return null
    return query(
      collection(db, "directMessages"),
      or(
        where("senderId", "==", user.uid),
        where("receiverId", "==", user.uid)
      ),
      orderBy("timestamp", "asc")
    )
  }, [db, user, selectedUserId])

  const { data: messages, isLoading } = useCollection(messagesQuery)

  // Filter messages for current conversation only
  const conversationMessages = messages?.filter(m => 
    (m.senderId === user?.uid && m.receiverId === selectedUserId) ||
    (m.senderId === selectedUserId && m.receiverId === user?.uid)
  )

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" })
    }
  }, [conversationMessages])

  const handleSendMessage = () => {
    if (!user || !db || !msgInput.trim() || !selectedUserId) return

    const messageData = {
      senderId: user.uid,
      receiverId: selectedUserId,
      text: msgInput,
      timestamp: new Date().toISOString()
    }

    addDoc(collection(db, "directMessages"), messageData)
    setMsgInput("")
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navigation />
      
      <main className="container mx-auto px-4 py-8 flex-1 flex flex-col md:flex-row gap-6 max-h-[calc(100vh-100px)] overflow-hidden">
        {/* User List Sidebar */}
        <Card className="w-full md:w-80 flex flex-col bg-secondary/20 border-border rounded-3xl overflow-hidden">
          <CardHeader className="p-4 border-b border-white/5">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Buscar usuários..." 
                className="pl-9 h-10 bg-background/50 border-none rounded-xl"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
              />
            </div>
          </CardHeader>
          <ScrollArea className="flex-1">
            <div className="p-2 space-y-1">
              {!user ? (
                <p className="p-4 text-center text-xs text-muted-foreground italic">Faça login para ver contatos.</p>
              ) : (
                filteredUsers?.map((u) => (
                  <button
                    key={u.id}
                    onClick={() => setSelectedUserId(u.id)}
                    className={cn(
                      "w-full flex items-center gap-3 p-3 rounded-2xl transition-all hover:bg-white/5 text-left",
                      selectedUserId === u.id && "bg-primary/10 border border-primary/20"
                    )}
                  >
                    <Avatar className="h-10 w-10 border border-white/10">
                      <AvatarImage src={u.profileImageUrl} />
                      <AvatarFallback><User className="h-4 w-4" /></AvatarFallback>
                    </Avatar>
                    <div className="flex-1 overflow-hidden">
                      <p className="text-sm font-bold truncate">{u.firstName || u.username}</p>
                      <p className="text-[10px] text-muted-foreground truncate">{u.isBanned ? "Banido" : "Ativo"}</p>
                    </div>
                  </button>
                ))
              )}
            </div>
          </ScrollArea>
        </Card>

        {/* Chat Area */}
        <Card className="flex-1 flex flex-col bg-secondary/20 border-border rounded-3xl overflow-hidden">
          {!user ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-10 opacity-60">
              <Mail className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-xl font-bold mb-2 uppercase tracking-tighter">Área de Mensagens</h3>
              <p className="text-muted-foreground max-w-xs text-sm">
                Entre na sua conta para conversar com outros apostadores de forma privada.
              </p>
            </div>
          ) : selectedUserId ? (
            <>
              <CardHeader className="p-4 border-b border-white/5 bg-black/20 flex flex-row items-center gap-3">
                <Avatar className="h-8 w-8 border border-primary/20">
                  <AvatarImage src={selectedUser?.profileImageUrl} />
                  <AvatarFallback><User className="h-3 w-3" /></AvatarFallback>
                </Avatar>
                <div>
                  <CardTitle className="text-sm font-black uppercase tracking-tighter">
                    {selectedUser?.firstName || selectedUser?.username}
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent className="flex-1 p-0 overflow-hidden">
                <ScrollArea className="h-[calc(100vh-320px)] p-6">
                  {isLoading ? (
                    <div className="flex justify-center items-center h-full">
                      <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    </div>
                  ) : conversationMessages?.length === 0 ? (
                    <div className="text-center py-20 text-muted-foreground italic text-sm">
                      Inicie uma conversa privada.
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {conversationMessages?.map((msg) => (
                        <div 
                          key={msg.id} 
                          className={cn(
                            "flex",
                            msg.senderId === user?.uid ? "justify-end" : "justify-start"
                          )}
                        >
                          <div className={cn(
                            "px-4 py-2 rounded-2xl text-sm max-w-[80%]",
                            msg.senderId === user?.uid 
                              ? "bg-primary text-white rounded-tr-none" 
                              : "bg-background/80 border border-white/5 rounded-tl-none"
                          )}>
                            {msg.text}
                            <div className="text-[8px] opacity-50 text-right mt-1">
                              {msg.timestamp ? format(new Date(msg.timestamp), "HH:mm") : ""}
                            </div>
                          </div>
                        </div>
                      ))}
                      <div ref={scrollRef} />
                    </div>
                  )}
                </ScrollArea>
              </CardContent>
              <CardFooter className="p-4 bg-black/20">
                <div className="flex w-full gap-3">
                  <Input 
                    placeholder="Digite sua mensagem privada..." 
                    className="flex-1 bg-background/50 border-white/5 rounded-full h-10 px-4" 
                    value={msgInput}
                    onChange={(e) => setMsgInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                  />
                  <Button 
                    size="icon"
                    className="h-10 w-10 rounded-full bg-primary" 
                    onClick={handleSendMessage}
                    disabled={!msgInput.trim()}
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </CardFooter>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-10">
              <div className="p-6 bg-primary/10 rounded-full mb-4">
                <Mail className="h-12 w-12 text-primary" />
              </div>
              <h3 className="text-xl font-bold mb-2">Suas Mensagens</h3>
              <p className="text-muted-foreground max-w-xs text-sm">
                Selecione um usuário na lista à esquerda para iniciar um chat privado e seguro.
              </p>
            </div>
          )}
        </Card>
      </main>
    </div>
  )
}
