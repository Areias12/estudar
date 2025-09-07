"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useQuizStore } from "@/lib/quizStore";
import { useAppStore } from "@/lib/storage";
import hotkeys from "hotkeys-js";

function uid() {
  try { return crypto.randomUUID(); } catch { return Math.random().toString(36).slice(2); }
}

export default function QuizPage() {
  const { mode, setMode, questions, setQuestions, current, answer, answers, errors, reset } = useQuizStore();
  const { exportJSON, importJSON, apiKey, provider, model } = useAppStore();
  const [notes, setNotes] = useState("");
  const [urls, setUrls] = useState<string>("");
  const [difficulty, setDifficulty] = useState<string>("mixed");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    hotkeys("left,right,1,2,3,4,t,e", (e, hk) => {
      if (["INPUT", "TEXTAREA"].includes((e.target as HTMLElement).tagName)) return;
      if (hk.key === "left") answer(questions[current]?.id, 0);
      if (hk.key === "right") answer(questions[current]?.id, 1);
      if (["1","2","3","4"].includes(hk.key)) answer(questions[current]?.id, Number(hk.key)-1);
      if (hk.key === "t") setMode("treino");
      if (hk.key === "e") setMode("exame");
    });
    return () => hotkeys.unbind("left,right,1,2,3,4,t,e");
  }, [current, questions, setMode, answer]);

  async function generate() {
    if (!apiKey) { alert("Configure a chave em Configurações."); return; }
    setLoading(true);
    try {
      const res = await fetch("/api/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes, urls: urls.split(/\s+/).filter(Boolean), difficulty, provider, model, apiKey }),
      });
      const data = await res.json();
      if (data.error) { alert(typeof data.error === 'string' ? data.error : JSON.stringify(data.error)); return; }
      const text = data.choices?.[0]?.message?.content || "[]";
      let parsed: any;
      try { parsed = JSON.parse(text); } catch {
        // Tentar limpar pequenos erros de JSON comuns
        const fixed = text.replace(/```json|```/g, "").trim();
        parsed = JSON.parse(fixed);
      }
      const qs = (Array.isArray(parsed) ? parsed : [parsed]).map((q: any) => ({
        id: uid(),
        level: q.nivel || q.level || "easy",
        question: q.pergunta || q.question,
        options: q.opcoes || q.options,
        correctIndex: q.correta ?? q.correct ?? 0,
        explanation: q.explicacao || q.explanation || "",
      }));
      setQuestions(qs);
    } catch (e: any) {
      alert(e?.message || e);
    } finally {
      setLoading(false);
    }
  }

  const q = questions[current];
  const selected = q ? answers[q.id]?.selected : undefined;
  const isCorrect = q ? answers[q.id]?.correct : undefined;

  return (
    <div className="space-y-6">
      <div className="card">
        <div className="grid md:grid-cols-4 gap-3">
          <textarea className="textarea md:col-span-2" placeholder="Cole apontamentos aqui..." value={notes} onChange={(e)=>setNotes(e.target.value)} />
          <div className="space-y-3">
            <input className="input" placeholder="URLs (separadas por espaço)" value={urls} onChange={(e)=>setUrls(e.target.value)} />
            <select className="input" value={difficulty} onChange={(e)=>setDifficulty(e.target.value)}>
              <option value="mixed">Misturado</option>
              <option value="easy">Fácil</option>
              <option value="medium">Médio</option>
              <option value="hard">Difícil</option>
            </select>
            <div className="flex gap-2">
              <button className="btn btn-primary" onClick={generate} disabled={loading}>{loading?"A gerar...":"Gerar Quiz"}</button>
              <button className="btn btn-ghost" onClick={()=>reset()}>Reiniciar</button>
            </div>
            <p className="text-xs text-black/60 dark:text-white/60">Provider e modelo definidos nas <a className="underline" href="/configuracoes">Configurações</a>.</p>
          </div>
          <div className="space-y-3">
            {/* Se necessário, futuras opções virão aqui */}
          </div>
        </div>
      </div>

      {q && (
        <div className="card space-y-4">
          <div className="text-sm text-black/60 dark:text-white/60">Modo: <strong>{mode}</strong></div>
          <h2 className="text-xl font-semibold">{q.question}</h2>
          <div className="grid md:grid-cols-2 gap-3">
            {q.options?.map((opt, i)=> (
              <button key={i} className={`btn ${selected===i ? (isCorrect?"btn-secondary":"btn-ghost") : "btn-ghost"}`} onClick={()=>answer(q.id, i)}>
                {String.fromCharCode(65+i)}. {opt}
              </button>
            ))}
          </div>
          {selected!==undefined && (
            <motion.div initial={{opacity:0,y:4}} animate={{opacity:1,y:0}} className="text-sm p-3 rounded-md border border-black/10 dark:border-white/10 bg-white/60 dark:bg-white/[0.06]">
              {isCorrect? "Correto!":"Incorreto."} {q.explanation}
            </motion.div>
          )}
          <div className="text-xs text-black/50 dark:text-white/50">Erros acumulados: {errors.length}</div>
        </div>
      )}
    </div>
  );
}