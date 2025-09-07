"use client";
import { useState } from "react";
import { useAppStore } from "@/lib/storage";

export default function ConfiguracoesPage() {
  const { apiKey, setApiKey, provider, setProvider, model, setModel } = useAppStore();
  const [testPrompt, setTestPrompt] = useState("Diz olá em pt-PT");
  const [result, setResult] = useState<string>("");
  const [loading, setLoading] = useState(false);

  async function testar() {
    setLoading(true);
    setResult("");
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider,
          model,
          apiKey,
          temperature: 0.2,
          messages: [
            { role: "system", content: "Responde de forma curta." },
            { role: "user", content: testPrompt },
          ],
        }),
      });
      const data = await res.json();
      if (data.error) {
        setResult(`Erro: ${typeof data.error === "string" ? data.error : JSON.stringify(data.error)}`);
      } else {
        setResult(data.choices?.[0]?.message?.content || JSON.stringify(data));
      }
    } catch (e: any) {
      setResult(`Erro: ${e?.message || e}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="card space-y-3">
        <h1 className="text-xl font-semibold">Configurações de IA</h1>
        <div className="grid md:grid-cols-2 gap-3">
          <div className="space-y-2">
            <label className="text-sm">Chave de API</label>
            <input className="input" type="password" placeholder="Cole aqui a sua chave (OpenRouter ou OpenAI)" value={apiKey} onChange={(e)=>setApiKey(e.target.value)} />
            <p className="text-xs text-black/60 dark:text-white/60">Guardada localmente (localStorage). Não é enviada a terceiros exceto ao chamar o provider escolhido.</p>
          </div>
          <div className="space-y-2">
            <label className="text-sm">Provider e Modelo</label>
            <div className="grid grid-cols-2 gap-2">
              <select className="input" value={provider} onChange={(e)=>setProvider(e.target.value as any)}>
                <option value="openrouter">OpenRouter</option>
                <option value="openai">OpenAI</option>
              </select>
              <input className="input" value={model} onChange={(e)=>setModel(e.target.value)} placeholder="Modelo (ex: openrouter/sonoma-sky-alpha)" />
            </div>
          </div>
        </div>
      </div>

      <div className="card space-y-3">
        <h2 className="text-lg font-medium">Testar Chave</h2>
        <input className="input" value={testPrompt} onChange={(e)=>setTestPrompt(e.target.value)} />
        <button className="btn btn-primary" onClick={testar} disabled={loading || !apiKey}>{loading?"A testar...":"Enviar teste"}</button>
        <div className="text-sm whitespace-pre-wrap p-3 rounded-md border border-black/10 dark:border-white/10 bg-white/60 dark:bg-white/[0.06] min-h-[80px]">
          {result || "Sem resultados ainda."}
        </div>
      </div>

      <div className="text-xs text-black/60 dark:text-white/60">
        Dica: no OpenRouter, use o formato de modelo "provedor/modelo". Ex.: openrouter/sonoma-sky-alpha.
      </div>
    </div>
  );
}