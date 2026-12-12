export default function Toast({ message }: { message: string }) {
  if (!message) return null;
  return (
    <div role="status"
      className="fixed left-1/2 top-20 z-30 -translate-x-1/2 animate-pop whitespace-nowrap rounded-2xl bg-gray-800 px-6 py-3 font-bold text-white">
      {message}
    </div>
  );
}