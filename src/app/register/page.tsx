
"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/firebase"
import { useToast } from "@/hooks/use-toast"
import { UserPlus, Loader2, ArrowLeft } from "lucide-react"
import { createUserWithEmailAndPassword } from "firebase/auth"

export default function RegisterPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [username, setUsername] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const auth = useAuth()
  const router = useRouter()
  const { toast } = useToast()

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()

    if (password.length < 6) {
      toast({
        title: "Senha muito curta",
        description: "A senha deve ter pelo menos 6 caracteres.",
        variant: "destructive",
      })
      return
    }

    setIsLoading(true)
    
    try {
      await createUserWithEmailAndPassword(auth, email, password)
      toast({
        title: "Sucesso!",
        description: "Sua conta de apostador foi criada.",
      })
      router.push("/dashboard")
    } catch (error: any) {
      let message = "Tente um e-mail diferente ou uma senha mais forte."
      
      if (error.code === 'auth/email-already-in-use') {
        message = "Este e-mail já está em uso por outro usuário."
      } else if (error.code === 'auth/invalid-email') {
        message = "O formato do e-mail é inválido."
      }

      toast({
        title: "Erro no cadastro",
        description: message,
        variant: "destructive",
      })
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="absolute top-8 left-8">
        <Button variant="ghost" asChild className="gap-2">
          <Link href="/"><ArrowLeft className="h-4 w-4" /> Voltar</Link>
        </Button>
      </div>
      
      <Card className="w-full max-w-md bg-secondary/30 border-border shadow-2xl">
        <CardHeader className="space-y-1 text-center">
          <CardTitle className="text-3xl font-bold font-headline tracking-tighter">
            CRIAR <span className="text-primary">CONTA</span>
          </CardTitle>
          <CardDescription>Junte-se a milhares de jogadores agora mesmo</CardDescription>
        </CardHeader>
        <form onSubmit={handleRegister}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username">Nome de Usuário</Label>
              <Input 
                id="username" 
                placeholder="vlad_pro_2024" 
                required 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="bg-background/50"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>
              <Input 
                id="email" 
                type="email" 
                placeholder="seu@email.com" 
                required 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-background/50"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Senha</Label>
              <Input 
                id="password" 
                type="password" 
                required 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-background/50"
              />
              <p className="text-[10px] text-muted-foreground">Mínimo de 6 caracteres.</p>
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-4">
            <Button type="submit" className="w-full h-12 text-lg font-bold bg-primary hover:bg-primary/90" disabled={isLoading}>
              {isLoading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <UserPlus className="mr-2 h-5 w-5" />}
              Cadastrar Agora
            </Button>
            <p className="text-sm text-center text-muted-foreground">
              Já tem uma conta?{" "}
              <Link href="/login" className="text-primary hover:underline font-bold">Faça Login</Link>
            </p>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}
