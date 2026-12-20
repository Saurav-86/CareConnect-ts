import { useCallback, useMemo, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import type { Section } from "../types/api";
import { SectionContext } from "./section-context";

function sectionForPath(pathname: string): Section {
  return pathname === "/babysitting" || pathname.startsWith("/babysitting/")
    ? "BABYSITTING"
    : "ELDERLY";
}

export function SectionProvider({ children }: { children: ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const section = sectionForPath(location.pathname);
  const setSection = useCallback((nextSection: Section) => {
    const path = nextSection === "ELDERLY" ? "/elderly" : "/babysitting";
    if (location.pathname !== path) navigate(path);
  }, [location.pathname, navigate]);

  const value = useMemo(() => ({ section, setSection }), [section, setSection]);
  return <SectionContext.Provider value={value}>{children}</SectionContext.Provider>;
}
