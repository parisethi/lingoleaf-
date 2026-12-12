"use client";
import { useEffect, useState } from "react";

// Counts down once a second and calls onEnd when it reaches zero
export default function Countdown({ seconds, onEnd }: { seconds: number; onEnd: () => void }) {
  const [left, setLeft] = useState(seconds);

  useEffect(() => {
    if (left === 0) return onEnd();
    const timer = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(timer);
  }, [left, onEnd]);

  return <span role="timer" className="font-bold text-sky-500">⏱ {left}s</span>;
}
