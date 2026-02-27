
"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Spade, Gamepad2, Trophy, User, LayoutDashboard, Coins, LogOut, Settings, MessageCircle, Mail } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useUser, useFirestore, useDoc, useMemoFirebase, useAuth } from "@/firebase"
import { doc } from "firebase/firestore"
import { signOut } from "firebase/auth"

export function Navigation() {
  const pathname = usePathname()
  const { user, isUserLoading } = useUser()
  const db = useFirestore()
  const auth = useAuth()

  const userDocRef = useMemoFirebase(() => {
    if (!db || !user) return null
    return doc(db, "users", user.uid)
  }, [db, user])

  const { data: profile } = useDoc(userDocRef)
  
  const navItems = [
    { href: "/", label: "Início", icon: LayoutDashboard },
    { href: "/poker", label: "Poker", icon: Spade },
    { href: "/slots", label: "Slots", icon: Gamepad2 },
    { href: "/bets", label: "Apostas", icon: Trophy },
    { href: "/chat", label: "Chat Global", icon: MessageCircle },
    { href: "/messages", label: "Privado", icon: Mail },
  ]

  const handleSignOut = () => {
    signOut(auth)
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between px-4 mx-auto">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center space-x-2">
            <span className="text-2xl font-bold tracking-tighter text-primary font-headline">
              VLAD<span className="text-accent">BET</span>
            </span>
          </Link>
          <nav className="hidden md:flex items-center gap-6">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-2 text-sm font-medium transition-colors hover:text-primary",
                  pathname === item.href ? "text-primary" : "text-muted-foreground"
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-4">
          {!isUserLoading && !user ? (
            <div className="flex items-center gap-2">
              <Button variant="ghost" asChild className="text-sm font-medium">
                <Link href="/login">Entrar</Link>
              </Button>
              <Button asChild className="bg-primary hover:bg-primary/90 rounded-full px-6">
                <Link href="/register">Cadastrar</Link>
              </Button>
            </div>
          ) : (
            <>
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-secondary border border-border">
                <Coins className="h-4 w-4 text-accent" />
                <span className="text-sm font-bold tabular-nums">
                  R$ {profile?.mainBalance?.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) || "0,00"}
                </span>
              </div>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                    <Avatar className="h-10 w-10 border-2 border-primary/20">
                      <AvatarImage src={profile?.profileImageUrl || `https://picsum.photos/seed/${user?.uid}/100/100`} alt="Usuário" />
                      <AvatarFallback>{profile?.username?.substring(0, 2).toUpperCase() || "VB"}</AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <div className="flex flex-col space-y-1 p-2">
                    <p className="text-sm font-medium leading-none">{profile?.firstName || profile?.username || "Usuário"}</p>
                    <p className="text-xs leading-none text-muted-foreground">{profile?.email || user?.email}</p>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/dashboard" className="cursor-pointer">
                      <LayoutDashboard className="mr-2 h-4 w-4" />
                      <span>Painel</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/messages" className="cursor-pointer">
                      <Mail className="mr-2 h-4 w-4" />
                      <span>Mensagens Privadas</span>
                    </Link>
                  </DropdownMenuItem>
                  {profile?.accessLevel === 'admin' && (
                    <DropdownMenuItem asChild>
                      <Link href="/admin" className="cursor-pointer">
                        <Settings className="mr-2 h-4 w-4 text-destructive" />
                        <span className="text-destructive">Painel Admin</span>
                      </Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="text-destructive cursor-pointer" onClick={handleSignOut}>
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Sair</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
