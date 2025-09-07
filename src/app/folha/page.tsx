"use client";
import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import { jsPDF } from "jspdf";
import { useAppStore } from "@/lib/storage";

const MDEditor = dynamic(() => import("@uiw/react-md-editor"), { ssr: false });

function getUnsplashUrl(query: string, w = 1600, h = 900) {
  const q = encodeURIComponent(query.trim() || "education, school, study");
  return `https://source.unsplash.com/${w}x${h}/?${q}`;
}

async function blobToDataURL(b: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = reject;
    r.readAsDataURL(b);
  });
}

export default function FolhaPage() {
  const [title, setTitle] = useState("");
  const [value, setValue] = useState<string | undefined>("# Introdução\n\nEscreve aqui...");
  const [prompt, setPrompt] = useState("Gera um documento em Markdown bem estruturado sobre o tema do título, com Introdução, Conceitos, Exemplos e Resumo. Português (pt-PT).");
  const [loading, setLoading] = useState(false);
  const [imgLoading, setImgLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [images, setImages] = useState<string[]>([]);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const { apiKey, provider, model } = useAppStore();

  function exportMarkdown() {
    const blob = new Blob([`# ${title}\n\n${value ?? ""}`], { type: "text/markdown" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${title || "folha"}.md`;
    a.click();
  }

  function mdToPlain(md: string) {
    return md
      .replace(/```[\s\S]*?```/g, "") // remove code blocks
      .replace(/^#+\s?/gm, "") // remove headings markers
      .replace(/\*\*([^*]+)\*\*/g, "$1")
      .replace(/\*([^*]+)\*/g, "$1")
      .replace(/`([^`]+)`/g, "$1")
      .replace(/!\[[^\]]*\]\([^\)]+\)/g, "") // remove images
      .replace(/\[[^\]]+\]\([^\)]+\)/g, "$1") // links -> text
      .replace(/>\s?/g, "")
      .replace(/^-\s?/gm, "• ")
      .trim();
  }

  async function exportPDF() {
    try {
      setExporting(true);
      const doc = new jsPDF({ unit: "mm", format: "a4" });
      const pageW = doc.internal.pageSize.getWidth();
      const pageH = doc.internal.pageSize.getHeight();
      const margin = 15;

      // Header
      doc.setFont("times", "bold");
      doc.setFontSize(14);
      doc.text("Trabalho Escolar", pageW / 2, margin, { align: "center" });

      // Title
      doc.setFont("times", "bold");
      doc.setFontSize(20);
      doc.text(title || "Sem título", pageW / 2, margin + 12, { align: "center" });

      let cursorY = margin + 20;

      // Cover image (optional)
      if (selectedImage) {
        try {
          const res = await fetch(getUnsplashUrl(selectedImage)); // ensure a concrete resolution redirect
          const imgBlob = await res.blob();
          const dataUrl = await blobToDataURL(imgBlob);
          const contentW = pageW - margin * 2;
          const imgH = (contentW * 9) / 16; // 16:9 ratio
          if (cursorY + imgH > pageH - margin) { doc.addPage(); cursorY = margin; }
          doc.addImage(dataUrl, "JPEG", margin, cursorY, contentW, imgH, undefined, "FAST");
          cursorY += imgH + 6;
        } catch {
          // ignore image errors
        }
      }

      // Body
      doc.setFont("times", "normal");
      doc.setFontSize(12);
      const plain = mdToPlain(`# ${title}\n\n${value ?? ""}`);
      const paragraphs = plain.split(/\n\n+/);
      const contentW = pageW - margin * 2;
      for (const p of paragraphs) {
        const lines = doc.splitTextToSize(p, contentW);
        for (const line of lines) {
          if (cursorY > pageH - margin) {
            doc.addPage();
            // header on next pages (smaller)
            doc.setFontSize(10);
            doc.text(title || "Sem título", pageW / 2, margin - 2, { align: "center" });
            doc.setFontSize(12);
            cursorY = margin;
          }
          doc.text(line, margin, cursorY);
          cursorY += 6;
        }
        cursorY += 3; // paragraph spacing
      }

      // Footer with page numbers
      const total = doc.getNumberOfPages();
      for (let i = 1; i <= total; i++) {
        doc.setPage(i);
        doc.setFontSize(9);
        doc.setTextColor(120);
        doc.text(`Página ${i} / ${total}`, pageW / 2, pageH - 8, { align: "center" });
        doc.setTextColor(0);
      }

      doc.save(`${title || "folha"}.pdf`);
    } finally {
      setExporting(false);
    }
  }

  async function gerarComIA() {
    if (!apiKey) { alert("Configure a chave em Configurações."); return; }
    setLoading(true);
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider,
          model,
          apiKey,
          temperature: 0.4,
          messages: [
            { role: "system", content: "Responde apenas em Markdown válido, sem blocos de código ou prefixos." },
            { role: "user", content: `${prompt}\n\nTítulo: ${title || "(sem título)"}\n\nNotas atuais (opcional):\n${value ?? ""}` },
          ],
        }),
      });
      const data = await res.json();
      if (data.error) throw new Error(typeof data.error === "string" ? data.error : JSON.stringify(data.error));
      const content = data.choices?.[0]?.message?.content || "";
      setValue(content);
    } catch (e: any) {
      alert(e?.message || e);
    } finally {
      setLoading(false);
    }
  }

  async function sugerirFotosComIA() {
    if (!apiKey) { alert("Configure a chave em Configurações."); return; }
    setImgLoading(true);
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider,
          model,
          apiKey,
          temperature: 0.3,
          messages: [
            { role: "system", content: "Devolve apenas um JSON válido com o formato {\"queries\":[string,string,string,string],\"pick\":number}. queries devem ser curtas (1-3 palavras) e apropriadas para procurar imagens ilustrativas no Unsplash. NADA mais além do JSON." },
            { role: "user", content: `Tema: ${title || "(sem título)"}. Esboço/Notas: ${(value || "").slice(0,400)}` },
          ],
        }),
      });
      const data = await res.json();
      if (data.error) throw new Error(typeof data.error === "string" ? data.error : JSON.stringify(data.error));
      let text = data.choices?.[0]?.message?.content || "";
      // Extrair JSON robustamente
      const start = text.indexOf("{");
      const end = text.lastIndexOf("}");
      if (start >= 0 && end > start) text = text.slice(start, end + 1);
      let parsed: { queries?: string[]; pick?: number } = {};
      try { parsed = JSON.parse(text); } catch {}
      const qs = (parsed.queries && parsed.queries.length ? parsed.queries : [title || "tema", "educação", "resumo", "estudo"]).slice(0,4);
      const urls = qs.map(q => getUnsplashUrl(q, 800, 600));
      setImages(urls);
      const choice = Math.max(0, Math.min(urls.length - 1, Number(parsed.pick ?? 0)));
      setSelectedImage(qs[choice]); // guardamos a query como selectedImage
    } catch (e: any) {
      alert(e?.message || e);
    } finally {
      setImgLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="card space-y-3">
        <input className="input text-2xl font-bold" placeholder="Título da Folha" value={title} onChange={(e)=>setTitle(e.target.value)} />
        <MDEditor value={value} onChange={setValue} height={500} previewOptions={{ disallowedElements: ["script", "style"] }} />
        <div className="grid md:grid-cols-2 gap-3">
          <div className="space-y-2">
            <label className="text-sm">Instruções para a IA</label>
            <input className="input" value={prompt} onChange={(e)=>setPrompt(e.target.value)} placeholder="O que a IA deve gerar" />
            <p className="text-xs text-black/60 dark:text-white/60">Provider e modelo definidos nas <a className="underline" href="/configuracoes">Configurações</a>.</p>
          </div>
          <div className="flex items-end gap-2">
            <button className="btn btn-primary" onClick={gerarComIA} disabled={loading}>{loading?"A gerar...":"Gerar com IA"}</button>
            <button className="btn btn-secondary" onClick={exportMarkdown}>Exportar Markdown</button>
            <button className="btn btn-ghost" onClick={exportPDF} disabled={exporting}>{exporting?"A exportar...":"Exportar PDF"}</button>
          </div>
        </div>
      </div>

      <div className="card space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base font-semibold">Imagens de capa</h3>
          <button className="btn btn-secondary" onClick={sugerirFotosComIA} disabled={imgLoading || !title.trim()}>{imgLoading?"A sugerir...":"Sugerir com IA"}</button>
        </div>
        {images.length === 0 && (
          <div className="text-sm text-black/60 dark:text-white/60">Sem imagens ainda. Escreva um título e clique em "Sugerir com IA".</div>
        )}
        {images.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {images.map((src, i) => {
              const isSel = selectedImage && src.includes(encodeURIComponent(selectedImage));
              return (
                <button key={i} className={`relative aspect-[4/3] overflow-hidden rounded-lg border ${isSel?"ring-2 ring-[color:var(--brand-dark)]":"border-black/10 dark:border-white/10"}`} onClick={()=>setSelectedImage(decodeURIComponent(src.split("?")[1] || selectedImage || ""))}>
                  <img src={src} alt="Sugestão" className="w-full h-full object-cover" />
                  {isSel && <span className="absolute top-1 right-1 text-xs bg-white/90 dark:bg-black/50 px-2 py-0.5 rounded">Escolhida</span>}
                </button>
              );
            })}
          </div>
        )}
        <p className="text-xs text-black/60 dark:text-white/60">A IA sugere consultas e escolhe uma. Podes clicar noutra para alterar. As imagens são de Unsplash.</p>
      </div>

      <div className="text-xs text-black/60 dark:text-white/60">Dica: também podes inserir imagens diretamente no Markdown com sintaxe ![alt](url). Suporte a imagens remotas ativo.</div>
    </div>
  );
}