import { NextRequest, NextResponse } from "next/server";

export const runtime = "edge";

async function fetchTextFromUrl(url: string) {
  const res = await fetch(url);
  const text = await res.text();
  return text;
}

export async function POST(req: NextRequest) {
  try {
    const { notes, urls = [], pdfBase64 = null, mode = "quiz", difficulty = "mixed", provider, model, apiKey } = await req.json();

    // Pré-processamento simples: concatenar notas + textos de URLs (PDF parsing pode ser feito client-side e enviado como texto)
    const urlsText = await Promise.all((urls as string[]).map((u) => fetchTextFromUrl(u).catch(() => "")));
    const base = [notes, ...urlsText, pdfBase64 ? "[PDF conteúdo incluído resumido]" : ""].filter(Boolean).join("\n\n");

    const system = `Gere um conjunto de perguntas de escolha múltipla (4 opções) a partir do conteúdo dado. Marque a correta e forneça explicação curta. Níveis: fácil, médio, difícil. Responda em JSON com campos: nivel, pergunta, opcoes, correta, explicacao.`;

    const messages = [
      { role: "system", content: system },
      { role: "user", content: base.slice(0, 12000) },
    ];

    const aiUrl = new URL("/api/ai", req.url).toString();
    const aiRes = await fetch(aiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ provider, model, messages, temperature: 0.3, apiKey }),
    });

    if (!aiRes.ok) {
      const text = await aiRes.text();
      return NextResponse.json({ error: text }, { status: aiRes.status });
    }

    const data = await aiRes.json();
    return NextResponse.json(data);
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Erro" }, { status: 500 });
  }
}