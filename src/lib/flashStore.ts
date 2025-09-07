import { create } from "zustand";

type Card = { id: string; front: string; back: string; correct: number; wrong: number; nextReview?: number };

type FlashState = {
  cards: Card[];
  add: (c: Omit<Card, "correct" | "wrong">) => void;
  update: (id: string, data: Partial<Card>) => void;
  remove: (id: string) => void;
  mark: (id: string, ok: boolean) => void; // revisão espaçada básica
};

export const useFlashStore = create<FlashState>((set, get) => ({
  cards: [],
  add: (c) => set({ cards: [...get().cards, { ...c, correct: 0, wrong: 0 }] }),
  update: (id, data) => set({ cards: get().cards.map((x) => (x.id === id ? { ...x, ...data } : x)) }),
  remove: (id) => set({ cards: get().cards.filter((x) => x.id !== id) }),
  mark: (id, ok) => {
    const now = Date.now();
    const cards = get().cards.map((x) => {
      if (x.id !== id) return x;
      const correct = x.correct + (ok ? 1 : 0);
      const wrong = x.wrong + (ok ? 0 : 1);
      // regra simples: se acerta, +2 dias ^ acertos; se erra, revisar em 10min
      const interval = ok ? Math.min(60 * 60 * 24 * (2 ** Math.min(correct, 5)), 60 * 60 * 24 * 30) : 60 * 10;
      return { ...x, correct, wrong, nextReview: now + interval * 1000 };
    });
    set({ cards });
  },
}));