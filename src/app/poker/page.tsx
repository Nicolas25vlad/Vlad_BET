"use client"

import { Navigation } from "@/components/Navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Spade, Users, Clock, ShieldCheck, Zap } from "lucide-react"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"

export default function PokerLobby() {
  const rooms = [
    {
      id: "room-1",
      name: "The High Table",
      stakes: "$10/$20",
      players: "4/8",
      type: "Texas Hold'em",
      bots: true,
      difficulty: "Hard",
    },
    {
      id: "room-2",
      name: "Sunset Strip",
      stakes: "$1/$2",
      players: "2/8",
      type: "Texas Hold'em",
      bots: true,
      difficulty: "Casual",
    },
    {
      id: "room-3",
      name: "VIP Lounge",
      stakes: "$50/$100",
      players: "7/8",
      type: "Texas Hold'em",
      bots: false,
      difficulty: "Pro",
    },
    {
      id: "room-4",
      name: "Neon Nights",
      stakes: "$5/$10",
      players: "3/8",
      type: "Texas Hold'em",
      bots: true,
      difficulty: "Medium",
    }
  ]

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <main className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold font-headline flex items-center gap-3">
              <Spade className="text-primary h-8 w-8" />
              Poker Room Lobby
            </h1>
            <p className="text-muted-foreground mt-1">Select a table and start your legacy.</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" className="border-primary/30 text-primary">Create Table</Button>
            <Button className="bg-primary hover:bg-primary/90">Quick Play</Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {rooms.map((room) => (
            <Card key={room.id} className="bg-secondary/30 border-border hover:border-primary/50 transition-colors group">
              <CardHeader>
                <div className="flex justify-between items-start mb-2">
                  <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20">
                    {room.stakes}
                  </Badge>
                  {room.bots && (
                    <Badge className="bg-accent/10 text-accent border-accent/20">
                      AI Enabled
                    </Badge>
                  )}
                </div>
                <CardTitle className="text-xl group-hover:text-primary transition-colors">{room.name}</CardTitle>
                <CardDescription>{room.type}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Users className="h-4 w-4" />
                    Players
                  </div>
                  <span className="font-medium">{room.players}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Zap className="h-4 w-4" />
                    Difficulty
                  </div>
                  <span className="font-medium">{room.difficulty}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <ShieldCheck className="h-4 w-4" />
                    Integrity
                  </div>
                  <span className="text-green-500 font-medium">Verified</span>
                </div>
              </CardContent>
              <CardFooter>
                <Button asChild className="w-full bg-secondary hover:bg-primary transition-colors group-hover:bg-primary">
                  <Link href={`/poker/${room.id}`}>Join Table</Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>

        {/* Info Section */}
        <section className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="flex flex-col items-center text-center p-6 bg-secondary/20 rounded-2xl border border-border">
            <div className="h-12 w-12 rounded-full bg-primary/20 flex items-center justify-center text-primary mb-4">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h3 className="font-bold mb-2">Fair Play Guaranteed</h3>
            <p className="text-sm text-muted-foreground">All hands are dealt using a cryptographically secure RNG for absolute transparency.</p>
          </div>
          <div className="flex flex-col items-center text-center p-6 bg-secondary/20 rounded-2xl border border-border">
            <div className="h-12 w-12 rounded-full bg-accent/20 flex items-center justify-center text-accent mb-4">
              <Users className="h-6 w-6" />
            </div>
            <h3 className="font-bold mb-2">Smart AI Bots</h3>
            <p className="text-sm text-muted-foreground">Our AI bots learn your playing style in real-time to provide a challenging experience.</p>
          </div>
          <div className="flex flex-col items-center text-center p-6 bg-secondary/20 rounded-2xl border border-border">
            <div className="h-12 w-12 rounded-full bg-yellow-500/20 flex items-center justify-center text-yellow-500 mb-4">
              <Clock className="h-6 w-6" />
            </div>
            <h3 className="font-bold mb-2">24/7 Support</h3>
            <p className="text-sm text-muted-foreground">Need help? Our VIP support team is available around the clock to assist you.</p>
          </div>
        </section>
      </main>
    </div>
  )
}
