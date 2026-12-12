"use client";
import { useState } from "react";
import type { Answer, Exercise } from "@/lib/api";
import { speak } from "@/lib/speak";

type Props = { exercise: Exercise; onChange: (a: Answer | null) => void };

const tile = (on: boolean) =>
  `rounded-2xl border-2 border-b-4 px-5 py-3 ${on ? "border-sky-400 bg-sky-100" : "border-gray-200"}`;

export default function ExerciseView({ exercise, onChange }: Props) {
  const { type, data } = exercise;
  const [choice, setChoice] = useState("");
  const [picked, setPicked] = useState<number[]>([]);
  const [left, setLeft] = useState("");
  const [pairs, setPairs] = useState<Record<string, string>>({});

  if (type === "type_answer")
    return (
      <input autoFocus placeholder="Type your answer" className="w-full rounded-2xl border-2 p-4"
        onChange={(e) => onChange(e.target.value.trim() ? { value: e.target.value } : null)} />
    );

  if (type === "word_bank") {
    const words = data.words!;
    const update = (next: number[]) => {
      setPicked(next);
      onChange(next.length ? { value: next.map((i) => words[i]).join(" ") } : null);
    };
    return (
      <div className="space-y-8">
        <div className="flex min-h-16 flex-wrap gap-2 border-b-2 pb-3">
          {picked.map((i) => (
            <button key={i} className={tile(false)} onClick={() => update(picked.filter((p) => p !== i))}>{words[i]}</button>
          ))}
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          {words.map((w, i) => (
            <button key={i} disabled={picked.includes(i)} className={`${tile(false)} disabled:opacity-20`}
              onClick={() => update([...picked, i])}>{w}</button>
          ))}
        </div>
      </div>
    );
  }

  if (type === "match_pairs") {
    // Tapping a matched word removes its pair so it can be chosen again
    const select = (word: string) => {
      speak(word);
      setLeft(word);
      if (!pairs[word]) return;
      const next = { ...pairs };
      delete next[word];
      setPairs(next);
      onChange(null);
    };
    const match = (right: string) => {
      if (!left) return;
      const next = { ...pairs, [left]: right };
      setPairs(next);
      setLeft("");
      onChange(Object.keys(next).length === data.left!.length ? { pairs: next } : null);
    };
    return (
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-3">
          {data.left!.map((w) => (
            <button key={w} className={tile(left === w)} onClick={() => select(w)}>
              {w} {pairs[w] && `→ ${pairs[w]}`}
            </button>
          ))}
        </div>
        <div className="flex flex-col gap-3">
          {data.right!.map((w) => (
            <button key={w} disabled={Object.values(pairs).includes(w)} className={`${tile(false)} disabled:opacity-30`}
              onClick={() => match(w)}>{w}</button>
          ))}
        </div>
      </div>
    );
  }

  // multiple_choice and fill_blank
  return (
    <div className="space-y-6">
      {data.sentence && <p className="text-xl">{data.sentence}</p>}
      <div className="grid grid-cols-2 gap-3">
        {data.choices!.map((c) => (
          <button key={c} className={tile(choice === c)}
            onClick={() => { speak(c); setChoice(c); onChange({ value: c }); }}>{c}</button>
        ))}
      </div>
    </div>
  );
}