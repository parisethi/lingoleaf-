export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-white">
      <h1 className="text-4xl font-bold text-emerald-600">LingoLeaf</h1>
      <p className="text-gray-500">Learn a little every day.</p>
      <button className="rounded-2xl border-b-4 border-emerald-700 bg-emerald-500 px-10 py-3 font-bold text-white active:translate-y-1 active:border-b-0">
        START
      </button>
    </main>
  );
}