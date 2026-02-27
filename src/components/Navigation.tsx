
"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Spade, Gamepad2, Trophy, LayoutDashboard, Coins, LogOut, Settings, MessageCircle, Mail, Menu } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useUser, useFirestore, useDoc, useMemoFirebase, useAuth } from "@/firebase"
import { doc } from "firebase/firestore"
import { signOut } from "firebase/auth"
import { useState } from "react"

export function Navigation() {
  const pathname = usePathname()
  const { user, isUserLoading } = useUser()
  const db = useFirestore()
  const auth = useAuth()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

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
        <div className="flex items-center gap-4 md:gap-8">
          {/* Mobile Menu Trigger */}
          <div className="md:hidden">
            <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="h-9 w-9">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="bg-background border-border p-0 w-72">
                <SheetHeader className="p-6 border-b border-border">
                  <SheetTitle className="text-left font-headline text-primary">VLAD<span className="text-accent">BET</span></SheetTitle>
                </SheetHeader>
                <nav className="flex flex-col p-4">
                  {navItems.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={cn(
                        "flex items-center gap-4 px-4 py-3 rounded-xl text-sm font-medium transition-colors hover:bg-secondary",
                        pathname === item.href ? "bg-primary/10 text-primary" : "text-muted-foreground"
                      )}
                    >
                      <item.icon className="h-5 w-5" />
                      {item.label}
                    </Link>
                  ))}
                </nav>
              </SheetContent>
            </Sheet>
          </div>

          <Link href="/" className="flex items-center space-x-2">
            <span className="text-xl md:text-2xl font-bold tracking-tighter text-primary font-headline italic">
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
                  pathname === item.href ? "text-primary border-b-2 border-primary pb-1 mt-1" : "text-muted-foreground"
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2 md:gap-4">
          {!isUserLoading && !user ? (
            <div className="flex items-center gap-1 md:gap-2">
              <Button variant="ghost" asChild className="text-xs md:text-sm font-medium h-8 md:h-10">
                <Link href="/login">Entrar</Link>
              </Button>
              <Button asChild className="bg-primary hover:bg-primary/90 rounded-full px-4 md:px-6 h-8 md:h-10 text-xs md:text-sm">
                <Link href="/register">Cadastrar</Link>
              </Button>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-1.5 px-2 md:px-3 py-1 md:py-1.5 rounded-full bg-secondary border border-border">
                <Coins className="h-3 w-3 md:h-4 md:w-4 text-accent" />
                <span className="text-[10px] md:text-sm font-bold tabular-nums">
                  R$ {profile?.mainBalance?.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) || "0,00"}
                </span>
              </div>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-8 w-8 md:h-10 md:w-10 rounded-full">
                    <Avatar className="h-8 w-8 md:h-10 md:w-10 border-2 border-primary/20">
                      <AvatarImage src={profile?.profileImageUrl || `https://picsum.photos/seed/${user?.uid}/100/100`} alt="Usuário" />
                      <AvatarFallback>{profile?.username?.substring(0, 2)?.toUpperCase() || "VB"}</AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <div className="flex flex-col space-y-1 p-2">
                    <p className="text-sm font-medium leading-none">{profile?.firstName || profile?.username || "Usuário"}</p>
                    <p className="text-xs leading-none text-muted-foreground truncate">{profile?.email || user?.email}</p>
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
