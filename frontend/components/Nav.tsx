import Link from "next/link";

export default function Nav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-20 flex justify-around border-t-2 bg-white p-4 font-bold text-gray-500 lg:right-auto lg:top-0 lg:w-56 lg:flex-col lg:justify-start lg:gap-8 lg:border-r-2 lg:border-t-0 lg:p-8">
      <Link href="/">{"\u{1F3E0}"} Learn</Link>
      <a href="/lesson/practice">{"\u{1F4AA}"} Practice</a>
      <Link href="/leaderboard">{"\u{1F3C6}"} Leaders</Link>
      <Link href="/profile">{"\u{1F464}"} Profile</Link>
      <Link href="/settings">{"\u{2699}\u{FE0F}"} Settings</Link>
    </nav>
  );
}
