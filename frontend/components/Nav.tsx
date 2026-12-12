import Link from "next/link";

export default function Nav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-20 flex justify-around border-t-2 bg-white p-4 font-bold text-gray-500 lg:right-auto lg:top-0 lg:w-56 lg:flex-col lg:justify-start lg:gap-8 lg:border-r-2 lg:border-t-0 lg:p-8">
      <Link href="/">🏠 Learn</Link>
      <a href="/lesson/practice">💪 Practice</a>
      <Link href="/leaderboard">🏆 Leaders</Link>
      <Link href="/profile">👤 Profile</Link>
    </nav>
  );
}