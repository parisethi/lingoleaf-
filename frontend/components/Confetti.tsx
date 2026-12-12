const COLORS = ["#10b981", "#84cc16", "#fbbf24", "#38bdf8", "#fb7185"];

// 40 small pieces that fall once. Positions come from the index, so no randomness is needed
export default function Confetti() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {Array.from({ length: 40 }, (_, i) => (
        <span key={i} className="confetti absolute -top-4 h-3 w-2 rounded-sm"
          style={{ left: `${(i * 37) % 100}%`, background: COLORS[i % COLORS.length], animationDelay: `${(i % 10) * 0.12}s` }} />
      ))}
    </div>
  );
}
