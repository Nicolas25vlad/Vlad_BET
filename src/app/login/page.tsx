
"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/firebase"
import { signInWithEmailAndPassword } from "firebase/auth"
import { useToast } from "@/hooks/use-toast"
import { LogIn, Loader2, ArrowLeft } from "lucide-react"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const auth = useAuth()
  const router = useRouter()
  const { toast } = useToast()

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    
    // Chamada direta para tratar o erro de credenciais inválidas
    signInWithEmailAndPassword(auth, email, password)
      .then(() => {
        toast({
          title: "Sucesso",
          description: "Entrando no cassino...",
        })
        router.push("/dashboard")
      })
      .catch((error: any) => {
        console.error("Erro de login:", error.code)
        let errorMessage = "E-mail ou senha incorretos."
        
        if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
          errorMessage = "Credenciais inválidas. Verifique seus dados."
        } else if (error.code === 'auth/too-many-requests') {
          errorMessage = "Muitas tentativas falhas. Tente novamente mais tarde."
        }

        toast({
          title: "Erro ao entrar",
          description: errorMessage,
          variant: "destructive",
        })
        setIsLoading(false)
      })
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="absolute top-8 left-8">
        <Button variant="ghost" asChild className="gap-2">
          <Link href="/"><ArrowLeft className="h-4 w-4" /> Voltar ao Início</Link>
        </Button>
      </div>
      
      <Card className="w-full max-w-md bg-secondary/30 border-border shadow-2xl">
        <CardHeader className="space-y-1 text-center">
          <CardTitle className="text-3xl font-bold font-headline tracking-tighter">
            VLAD<span className="text-primary">BET</span>
          </CardTitle>
          <CardDescription>Entre na sua conta para continuar jogando</CardDescription>
        </CardHeader>
        <form onSubmit={handleLogin}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>
              <Input 
                id="email" 
                type="email" 
                placeholder="exemplo@vladbet.com" 
                required 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-background/50"
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Senha</Label>
                <Link href="#" className="text-xs text-primary hover:underline">Esqueceu a senha?</Link>
              </div>
              <Input 
                id="password" 
                type="password" 
                required 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-background/50"
              />
            </div>
            <div className="bg-primary/10 p-3 rounded-lg border border-primary/20 text-[10px] text-primary/80">
              <strong>Admin Padrão:</strong> admin@vladbet.com / senha123
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-4">
            <Button type="submit" className="w-full h-12 text-lg font-bold bg-primary hover:bg-primary/90" disabled={isLoading}>
              {isLoading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <LogIn className="mr-2 h-5 w-5" />}
              Entrar
            </Button>
            <p className="text-sm text-center text-muted-foreground">
              Não tem uma conta?{" "}
              <Link href="/register" className="text-primary hover:underline font-bold">Cadastre-se</Link>
            </p>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}
