import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Button, Eyebrow, Logo } from "../ui";

type AdminShellProps = {
  breadcrumb?: string;
  onLogout?: () => void;
  children: ReactNode;
};

function QueueLink({ onClick }: { onClick?: () => void }) {
  return (
    <Link
      to="/admin/verification"
      onClick={onClick}
      className="flex min-h-11 items-center rounded-lg bg-[#205b5b] px-3 text-sm font-semibold text-white"
    >
      Verification queue
    </Link>
  );
}

export function AdminShell({ breadcrumb = "Verification queue", onLogout, children }: AdminShellProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  return (
    <div className="min-h-dvh bg-page lg:flex">
      <aside className="hidden w-[228px] shrink-0 flex-col justify-between bg-primary p-4 text-white lg:flex">
        <div>
          <Logo variant="light" />
          <Eyebrow className="mt-7 text-peach">Admin console</Eyebrow>
          <div className="mt-2"><QueueLink /></div>
        </div>
        <div className="text-xs">
          <Eyebrow className="text-peach">Restricted access</Eyebrow>
          <p className="mt-1 text-white/85">Verification staff only</p>
          {onLogout && <Button variant="text" className="mt-3 px-0 text-white" onClick={onLogout}>Log out</Button>}
        </div>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="relative flex min-h-14 items-center justify-between border-b border-border bg-white px-5 sm:px-7">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              aria-label={drawerOpen ? "Close admin menu" : "Open admin menu"}
              aria-expanded={drawerOpen}
              aria-controls="admin-mobile-menu"
              onClick={() => setDrawerOpen((open) => !open)}
              className="inline-flex size-11 items-center justify-center rounded-lg border border-border text-primary lg:hidden"
            >
              <span aria-hidden="true">{drawerOpen ? "×" : "☰"}</span>
            </button>
            <Logo className="lg:hidden" />
            <p className="truncate text-sm font-semibold text-primary">
              <span className="hidden sm:inline">Verification queue</span>
              {breadcrumb !== "Verification queue" && <span> / {breadcrumb}</span>}
            </p>
          </div>
          <span className="text-xs font-medium text-muted">Staff workspace</span>
          {drawerOpen && (
            <nav id="admin-mobile-menu" aria-label="Admin menu" className="absolute inset-x-0 top-full z-30 border-b border-border bg-primary p-4 text-white shadow-lg lg:hidden">
              <Eyebrow className="text-peach">Admin console</Eyebrow>
              <div className="mt-2"><QueueLink onClick={() => setDrawerOpen(false)} /></div>
              {onLogout && <Button variant="text" className="mt-2 px-3 text-white" onClick={() => { setDrawerOpen(false); onLogout(); }}>Log out</Button>}
              <p className="mt-3 text-xs text-white/80">Verification staff only</p>
            </nav>
          )}
        </header>
        <main className="mx-auto max-w-[90rem] px-5 py-6 sm:px-7 lg:px-8 lg:py-7">{children}</main>
      </div>
    </div>
  );
}
