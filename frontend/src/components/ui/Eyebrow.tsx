import type { HTMLAttributes, ReactNode } from "react";

export function Eyebrow({ children, className = "", ...props }: HTMLAttributes<HTMLParagraphElement> & { children: ReactNode }) {
  return (
    <p className={`text-[11px] font-bold uppercase tracking-[0.16em] text-teal ${className}`} {...props}>
      {children}
    </p>
  );
}
