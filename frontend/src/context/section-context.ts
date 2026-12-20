import { createContext, useContext } from "react";
import type { Section } from "../types/api";

export type SectionContextValue = {
  section: Section;
  setSection: (section: Section) => void;
};

export const SectionContext = createContext<SectionContextValue | null>(null);

export function useSection(): SectionContextValue {
  const value = useContext(SectionContext);
  if (!value) throw new Error("useSection must be used within SectionProvider.");
  return value;
}
