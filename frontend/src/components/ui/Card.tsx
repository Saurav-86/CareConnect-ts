import type { HTMLAttributes, ReactNode } from "react";

export function Card({
  children,
  className = "",
  ...props
}: HTMLAttributes<HTMLElement> & { children: ReactNode }) {
  return (
    <section className={`rounded-[10px] border border-border bg-white p-5 sm:p-6 ${className}`} {...props}>
      {children}
    </section>
  );
}
