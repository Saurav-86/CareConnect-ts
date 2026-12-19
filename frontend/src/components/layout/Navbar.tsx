import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Logo } from "../ui";

export function Navbar() {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const location = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const closeOnOutsideTap = (event: PointerEvent) => {
      if (event.target instanceof Node && !menuRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("keydown", closeOnEscape);
    document.addEventListener("pointerdown", closeOnOutsideTap);
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.removeEventListener("pointerdown", closeOnOutsideTap);
    };
  }, [open]);

  return (
    <header className="relative z-20 border-b border-[#edf1f1] bg-white">
      <div className="mx-auto flex h-14 max-w-page items-center justify-between px-5 sm:px-8 lg:px-11">
        <Logo />
        <nav aria-label="Main navigation" className="hidden items-center gap-8 text-sm text-muted md:flex">
          <NavLink to="/about" className={({ isActive }) => isActive ? "font-semibold text-primary" : "hover:text-primary"}>About Us</NavLink>
          <NavLink to="/contact" className={({ isActive }) => isActive ? "font-semibold text-primary" : "hover:text-primary"}>Contact Us</NavLink>
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          <Link to="/login" className="min-h-11 px-3 py-3 text-sm font-semibold text-primary">Log in</Link>
          <Link to="/register" className="inline-flex min-h-11 items-center justify-center rounded-lg border border-primary bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-[#143e3e]">Create account</Link>
        </div>
        <div ref={menuRef} className="flex items-center gap-2 md:hidden">
          <Link to="/register" className="inline-flex min-h-11 items-center rounded-lg bg-primary px-3 text-xs font-semibold text-white">Create account</Link>
          <button
            type="button"
            className="inline-flex size-11 items-center justify-center rounded-lg border border-border text-primary"
            aria-label="Open navigation menu"
            aria-expanded={open}
            aria-controls="mobile-navigation"
            onClick={() => setOpen((value) => !value)}
          >
            <span aria-hidden="true" className="text-xl">{open ? "×" : "☰"}</span>
          </button>
          {open && (
            <nav id="mobile-navigation" aria-label="Mobile navigation" className="absolute inset-x-0 top-full border-b border-border bg-white p-3 shadow-lg">
              <Link className="block min-h-11 rounded px-3 py-3 text-sm font-medium text-primary" to="/about">About Us</Link>
              <Link className="block min-h-11 rounded px-3 py-3 text-sm font-medium text-primary" to="/contact">Contact Us</Link>
              <Link className="block min-h-11 rounded px-3 py-3 text-sm font-medium text-primary" to="/login">Log in</Link>
              <Link className="block min-h-11 rounded px-3 py-3 text-sm font-medium text-primary" to="/register">Create account</Link>
            </nav>
          )}
        </div>
      </div>
    </header>
  );
}
