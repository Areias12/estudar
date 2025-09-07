import Image from "next/image";

export default function Home() {
  return (
    <div className="fade-in">
      <section className="grid md:grid-cols-2 gap-8 items-center">
        <div className="space-y-6">
          <h1 className="text-4xl md:text-6xl font-bold leading-tight text-[color:var(--brand-dark)]">
            Estudo Inteligente e Local-First
          </h1>
          <p className="text-lg text-black/70 dark:text-white/70 max-w-prose">
            Uma plataforma pessoal para estudar melhor: Quiz Inteligente, Explicador, Folha de Explicações e Flashcards. Tudo rápido, acessível e lindo.
          </p>
          <div className="flex flex-wrap gap-3">
            <a href="/quiz" className="btn btn-primary">Começar Quiz</a>
            <a href="/explicador" className="btn btn-secondary">Usar Explicador</a>
          </div>
        </div>
        <div className="card">
          <ul className="grid grid-cols-2 gap-4">
            <li className="p-4 rounded-lg bg-[color:var(--brand-light)]/15">
              <div className="text-sm font-medium text-[color:var(--brand-dark)]">Quiz Pessoal</div>
              <div className="text-xs text-black/60 dark:text-white/60">Gera perguntas por notas/URLs/PDF, treina e explica.</div>
            </li>
            <li className="p-4 rounded-lg bg-[color:var(--brand-light)]/15">
              <div className="text-sm font-medium text-[color:var(--brand-dark)]">Explicador</div>
              <div className="text-xs text-black/60 dark:text-white/60">Resumo, detalhado e analogias simples.</div>
            </li>
            <li className="p-4 rounded-lg bg-[color:var(--brand-light)]/15">
              <div className="text-sm font-medium text-[color:var(--brand-dark)]">Folha</div>
              <div className="text-xs text-black/60 dark:text-white/60">Editor rico com exportação PDF/Markdown.</div>
            </li>
            <li className="p-4 rounded-lg bg-[color:var(--brand-light)]/15">
              <div className="text-sm font-medium text-[color:var(--brand-dark)]">Flashcards</div>
              <div className="text-xs text-black/60 dark:text-white/60">Flip simples e revisão espaçada básica.</div>
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
}
