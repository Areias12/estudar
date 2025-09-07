"use client";
import { useMemo, useState } from "react";
import { useAppStore } from "@/lib/storage";
import dynamic from "next/dynamic";
import { BookOpenText, Blocks, Sparkles } from "lucide-react";

const MDPreview = dynamic(() => import("@uiw/react-markdown-preview"), { ssr: false });

type Section = { title: string; body: string };

function splitSections(md: string): Section[] {
  if (!md) return [];
  const regex = /(?:^|\n)#{1,3}\s*(Resumo|Detalhado|Analogias)[^\n]*\n([\s\S]*?)(?=(?:\n#{1,3}\s*\w)|$)/gi;
  const sections: Section[] = [];
  let m: RegExpExecArray | null;
  while ((m = regex.exec(md)) !== null) {
    sections.push({ title: m[1], body: m[2].trim() });
  }
  if (sections.length === 0) {
    // Fallback: tentar dividir por cabeçalhos genéricos
    const generic = md.split(/\n(?=#+\s)/g);
    if (generic.length > 1) {
      return generic.map((block, i) => {
        const m = /^#+\s*(.+)\n?([\s\S]*)$/m.exec(block);
        return { title: m?.[1] || `Secção ${i + 1}` , body: (m?.[2] || block).trim() };
      });
    }
    return [{ title: "Explicação", body: md }];
  }
  return sections;
}

export default function ExplicadorPage() {
  const [q, setQ] = useState("");
  const [ans, setAns] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const { apiKey, provider, model } = useAppStore();

  async function ask() {
    if (!apiKey) { alert("Configure a chave em Configurações."); return; }
    setLoading(true);
    try {
      const res = await fetch("/api/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: q, provider, model, apiKey }),
      });
      const data = await res.json();
      if (data.error) { setAns(`Erro: ${typeof data.error === 'string' ? data.error : JSON.stringify(data.error)}`); return; }
      const text = data.choices?.[0]?.message?.content || "";
      setAns(text);
    } catch (e: any) {
      setAns(`Erro: ${e?.message || e}`);
    } finally {
      setLoading(false);
    }
  }

  const sections = useMemo(() => splitSections(ans), [ans]);

  return (
    <div className="space-y-6">
      <div className="card space-y-3">
        <div className="grid md:grid-cols-3 gap-3 items-end">
          <div className="md:col-span-2">
            <label className="text-sm">Tema / Pergunta</label>
            <input className="input" placeholder="Ex.: O que é a fotossíntese?" value={q} onChange={(e)=>setQ(e.target.value)} />
            <p className="text-xs text-black/60 dark:text-white/60 mt-1">Provider e modelo definidos nas <a href="/configuracoes" className="underline">Configurações</a>.</p>
          </div>
          <button className="btn btn-primary" onClick={ask} disabled={loading || !q.trim()}>{loading?"A pensar...":"Explicar"}</button>
        </div>
      </div>

      {ans && !ans.startsWith("Erro:") && (
        <div className="grid md:grid-cols-3 gap-6">
          {sections.map((s, i) => (
            <div key={i} className="card space-y-2">
              <div className="flex items-center gap-2 text-[color:var(--brand-dark)]">
                {s.title.toLowerCase().includes("resumo") && <BookOpenText size={18} />}
                {s.title.toLowerCase().includes("detal") && <Blocks size={18} />}
                {s.title.toLowerCase().includes("analog") && <Sparkles size={18} />}
                <h3 className="text-base font-semibold">{s.title}</h3>
              </div>
              <div data-color-mode="auto" className="prose max-w-none">
                <MDPreview source={s.body} />
              </div>
            </div>
          ))}
        </div>
      )}

      {ans && ans.startsWith("Erro:") && (
        <div className="card text-red-600 dark:text-red-400">{ans}</div>
      )}

      {!ans && (
        <div className="card text-sm text-black/60 dark:text-white/60">Sem resposta ainda. Escreva um tema e clique em Explicar.</div>
      )}
    </div>
  );
}