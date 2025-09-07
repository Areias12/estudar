import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { openDB, DBSchema } from "idb";

// IndexedDB schema
interface AIStudentDB extends DBSchema {
  notes: { key: string; value: { id: string; title: string; content: string; createdAt: number; updatedAt: number } };
  flashcards: { key: string; value: { id: string; front: string; back: string; deck?: string; stats?: { correct: number; wrong: number; nextReview?: number } } };
  quizHistory: { key: string; value: { id: string; question: string; answer: string; correct: boolean; explanation?: string; createdAt: number; difficulty: "easy" | "medium" | "hard" } };
}

export async function getDB() {
  return openDB<AIStudentDB>("ai-student-db", 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains("notes")) db.createObjectStore("notes");
      if (!db.objectStoreNames.contains("flashcards")) db.createObjectStore("flashcards");
      if (!db.objectStoreNames.contains("quizHistory")) db.createObjectStore("quizHistory");
    },
  });
}

// Zustand store base
 type AppState = {
   theme: "light" | "dark" | "system";
   setTheme: (t: AppState["theme"]) => void;
   exportJSON: () => Promise<string>;
   importJSON: (json: string) => Promise<void>;
   apiKey: string;
   setApiKey: (k: string) => void;
   provider: "openrouter" | "openai";
   model: string;
   setProvider: (p: "openrouter" | "openai") => void;
   setModel: (m: string) => void;
 };
 
 export const useAppStore = create<AppState>()(
   persist(
     (set, get) => ({
       theme: "system",
       setTheme: (t) => set({ theme: t }),
       exportJSON: async () => {
         const db = await getDB();
         const [notes, flashcards, quizHistory] = await Promise.all([
           db.getAll("notes"),
           db.getAll("flashcards"),
           db.getAll("quizHistory"),
         ]);
         return JSON.stringify({ notes, flashcards, quizHistory }, null, 2);
       },
       importJSON: async (json) => {
         const data = JSON.parse(json);
         const db = await getDB();
         const tx = db.transaction(["notes", "flashcards", "quizHistory"], "readwrite");
         const notesStore = tx.objectStore("notes");
         const flashStore = tx.db.transaction("flashcards", "readwrite").objectStore("flashcards");
         const quizStore = tx.db.transaction("quizHistory", "readwrite").objectStore("quizHistory");
         await Promise.all([
           ...(data.notes || []).map((n: any) => notesStore.put(n, n.id)),
           ...(data.flashcards || []).map((f: any) => flashStore.put(f, f.id)),
           ...(data.quizHistory || []).map((q: any) => quizStore.put(q, q.id)),
         ]);
         await tx.done;
       },
       apiKey: "",
       setApiKey: (k: string) => set({ apiKey: k }),
       provider: "openrouter",
       model: "openrouter/sonoma-sky-alpha",
       setProvider: (p) => set({ provider: p }),
       setModel: (m) => set({ model: m }),
     }),
     {
       name: "ai-student-app",
       storage: createJSONStorage(() => localStorage),
       partialize: (s) => ({ theme: s.theme, apiKey: s.apiKey, provider: s.provider, model: s.model }),
     }
   )
 );