"use client";
import { useEffect, useState } from "react";
import Nav from "@/components/Nav";
import { get } from "@/lib/api";

type Row = { username: string; xp: number; is_me: boolean };

export default function Leaderboard() {
  const [rows, setRows] = useState<Row[]>([]);
  useEffect(() => { get<Row[]>("/leaderboard").then(setRows); }, []);

  return (
    <main className="min-h-screen bg-white p-6 pb-24 text-gray-800">
      <div className="mx-auto max-w-xl">
        <h1 className="mb-6 text-center text-3xl font-bold">🏆 Leaderboard</h1>
        {rows.map((r, i) => (
          <div key={r.username} className={`flex gap-4 rounded-2xl p-4 font-bold ${r.is_me ? "bg-emerald-100" : ""}`}>
            <span className="text-emerald-600">{i + 1}</span>
            <span className="flex-1">{r.username}</span>
            <span>{r.xp} XP</span>
          </div>
        ))}
      </div>
      <Nav />
    </main>
  );
}