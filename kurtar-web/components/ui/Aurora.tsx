import { cn } from "@/lib/cn";

// Slow-floating warm gradient blobs behind a section. Purely decorative.
export function Aurora({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn("pointer-events-none absolute inset-0 -z-10 overflow-hidden", className)}
    >
      <div className="animate-aurora absolute -top-40 left-[12%] h-[34rem] w-[34rem] rounded-full bg-brand-400/30 blur-[120px]" />
      <div className="animate-aurora absolute top-10 right-[10%] h-[30rem] w-[30rem] rounded-full bg-leaf-400/20 blur-[130px] [animation-delay:-7s]" />
      <div className="animate-aurora absolute -bottom-32 left-[30%] h-[28rem] w-[28rem] rounded-full bg-brand-300/25 blur-[130px] [animation-delay:-13s]" />
    </div>
  );
}
