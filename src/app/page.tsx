
"use client"

import { Navigation } from "@/components/Navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Spade, Gamepad2, Trophy, ArrowRight, TrendingUp, Users, Zap, Star } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { cn } from "@/lib/utils"
import { useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase"
import { doc } from "firebase/firestore"

export default function Home() {
  const { user } = useUser()
  const db = useFirestore()
  
  const userDocRef = useMemoFirebase(() => {
    if (!db || !user) return null
    return doc(db, "users", user.uid)
  }, [db, user])

  const { data: profile } = useDoc(userDocRef)

  const featuredGames = [
    {
      id: "poker",
      title: "Texas Hold'em",
      description: "Mesas exclusivas com crupiês de IA e oponentes reais em todo o mundo.",
      icon: Spade,
      image: "https://picsum.photos/seed/pokerhero/800/600",
      stats: "42 Mesas Ativas",
      href: "/poker",
      color: "text-primary",
      bg: "bg-primary/10"
    },
    {
      id: "slots",
      title: "Slots Neon",
      description: "Jackpots progressivos e multiplicadores que podem mudar sua sorte instantaneamente.",
      icon: Gamepad2,
      image: "https://picsum.photos/seed/slotshero/800/600",
      stats: "Jackpot R$ 1.2M",
      href: "/slots",
      color: "text-accent",
      bg: "bg-accent/10"
    },
    {
      id: "bets",
      title: "Mercado Live",
      description: "Aposte em eventos globais com as melhores odds dinâmicas do mercado.",
      icon: Trophy,
      image: "https://picsum.photos/seed/bettinghero/800/600",
      stats: "89 Eventos",
      href: "/bets",
      color: "text-yellow-500",
      bg: "bg-yellow-500/10"
    }
  ]

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <Navigation />
      
      <main className="container mx-auto px-4 py-6 md:py-16">
        {/* Hero Section Revitalizada */}
        <section className="relative overflow-hidden rounded-[1.5rem] md:rounded-[2.5rem] bg-secondary/30 p-6 md:p-16 mb-8 md:mb-16 border border-white/5 shadow-2xl">
          <div className="relative z-10 max-w-2xl text-center lg:text-left">
            <Badge className="mb-4 md:mb-6 bg-primary/20 text-primary border-primary/30 py-1 px-3 md:px-4 rounded-full animate-pulse text-[10px] md:text-xs">
              <Star className="h-3 w-3 mr-2 fill-primary" /> Vlad Bet VIP Experience
            </Badge>
            <h1 className="text-3xl md:text-5xl lg:text-7xl font-black font-headline mb-4 md:mb-8 leading-[1.1] tracking-tighter italic">
              O LUXO DAS <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-accent to-primary animate-gradient">ALTAS APOSTAS</span>
            </h1>
            <p className="text-sm md:text-xl text-muted-foreground mb-6 md:mb-10 leading-relaxed max-w-xl mx-auto lg:mx-0">
              Entre no cassino mais exclusivo da web. De poker com IA avançada 
              a slots neon e apostas em tempo real. Sua sorte começa aqui.
            </p>
            <div className="flex flex-col sm:flex-row justify-center lg:justify-start gap-3 md:gap-4">
              <Button size="lg" className="bg-primary hover:bg-primary/90 rounded-2xl h-12 md:h-14 px-8 md:px-10 text-base md:text-lg font-black tracking-tight shadow-xl shadow-primary/20">
                COMEÇAR AGORA
              </Button>
              <Button size="lg" variant="outline" className="rounded-2xl h-12 md:h-14 px-8 md:px-10 border-white/10 hover:bg-white/5 text-base md:text-lg font-bold">
                VER MERCADOS
              </Button>
            </div>
          </div>
          
          <div className="absolute top-0 right-0 w-3/5 h-full hidden lg:block select-none pointer-events-none">
            <div className="absolute inset-0 bg-gradient-to-l from-background via-transparent to-transparent z-10" />
            <Image 
              src="https://picsum.photos/seed/casino/1200/800" 
              alt="Casino Ambiance"
              fill
              className="object-cover opacity-30 scale-110 blur-[1px]"
            />
          </div>
        </section>

        {/* Stats Grid Consistente */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-8 mb-12 md:mb-20">
          {[
            { icon: TrendingUp, label: "Volume de Prêmios", val: "+R$ 4.2M", color: "text-primary" },
            { icon: Users, label: "Usuários Ativos", val: "12,402", color: "text-accent" },
            { icon: Zap, label: "Saques Rápidos", val: "Instantâneo", color: "text-yellow-500" }
          ].map((stat, i) => (
            <Card key={i} className="glass-card group hover:border-primary/30 transition-all duration-300">
              <CardContent className="pt-6 pb-6 md:pt-8 md:pb-8 flex items-center gap-4 md:gap-6">
                <div className={cn("p-3 md:p-4 rounded-xl md:rounded-2xl bg-white/5 transition-colors group-hover:bg-primary/10", stat.color)}>
                  <stat.icon className="h-6 w-6 md:h-8 md:w-8" />
                </div>
                <div>
                  <p className="text-[10px] text-muted-foreground font-black uppercase tracking-[0.2em]">{stat.label}</p>
                  <p className="text-xl md:text-3xl font-black tabular-nums tracking-tighter">{stat.val}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Game Showcase */}
        <section className="mb-12 md:mb-20">
          <div className="flex flex-col md:flex-row items-center justify-between mb-8 md:mb-12 gap-4">
            <div className="text-center md:text-left">
              <h2 className="text-2xl md:text-4xl font-black font-headline tracking-tighter italic">EXPERIÊNCIAS <span className="text-primary">PREMIUM</span></h2>
              <p className="text-xs md:text-sm text-muted-foreground mt-1">Os melhores jogos do mundo ao seu alcance.</p>
            </div>
            <Button variant="link" className="text-primary font-black uppercase tracking-widest text-[10px] md:text-xs group" asChild>
              <Link href="/poker">Explorar tudo <ArrowRight className="ml-2 h-3 w-3 md:h-4 md:w-4 transition-transform group-hover:translate-x-1" /></Link>
            </Button>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {featuredGames.map((game) => (
              <Link key={game.id} href={game.href} className="group h-full">
                <Card className="h-full overflow-hidden glass-card transition-all duration-500 group-hover:-translate-y-2 md:group-hover:-translate-y-4 group-hover:shadow-[0_20px_60px_rgba(0,0,0,0.6)] group-hover:border-primary/40 rounded-2xl md:rounded-3xl border-white/5">
                  <div className="relative h-48 md:h-60 w-full overflow-hidden">
                    <Image 
                      src={game.image} 
                      alt={game.title}
                      fill
                      className="object-cover transition-transform duration-700 group-hover:scale-125 group-hover:rotate-2"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-60" />
                    <div className="absolute top-3 left-3 md:top-4 md:left-4">
                      <Badge className="bg-black/60 backdrop-blur-md text-white border-white/10 text-[8px] md:text-[10px] font-black uppercase tracking-widest">
                        {game.stats}
                      </Badge>
                    </div>
                  </div>
                  <CardHeader className="pt-4 md:pt-6">
                    <div className="flex items-center gap-3 md:gap-4 mb-2 md:mb-3">
                      <div className={cn("p-1.5 md:p-2 rounded-lg md:rounded-xl", game.bg)}>
                        <game.icon className={cn("h-5 w-5 md:h-6 md:w-6", game.color)} />
                      </div>
                      <CardTitle className="text-lg md:text-2xl font-black italic tracking-tighter uppercase">{game.title}</CardTitle>
                    </div>
                    <CardDescription className="text-muted-foreground leading-relaxed text-xs md:text-sm line-clamp-2">
                      {game.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pb-6 md:pb-8">
                    <Button variant="secondary" className="w-full h-10 md:h-12 rounded-xl font-black uppercase tracking-widest text-[10px] md:text-xs group-hover:bg-primary group-hover:text-white transition-all">
                      JOGAR AGORA
                    </Button>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}
