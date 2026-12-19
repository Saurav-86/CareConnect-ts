import type { HTMLAttributes, ReactNode } from "react";

export function PageContainer({
  children,
  className = "",
  ...props
}: HTMLAttributes<HTMLDivElement> & { children: ReactNode }) {
  return (
    <div className={`mx-auto w-full max-w-page px-5 sm:px-8 lg:px-11 ${className}`} {...props}>
      {children}
    </div>
  );
}
