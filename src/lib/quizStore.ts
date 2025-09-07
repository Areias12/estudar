import { create } from "zustand";

type Difficulty = "easy" | "medium" | "hard";

type QuizQuestion = {
  id: string;
  level: Difficulty;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
};

type QuizState = {
  mode: "treino" | "exame";
  questions: QuizQuestion[];
  current: number;
  answers: Record<string, { selected: number; correct: boolean }>;
  errors: QuizQuestion[];
  setMode: (m: QuizState["mode"]) => void;
  setQuestions: (q: QuizQuestion[]) => void;
  answer: (id: string, selected: number) => void;
  reset: () => void;
};

export const useQuizStore = create<QuizState>((set, get) => ({
  mode: "treino",
  questions: [],
  current: 0,
  answers: {},
  errors: [],
  setMode: (m) => set({ mode: m }),
  setQuestions: (q) => set({ questions: q, current: 0, answers: {}, errors: [] }),
  answer: (id, selected) => {
    const st = get();
    const q = st.questions.find((x) => x.id === id);
    if (!q) return;
    const correct = selected === q.correctIndex;
    const newAnswers = { ...st.answers, [id]: { selected, correct } };
    const newErrors = correct ? st.errors.filter((e) => e.id !== id) : Array.from(new Set([...st.errors, q]));
    set({ answers: newAnswers, errors: newErrors, current: Math.min(st.current + 1, st.questions.length - 1) });
  },
  reset: () => set({ current: 0, answers: {}, errors: [] }),
}));