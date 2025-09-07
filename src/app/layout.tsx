import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "next-themes";
import Link from "next/link";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AI Student — Estudo Inteligente",
  description:
    "Suite de estudo local-first com Quiz inteligente, Explicador, Folha de Explicações e Flashcards.",
  icons: {
    icon: "/favicon.ico",
  },
};

function Navbar() {
  return (
    <header className="sticky top-0 z-40 backdrop-blur border-b border-black/10 dark:border-white/10 bg-white/60 dark:bg-[#0a0f1a]/60">
      <nav className="container mx-auto container-max px-4 py-3 flex items-center gap-4" aria-label="Primária">
        <Link href="/" className="flex items-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[color:var(--brand-light)] rounded-md">
          <span className="h-6 w-6 rounded-md bg-[color:var(--brand-light)] inline-block" aria-hidden />
          <span className="text-[color:var(--brand-dark)] font-semibold">AI Student</span>
        </Link>
        <div className="ml-auto flex items-center gap-2">
          <Link href="/quiz" className="btn btn-ghost">Quiz</Link>
          <Link href="/explicador" className="btn btn-ghost">Explicador</Link>
          <Link href="/folha" className="btn btn-ghost">Folha</Link>
          <Link href="/flashcards" className="btn btn-ghost">Flashcards</Link>
          <Link href="/configuracoes" className="btn btn-ghost" aria-label="Abrir definições">Config</Link>
        </div>
      </nav>
    </header>
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt" suppressHydrationWarning>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <a href="#conteudo" className="skip-link">Saltar para o conteúdo</a>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <Navbar />
          <main id="conteudo" className="container mx-auto container-max px-4 py-8">
            {children}
          </main>
        </ThemeProvider>
      </body>
    </html>
  );
}
