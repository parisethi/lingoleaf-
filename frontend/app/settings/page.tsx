"use client";
import { useEffect, useState } from "react";
import Nav from "@/components/Nav";
import { saveSound, soundOn } from "@/lib/speak";

const SOON = ["Speaking exercises", "Super subscription", "Friends", "More languages"];

export default function Settings() {
  const [sound, setSound] = useState(true);
  const [dark, setDark] = useState(false);
  useEffect(() => {
    setSound(soundOn());
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  function toggleDark() {
    document.documentElement.classList.toggle("dark", !dark);
    try { localStorage.setItem("theme", dark ? "light" : "dark"); } catch {}
    setDark(!dark);
  }

  function toggle() {
    saveSound(!sound);
    setSound(!sound);
  }

  return (
    <main className="min-h-screen bg-white p-6 pb-24 text-gray-800 lg:pl-56">
      <div className="mx-auto max-w-xl space-y-4">
        <h1 className="text-3xl font-bold">Settings</h1>
        <button role="switch" aria-checked={sound} onClick={toggle}
          className="flex w-full justify-between rounded-2xl border-2 border-b-4 p-4 font-bold">
          <span>Pronunciation audio</span>
          <span className={sound ? "text-emerald-600" : "text-gray-400"}>{sound ? "On" : "Off"}</span>
        </button>
        <button role="switch" aria-checked={dark} onClick={toggleDark}
          className="flex w-full justify-between rounded-2xl border-2 border-b-4 p-4 font-bold">
          <span>Dark mode</span>
          <span className={dark ? "text-emerald-600" : "text-gray-400"}>{dark ? "On" : "Off"}</span>
        </button>
        {SOON.map((item) => (
          <div key={item} className="flex justify-between rounded-2xl border-2 p-4 font-bold text-gray-400">
            <span>{item}</span>
            <span>Coming soon</span>
          </div>
        ))}
      </div>
      <Nav />
    </main>
  );
}
