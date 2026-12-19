import type { ReactNode } from "react";
import { Eyebrow } from "./Eyebrow";

export function DarkCallout({ eyebrow, children, className = "" }: { eyebrow: string; children: ReactNode; className?: string }) {
  return (
    <aside className={`rounded-[10px] bg-primary p-5 text-white ${className}`}>
      <Eyebrow className="text-peach">{eyebrow}</Eyebrow>
      <div className="mt-2 text-sm leading-6 text-white/90">{children}</div>
    </aside>
  );
}
