import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Eyebrow, Logo } from "../ui";

type SplitAuthLayoutProps = {
  title: string;
  description: string;
  topPrompt: ReactNode;
  children: ReactNode;
};

export function SplitAuthLayout({ title, description, topPrompt, children }: SplitAuthLayoutProps) {
  return (
    <div className="flex min-h-dvh flex-col bg-page lg:flex-row">
      <aside className="flex bg-primary px-5 py-5 text-white sm:px-8 lg:min-h-dvh lg:w-[34%] lg:flex-col lg:justify-between lg:px-8 lg:py-8 xl:px-11">
        <div className="mx-auto flex w-full max-w-page items-center justify-between lg:mx-0 lg:block">
          <Logo variant="light" />
          <div className="mt-4 max-w-xl lg:hidden">
            <Eyebrow className="text-peach">CareConnect <span className="px-1">/</span> Nepal</Eyebrow>
            <h1 className="mt-2 font-heading text-2xl font-semibold leading-tight">{title}</h1>
            <p className="mt-2 text-sm leading-6 text-white/85">{description}</p>
          </div>
          <div className="hidden max-w-xl lg:mt-[28vh] lg:block">
            <Eyebrow className="text-peach">CareConnect <span className="px-1">/</span> Nepal</Eyebrow>
            <h1 className="mt-5 font-heading text-4xl font-semibold leading-tight xl:text-5xl">{title}</h1>
            <p className="mt-4 max-w-md text-base leading-7 text-white/85">{description}</p>
          </div>
          <div className="hidden border-t border-white/20 pt-4 lg:mt-12 lg:block">
            <Eyebrow className="text-peach">Identity checks <span className="px-1">/</span> Manual review</Eyebrow>
            <p className="mt-2 text-sm text-white/85">Caregiver applications are reviewed by care section.</p>
          </div>
        </div>
        <div className="hidden lg:block" />
      </aside>
      <section className="flex min-w-0 flex-1 flex-col px-5 py-6 sm:px-8 lg:px-10 lg:py-0">
        <div className="mx-auto flex w-full max-w-[30rem] justify-end text-right text-xs text-muted lg:mx-0 lg:max-w-none">
          {topPrompt}
        </div>
        <div className="flex flex-1 items-center justify-center py-4 lg:py-8">
          <div className="w-full max-w-[30rem]">{children}</div>
        </div>
        <nav aria-label="Account help" className="flex justify-center gap-5 py-3 text-xs font-semibold text-teal lg:pb-5">
          <Link to="/privacy" className="min-h-11 py-3">Privacy Policy</Link>
          <Link to="/contact" className="min-h-11 py-3">Contact Us</Link>
        </nav>
      </section>
    </div>
  );
}
