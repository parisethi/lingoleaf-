"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { get } from "@/lib/api";

type Row = { username: string; xp: number; is_me: boolean };

// Shown only on wide screens, to the right of the learning path
export default function SidePanel({ todayXp, goal }: { todayXp: number; goal: number }) {
  const [rows, setRows] = useState<Row[]>([]);
  useEffect(() => { get<Row[]>("/leaderboard").then(setRows).catch(() => {}); }, []);

  return (
    <aside className="fixed right-6 top-24 hidden w-72 space-y-4 xl:block">
      <div className="rounded-2xl border-2 p-4">
        <p className="mb-2 font-bold">Daily goal: {todayXp} / {goal} XP</p>
        <div className="h-3 rounded-full bg-gray-200">
          <div className="h-3 rounded-full bg-amber-400" style={{ width: `${Math.min(100, (todayXp / goal) * 100)}%` }} />
        </div>
      </div>
      <div className="rounded-2xl border-2 p-4">
        <div className="mb-2 flex justify-between font-bold">
          <span>Leaderboard</span>
          <Link href="/leaderboard" className="text-sky-500">View all</Link>
        </div>
        {rows.slice(0, 3).map((r, i) => (
          <p key={r.username} className={`flex gap-3 rounded-xl p-2 ${r.is_me ? "bg-emerald-100 font-bold" : ""}`}>
            <span className="text-emerald-600">{i + 1}</span>
            <span className="flex-1">{r.username}</span>
            <span>{r.xp} XP</span>
          </p>
        ))}
      </div>
    </aside>
  );
}
