"use client";
import { useEffect, useState } from "react";
import { get, post } from "@/lib/api";
import Nav from "@/components/Nav";
import Sprout from "@/components/Sprout";
import Toast from "@/components/Toast";
import SidePanel from "@/components/SidePanel";

type Me = { hearts: number; gems: number; streak: number; total_xp: number; today_xp: number; daily_goal: number };
type Skill = { id: number; title: string; status: "completed" | "available" | "locked"; done: number; total: number; lesson_id: number | null };
type Unit = { id: number; title: string; skills: Skill[] };

const OFFSETS = [0, 60, 0, -60]; // makes the path zigzag
const COLORS = {
  completed: "border-amber-600 bg-amber-400",
  available: "border-emerald-700 bg-emerald-500",
  locked: "border-gray-300 bg-gray-200",
};
const ICONS = { completed: "👑", available: "★", locked: "🔒" };

export default function Home() {
  const [me, setMe] = useState<Me | null>(null);
  const [units, setUnits] = useState<Unit[]>([]);
  const [error, setError] = useState("");

  const [toast, setToast] = useState("");

  async function load() {
    try {
      setMe(await get<Me>("/me"));
      setUnits(await get<Unit[]>("/path"));
    } catch {
      setError("Can't reach the server. Is the backend running?");
    }
  }

  useEffect(() => { load(); }, []);

  // hide the toast after 2.5 seconds
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2500);
    return () => clearTimeout(timer);
  }, [toast]);

  async function refill() {
    if (me?.hearts === 5) return setToast("Your hearts are already full");
    try {
      await post("/hearts/refill");
      await load();
      setToast("Hearts refilled!");
    } catch {
      setToast("Couldn't refill hearts. Try again.");
    }
  }

  if (!me) return <main className="p-8">{error || "Loading…"}</main>;

  return (
    <main className="min-h-screen bg-white pb-24 text-gray-800 lg:pl-56 xl:pr-80">
      <Toast message={toast} />
      <header className="sticky top-0 z-10 border-b-2 bg-white p-4">
        <div className="mx-auto flex max-w-xl justify-between font-bold">
          <span className="text-emerald-600">🍃 LingoLeaf</span>
          <span className="text-orange-500">🔥 {me.streak}</span>
          <span className="text-amber-500">⚡ {me.total_xp}</span>
          <span className="text-sky-500">💎 {me.gems}</span>
          <button className="text-rose-500" onClick={refill} title="Refill hearts">♥ {me.hearts}</button>
        </div>
      </header>

      <div className="mx-auto max-w-xl space-y-8 p-4">
        <div className="rounded-2xl border-2 p-4 xl:hidden">
          <p className="mb-2 font-bold">Daily goal: {me.today_xp} / {me.daily_goal} XP</p>
          <div className="h-3 rounded-full bg-gray-200">
            <div className="h-3 rounded-full bg-amber-400"
              style={{ width: `${Math.min(100, (me.today_xp / me.daily_goal) * 100)}%` }} />
          </div>
        </div>

        <div className="flex justify-center"><Sprout /></div>

        <a href="/lesson/timed" className="block rounded-2xl border-2 border-b-4 p-4 text-center font-bold text-sky-500">
          ⏱ Timed challenge: 5 questions in 90 seconds
        </a>

        {units.map((unit, u) => (
          <section key={unit.id}>
            <div className="rounded-2xl bg-emerald-500 p-5 text-white">
              <p className="text-sm font-bold opacity-80">UNIT {u + 1}</p>
              <h2 className="text-xl font-bold">{unit.title}</h2>
            </div>

            <div className="flex flex-col items-center gap-6 py-8">
              {unit.skills.map((skill, i) => (
                <div key={skill.id} className="flex flex-col items-center gap-2"
                  style={{ transform: `translateX(${OFFSETS[i % OFFSETS.length]}px)` }}>
                  <div className="rounded-full p-2"
                    style={{ background: `conic-gradient(#fbbf24 ${(skill.done / skill.total) * 360}deg, #e5e7eb 0deg)` }}>
                    <a href={skill.lesson_id ? `/lesson/${skill.lesson_id}` : undefined}
                      onClick={() => { if (!skill.lesson_id) setToast("Finish the skill above to unlock this"); }}
                      className={`flex h-20 w-20 cursor-pointer items-center justify-center rounded-full border-b-8 text-3xl text-white active:border-b-0 ${COLORS[skill.status]}`}>
                      {ICONS[skill.status]}
                    </a>
                  </div>
                  <p className="font-bold text-gray-600">{skill.title}</p>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
      <SidePanel todayXp={me.today_xp} goal={me.daily_goal} />
      <Nav />
    </main>
  );
}