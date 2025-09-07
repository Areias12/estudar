import { NextRequest, NextResponse } from "next/server";

export const runtime = "edge";

export async function POST(req: NextRequest) {
  try {
    const { provider = "openrouter", model, messages, temperature = 0.7, apiKey: apiKeyFromBody } = await req.json();

    const resolvedModel = model || (provider === "openrouter" ? "openrouter/sonoma-sky-alpha" : "gpt-4o-mini");

    const apiKey = apiKeyFromBody || (provider === "openrouter" ? process.env.OPENROUTER_API_KEY : process.env.OPENAI_API_KEY);
    if (!apiKey) {
      return NextResponse.json({ error: "API key não configurada" }, { status: 400 });
    }

    const url = provider === "openrouter"
      ? "https://openrouter.ai/api/v1/chat/completions"
      : "https://api.openai.com/v1/chat/completions";

    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
        ...(provider === "openrouter" ? { "HTTP-Referer": "http://localhost", "X-Title": "AI Student" } : {}),
      },
      body: JSON.stringify({ model: resolvedModel, messages, temperature, stream: false }),
    });

    if (!res.ok) {
      const text = await res.text();
      return NextResponse.json({ error: text }, { status: res.status });
    }

    const data = await res.json();
    return NextResponse.json(data);
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Erro" }, { status: 500 });
  }
}