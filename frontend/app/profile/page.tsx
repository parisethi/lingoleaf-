"use client";
import { useEffect, useState } from "react";
import Nav from "@/components/Nav";
import { get } from "@/lib/api";

type Profile = {
  username: string; streak: number; total_xp: number; lessons: number;
  achievements: { title: string; earned: boolean }[];
};

export default function ProfilePage() {
  const [p, setP] = useState<Profile | null>(null);
  useEffect(() => { get<Profile>("/profile").then(setP); }, []);

  if (!p) return <main className="p-8">Loading…</main>;

  return (
    <main className="min-h-screen bg-white p-6 pb-24 text-gray-800">
      <div className="mx-auto max-w-xl space-y-4">
        <h1 className="text-3xl font-bold">👤 {p.username}</h1>
        <div className="grid grid-cols-3 gap-3 text-center font-bold">
          <div className="rounded-2xl border-2 p-4">🔥 {p.streak}<br />Streak</div>
          <div className="rounded-2xl border-2 p-4">⚡ {p.total_xp}<br />XP</div>
          <div className="rounded-2xl border-2 p-4">📘 {p.lessons}<br />Lessons</div>
        </div>
        <h2 className="pt-4 text-xl font-bold">Achievements</h2>
        {p.achievements.map((a) => (
          <div key={a.title} className={`rounded-2xl border-2 p-4 font-bold ${a.earned ? "border-amber-400 bg-amber-50" : "opacity-40"}`}>
            {a.earned ? "🏅" : "🔒"} {a.title}
          </div>
        ))}
        <p className="rounded-2xl border-2 p-4 text-gray-400">⚙️ Settings, friends and shop: Coming Soon</p>
      </div>
      <Nav />
    </main>
  );
}