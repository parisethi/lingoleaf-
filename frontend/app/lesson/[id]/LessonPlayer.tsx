"use client";
import Sprout from "@/components/Sprout";
import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import ExerciseView from "@/components/ExerciseView";
import { Answer, Exercise, post } from "@/lib/api";

type Start = { attempt_id: number; hearts: number; exercises: Exercise[] };
type Result = { correct: boolean; hearts: number; answer: Answer };

const button = "rounded-2xl border-b-4 border-emerald-700 bg-emerald-500 px-10 py-3 font-bold text-white disabled:border-gray-300 disabled:bg-gray-200 disabled:text-gray-400";

export default function LessonPlayer() {
  const { id } = useParams<{ id: string }>();
  const [attempt, setAttempt] = useState(0);
  const [queue, setQueue] = useState<Exercise[]>([]);
  const [total, setTotal] = useState(0);
  const [hearts, setHearts] = useState(5);
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [xp, setXp] = useState(0);
  const [turn, setTurn] = useState(0);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const started = useRef(false);

  // Runs a request, blocks double clicks and shows errors
  async function run(task: () => Promise<void>) {
    setBusy(true);
    setError("");
    try { await task(); } catch (e) { setError((e as Error).message); }
    setBusy(false);
  }

  const start = () => run(async () => {
    const data = await post<Start>(`/lessons/${id}/attempts`);
    setAttempt(data.attempt_id);
    setHearts(data.hearts);
    setQueue(data.exercises);
    setTotal(data.exercises.length);
  });

  useEffect(() => {
    if (!started.current) { started.current = true; start(); }
  });

  const check = () => run(async () => {
    const r = await post<Result>(`/attempts/${attempt}/answers`, { exercise_id: queue[0].id, ...answer });
    setResult(r);
    setHearts(r.hearts);
  });

  const next = () => run(async () => {
    // A wrong exercise goes to the back of the queue
    const rest = result!.correct ? queue.slice(1) : [...queue.slice(1), queue[0]];
    if (rest.length === 0) {
      const done = await post<{ xp: number }>(`/attempts/${attempt}/complete`);
      setXp(done.xp);
    }
    setQueue(rest);
    setResult(null);
    setAnswer(null);
    setTurn(turn + 1);
  });

  const refill = () => run(async () => {
    await post("/hearts/refill");
    setHearts(5);
    if (!attempt) await start();
  });

  const screen = "flex min-h-screen flex-col items-center justify-center gap-6 bg-white p-6 text-gray-800";

  if (xp)
    return (
      <main className={screen}>
        import Sprout from "@/components/Sprout";
        <h1 className="animate-bounce text-4xl font-bold text-amber-500">Lesson complete!</h1>
        <p className="text-2xl">+{xp} XP</p>
        <button className={button} onClick={() => (window.location.href = "/")}>CONTINUE</button>
      </main>
    );

  if (error === "Out of hearts" || (hearts === 0 && !result))
    return (
      <main className={screen}>
        import Sprout from "@/components/Sprout";
        <h1 className="text-3xl font-bold">You ran out of hearts</h1>
        <button className={button} disabled={busy} onClick={refill}>REFILL HEARTS</button>
      </main>
    );

  if (!queue.length) return <main className={screen}>{error || "Loading…"}</main>;

  return (
    <main className="flex min-h-screen flex-col bg-white text-gray-800">
      <div className="mx-auto flex w-full max-w-2xl items-center gap-4 p-6">
        <a href="/" className="text-2xl text-gray-400">✕</a>
        <div className="h-4 flex-1 rounded-full bg-gray-200">
          <div className="h-4 rounded-full bg-emerald-500 transition-all"
            style={{ width: `${((total - queue.length) / total) * 100}%` }} />
        </div>
        <span className="font-bold text-rose-500">♥ {hearts}</span>
      </div>

      <section className="mx-auto w-full max-w-2xl flex-1 space-y-8 p-6">
        <h1 className="text-2xl font-bold">{queue[0].prompt}</h1>
        <ExerciseView key={turn} exercise={queue[0]} onChange={setAnswer} />
        {error && <p className="text-rose-600">{error}</p>}
      </section>

      <footer className={`border-t-2 p-6 ${result ? (result.correct ? "bg-emerald-100" : "bg-rose-100") : ""}`}>
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-4">
          <div className="font-bold">
            {result && (result.correct ? "Great job!" : `Correct answer: ${
              result.answer.value ?? Object.entries(result.answer.pairs!).map((p) => p.join(" = ")).join(", ")
            }`)}
          </div>
          <button className={button} disabled={busy || (!result && !answer)} onClick={result ? next : check}>
            {result ? "CONTINUE" : "CHECK"}
          </button>
        </div>
      </footer>
    </main>
  );
}