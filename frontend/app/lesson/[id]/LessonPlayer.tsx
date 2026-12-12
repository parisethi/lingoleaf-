"use client";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import Confetti from "@/components/Confetti";
import Countdown from "@/components/Countdown";
import ExerciseView from "@/components/ExerciseView";
import Modal from "@/components/Modal";
import Sprout from "@/components/Sprout";
import { Answer, Exercise, post } from "@/lib/api";
import { speak } from "@/lib/speak";

type Start = { attempt_id: number; hearts: number; exercises: Exercise[] };
type Result = { correct: boolean; hearts: number; answer: Answer };
type Summary = { xp: number; streak: number };

const button = "rounded-2xl border-b-4 border-emerald-700 bg-emerald-500 px-10 py-3 font-bold text-white disabled:border-gray-300 disabled:bg-gray-200 disabled:text-gray-400";
const goHome = () => (window.location.href = "/");

export default function LessonPlayer() {
  const { id } = useParams<{ id: string }>();
  // A timed challenge is a practice lesson with a clock
  const isTimed = id === "timed";
  const isPractice = isTimed || id === "practice";
  const [timeUp, setTimeUp] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [queue, setQueue] = useState<Exercise[]>([]);
  const [total, setTotal] = useState(0);
  const [hearts, setHearts] = useState(5);
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [summary, setSummary] = useState<Summary | null>(null);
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
    const path = isPractice ? "/practice/attempts" : `/lessons/${id}/attempts`;
    const data = await post<Start>(path);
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
      setSummary(await post<Summary>(`/attempts/${attempt}/complete`));
      return;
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

  // Practice never costs hearts, so it can't run out
  const outOfHearts = !isPractice && (error === "Out of hearts" || (hearts === 0 && !result));

  const endTime = useCallback(() => setTimeUp(true), []);

  const heartsModal = (
    <Modal>
      <Sprout />
      <h2 className="text-2xl font-bold">You ran out of hearts</h2>
      <p className="text-gray-500">Refill or practice to keep learning.</p>
      <button className={button} disabled={busy} onClick={refill}>REFILL HEARTS</button>
      <a href="/lesson/practice" className="font-bold text-sky-500">PRACTICE TO EARN A HEART</a>
      <button className="font-bold text-gray-400" onClick={goHome}>END LESSON</button>
    </Modal>
  );

  if (!queue.length)
    return (
      <main className="min-h-screen bg-white p-8 text-gray-800">
        {outOfHearts ? heartsModal : error || "Loading…"}
      </main>
    );

  return (
    <main className="flex min-h-screen flex-col bg-white text-gray-800">
      <div className="mx-auto flex w-full max-w-2xl items-center gap-4 p-6">
        <a href="/" className="text-2xl text-gray-400">✕</a>
        <div className="h-4 flex-1 rounded-full bg-gray-200">
          <div className="h-4 rounded-full bg-emerald-500 transition-all"
            style={{ width: `${((total - queue.length + (summary ? 1 : 0)) / total) * 100}%` }} />
        </div>
        {isTimed && !summary && <Countdown seconds={90} onEnd={endTime} />}
        <span className="font-bold text-rose-500">♥ {hearts}</span>
      </div>

      <section className={`mx-auto w-full max-w-2xl flex-1 space-y-8 p-6 ${result && !result.correct ? "animate-shake" : ""}`}>
        <h1 className="text-2xl font-bold">{queue[0].prompt}</h1>
        {queue[0].type === "word_bank" && (
          <button className="rounded-2xl border-b-4 border-sky-600 bg-sky-500 px-4 py-2 text-xl text-white"
            aria-label="Hear the sentence" onClick={() => speak(queue[0].prompt.replace("Translate: ", ""))}>
            🔊
          </button>
        )}
        <ExerciseView key={turn} exercise={queue[0]} onChange={setAnswer} />
        {error && <p className="text-rose-600">{error}</p>}
      </section>

      <footer className={`border-t-2 p-6 ${result ? (result.correct ? "animate-slide-up bg-emerald-100" : "animate-slide-up bg-rose-100") : ""}`}>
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

      {summary && <Confetti />}
      {summary && (
        <Modal>
          <Sprout />
          <h2 className="text-3xl font-bold text-amber-500">
            {isPractice ? "Practice complete!" : "Lesson complete!"}
          </h2>
          <p className="text-2xl font-bold">{isPractice ? "♥ Well done!" : `⚡ +${summary.xp} XP`}</p>
          <p className="font-bold text-orange-500">🔥 {summary.streak} day streak</p>
          <button className={button} onClick={goHome}>CONTINUE</button>
        </Modal>
      )}

      {timeUp && !summary && (
        <Modal>
          <Sprout />
          <h2 className="text-2xl font-bold">Time's up!</h2>
          <button className={button} onClick={() => window.location.reload()}>TRY AGAIN</button>
          <button className="font-bold text-gray-400" onClick={goHome}>END CHALLENGE</button>
        </Modal>
      )}

      {outOfHearts && heartsModal}
    </main>
  );
}