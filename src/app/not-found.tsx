import Link from "next/link";

export default function NotFound() {
  return (
    <div className="text-center space-y-4 py-20">
      <h1 className="text-3xl font-bold text-[color:var(--brand-dark)]">Página não encontrada</h1>
      <p className="text-black/60 dark:text-white/60">Voltar à página inicial.</p>
      <Link href="/" className="btn btn-primary">Ir para Home</Link>
    </div>
  );
}