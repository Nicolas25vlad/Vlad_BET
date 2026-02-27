import type {Metadata} from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster"
import { FirebaseClientProvider } from '@/firebase/client-provider';
import { SyncUser } from '@/components/SyncUser';

export const metadata: Metadata = {
  title: 'Vlad Bet - Jogos de Altas Apostas',
  description: 'O principal destino para poker estilo Vegas, slots e apostas em eventos personalizados.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased bg-background text-foreground">
        <FirebaseClientProvider>
          <SyncUser />
          {children}
          <Toaster />
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
