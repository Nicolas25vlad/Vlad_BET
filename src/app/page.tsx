import { Navigation } from "@/components/Navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Spade, Gamepad2, Trophy, ArrowRight, TrendingUp, Users, Zap } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { cn } from "@/lib/utils"

export default function Home() {
  const featuredGames = [
    {
      id: "poker",
      title: "Royal Poker Room",
      description: "Join high-stakes Texas Hold'em rooms with real players and AI bots.",
      icon: Spade,
      image: "https://picsum.photos/seed/pokerhero/600/400",
      stats: "42 Tables Active",
      href: "/poker",
      accent: "from-primary/20 to-primary/5"
    },
    {
      id: "slots",
      title: "Neon Fortune Slots",
      description: "Classic 3-reel slots with modern multipliers and mega jackpots.",
      icon: Gamepad2,
      image: "https://picsum.photos/seed/slotshero/600/400",
      stats: "$1.2M Jackpot",
      href: "/slots",
      accent: "from-accent/20 to-accent/5"
    },
    {
      id: "bets",
      title: "Live Event Betting",
      description: "Place custom bets on dynamically updated odds for world events.",
      icon: Trophy,
      image: "https://picsum.photos/seed/bettinghero/600/400",
      stats: "89 Events Open",
      href: "/bets",
      accent: "from-blue-500/20 to-blue-500/5"
    }
  ]

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <main className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <section className="relative overflow-hidden rounded-3xl bg-secondary p-8 mb-12 border border-border shadow-2xl">
          <div className="relative z-10 max-w-2xl">
            <Badge className="mb-4 bg-primary/20 text-primary border-primary/30 hover:bg-primary/30">
              Welcome back, Vlad
            </Badge>
            <h1 className="text-4xl md:text-6xl font-bold font-headline mb-6 leading-tight">
              High Stakes, <br />
              <span className="text-primary">Endless Thrills.</span>
            </h1>
            <p className="text-lg text-muted-foreground mb-8">
              Experience the ultimate betting platform. From real-time poker with AI masters 
              to our signature neon slots and custom event betting.
            </p>
            <div className="flex flex-wrap gap-4">
              <Button size="lg" className="bg-primary hover:bg-primary/90 rounded-full px-8">
                Deposit Now
              </Button>
              <Button size="lg" variant="outline" className="rounded-full px-8">
                View History
              </Button>
            </div>
          </div>
          
          <div className="absolute top-0 right-0 w-1/2 h-full hidden lg:block">
            <div className="absolute inset-0 bg-gradient-to-l from-secondary via-transparent to-transparent z-10" />
            <Image 
              src="https://picsum.photos/seed/hero/800/600" 
              alt="Casino atmosphere"
              fill
              className="object-cover opacity-50"
            />
          </div>
        </section>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <Card className="bg-secondary/50 border-border">
            <CardContent className="pt-6 flex items-center gap-4">
              <div className="p-3 rounded-xl bg-primary/10 text-primary">
                <TrendingUp className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Monthly Profit</p>
                <p className="text-2xl font-bold">+$4,230.40</p>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-secondary/50 border-border">
            <CardContent className="pt-6 flex items-center gap-4">
              <div className="p-3 rounded-xl bg-accent/10 text-accent">
                <Users className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Players Online</p>
                <p className="text-2xl font-bold">12,402</p>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-secondary/50 border-border">
            <CardContent className="pt-6 flex items-center gap-4">
              <div className="p-3 rounded-xl bg-yellow-500/10 text-yellow-500">
                <Zap className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Bonus Multiplier</p>
                <p className="text-2xl font-bold">x1.5 Active</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Featured Games */}
        <section className="mb-12">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold font-headline">Featured Experiences</h2>
            <Button variant="link" className="text-primary p-0">
              Explore All <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {featuredGames.map((game) => (
              <Link key={game.id} href={game.href}>
                <Card className={cn(
                  "group h-full overflow-hidden border-border transition-all hover:scale-[1.02] hover:shadow-2xl hover:border-primary/50",
                  game.id === 'poker' ? 'bg-gradient-to-br from-primary/5 to-transparent' : 
                  game.id === 'slots' ? 'bg-gradient-to-br from-accent/5 to-transparent' : 
                  'bg-gradient-to-br from-blue-500/5 to-transparent'
                )}>
                  <div className="relative h-48 w-full overflow-hidden">
                    <Image 
                      src={game.image} 
                      alt={game.title}
                      fill
                      className="object-cover transition-transform group-hover:scale-110"
                    />
                    <div className="absolute top-4 left-4">
                      <Badge variant="secondary" className="backdrop-blur-md bg-black/50 text-white border-white/10">
                        {game.stats}
                      </Badge>
                    </div>
                  </div>
                  <CardHeader>
                    <div className="flex items-center gap-3 mb-2">
                      <game.icon className={cn(
                        "h-5 w-5",
                        game.id === 'poker' ? 'text-primary' : 
                        game.id === 'slots' ? 'text-accent' : 
                        'text-blue-500'
                      )} />
                      <CardTitle className="text-xl">{game.title}</CardTitle>
                    </div>
                    <CardDescription className="text-muted-foreground line-clamp-2">
                      {game.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button variant="secondary" className="w-full group-hover:bg-primary group-hover:text-white transition-colors">
                      Play Now
                    </Button>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </section>

        {/* Activity Log Preview */}
        <section>
          <Card className="bg-secondary/30 border-border">
            <CardHeader>
              <CardTitle className="text-xl flex items-center gap-2">
                <Trophy className="h-5 w-5 text-primary" />
                Recent Wins
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-background/50 border border-border/50">
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center font-bold text-primary">
                        {String.fromCharCode(65 + i)}
                      </div>
                      <div>
                        <p className="font-medium">User_{i * 123}</p>
                        <p className="text-xs text-muted-foreground">Neon Fortune Slots</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-green-500">+$1,240.00</p>
                      <p className="text-[10px] text-muted-foreground">2 mins ago</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </section>
      </main>
    </div>
  )
}
