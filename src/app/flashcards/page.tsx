"use client";
import { useState } from "react";
import { useFlashStore } from "@/lib/flashStore";

function uid(){ try { return crypto.randomUUID(); } catch { return Math.random().toString(36).slice(2); } }

export default function FlashcardsPage() {
  const { cards, add, mark } = useFlashStore();
  const [front, setFront] = useState("");
  const [back, setBack] = useState("");

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <div className="card space-y-3">
        <input className="input" placeholder="Pergunta" value={front} onChange={(e)=>setFront(e.target.value)} />
        <textarea className="textarea" placeholder="Resposta" value={back} onChange={(e)=>setBack(e.target.value)} />
        <button className="btn btn-primary" onClick={()=>{ if(front && back){ add({ id: uid(), front, back }); setFront(""); setBack(""); } }}>Adicionar</button>
      </div>
      <div className="space-y-3">
        {cards.length === 0 && <div className="card">Sem cartões ainda.</div>}
        {cards.map((c)=> (
          <div key={c.id} className="card">
            <details>
              <summary className="cursor-pointer select-none">{c.front}</summary>
              <div className="mt-2 text-sm text-black/70 dark:text-white/70">{c.back}</div>
            </details>
            <div className="mt-3 flex gap-2">
              <button className="btn btn-secondary" onClick={()=>mark(c.id, true)}>Acertei</button>
              <button className="btn btn-ghost" onClick={()=>mark(c.id, false)}>Errei</button>
            </div>
            <div className="text-xs text-black/50 dark:text-white/50 mt-2">Corretas: {c.correct} · Erradas: {c.wrong}</div>
          </div>
        ))}
      </div>
    </div>
  );
}