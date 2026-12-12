import Link from "next/link";

export default function Nav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 flex justify-around border-t-2 bg-white p-4 font-bold text-gray-500">
      <Link href="/">🏠 Learn</Link>
      <Link href="/leaderboard">🏆 Leaders</Link>
      <Link href="/profile">👤 Profile</Link>
    </nav>
  );
}