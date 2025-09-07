import { NextRequest, NextResponse } from "next/server";
export const runtime = "edge";

export async function POST(req: NextRequest) {
  try {
    const { prompt, provider, model, apiKey } = await req.json();

    const system = `Quando pedirem uma explicação, devolve 3 secções: (a) Resumo (até 5 linhas), (b) Detalhado (até 15 linhas com exemplos), (c) Analogias (como a uma criança de 10 anos). Usa Markdown com títulos claros.`;
    const messages = [
      { role: "system", content: system },
      { role: "user", content: prompt },
    ];

    const aiUrl = new URL("/api/ai", req.url).toString();
    const aiRes = await fetch(aiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ provider, model, messages, temperature: 0.6, apiKey }),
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