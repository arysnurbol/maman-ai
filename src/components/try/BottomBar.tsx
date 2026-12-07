/** One primary action, always within thumb reach. */
export function BottomBar({ children }: { children: React.ReactNode }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 px-4 pb-[max(16px,env(safe-area-inset-bottom))] pt-4 backdrop-blur-xl">
      <div className="mx-auto max-w-3xl">{children}</div>
    </div>
  );
}
