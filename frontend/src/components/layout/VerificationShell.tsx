import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Button, DarkCallout, Eyebrow, Logo, Stepper } from "../ui";

const steps = [
  { label: "Identity", href: "/caregiver/verification/identity" },
  { label: "Documents", href: "/caregiver/verification/documents" },
  { label: "Apply to sections", href: "/caregiver/verification/sections" },
  { label: "Application status", href: "/caregiver/verification/status" },
];

type VerificationShellProps = {
  currentStep: number;
  note: string;
  onLogout?: () => void;
  children: ReactNode;
};

export function VerificationShell({ currentStep, note, onLogout, children }: VerificationShellProps) {
  return (
    <div className="min-h-dvh bg-page">
      <header className="border-b border-border bg-white">
        <div className="mx-auto flex min-h-14 max-w-page items-center justify-between gap-4 px-5 sm:px-8 lg:px-11">
          <Logo />
          <nav className="flex items-center gap-3 text-xs font-semibold text-primary sm:gap-6">
            <Link to="/caregiver/verification/identity" className="hidden min-h-11 items-center sm:flex">Caregiver verification</Link>
            <Link to="/contact" className="min-h-11 py-3">Get help</Link>
            {onLogout && <Button variant="text" className="px-2 text-xs" onClick={onLogout}>Log out</Button>}
          </nav>
        </div>
      </header>
      <div className="mx-auto grid max-w-page grid-cols-1 gap-5 px-5 py-6 sm:px-8 lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-6 lg:px-11 lg:py-8">
        <aside className="min-w-0">
          <div className="hidden rounded-[10px] border border-border bg-white p-3 lg:block">
            <Eyebrow className="px-1 py-1">Caregiver verification</Eyebrow>
            <ol className="mt-2 space-y-1">
              {steps.map((step, index) => {
                const number = index + 1;
                const completed = number < currentStep;
                const current = number === currentStep;
                return (
                  <li key={step.href}>
                    <Link
                      to={step.href}
                      aria-current={current ? "step" : undefined}
                      className={`flex min-h-11 items-center gap-3 rounded-lg px-2 text-sm ${
                        current ? "border border-[#b8d2d2] bg-page font-semibold text-primary" : completed ? "font-medium text-primary" : "text-muted"
                      }`}
                    >
                      <span className={`inline-flex size-7 items-center justify-center rounded-md text-xs font-bold ${current ? "bg-primary text-white" : "bg-page text-teal"}`}>
                        {completed ? "✓" : `0${number}`}
                      </span>
                      {step.label}
                    </Link>
                  </li>
                );
              })}
            </ol>
          </div>
          <Stepper steps={steps} currentStep={currentStep} className="lg:hidden" />
          <DarkCallout eyebrow="Before you continue" className="mt-4 hidden lg:block">{note}</DarkCallout>
        </aside>
        <div className="min-w-0">{children}</div>
        <DarkCallout eyebrow="Before you continue" className="lg:hidden">{note}</DarkCallout>
      </div>
    </div>
  );
}
