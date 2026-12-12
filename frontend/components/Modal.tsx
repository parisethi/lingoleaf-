export default function Modal({ children }: { children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 p-6">
      <div role="dialog" aria-modal="true"
        className="flex w-full max-w-sm animate-pop flex-col items-center gap-5 rounded-3xl bg-white p-8 text-center text-gray-800">
        {children}
      </div>
    </div>
  );
}