export type CareSection = "ELDERLY" | "BABYSITTING";

type SectionToggleProps = {
  value: CareSection;
  onChange: (section: CareSection) => void;
  label?: string;
};

export function SectionToggle({ value, onChange, label = "Care section" }: SectionToggleProps) {
  return (
    <div role="group" aria-label={label} className="inline-flex rounded-lg border border-border bg-white p-1">
      {(["ELDERLY", "BABYSITTING"] as const).map((section) => (
        <button
          key={section}
          type="button"
          aria-pressed={value === section}
          onClick={() => onChange(section)}
          className={`min-h-10 rounded-md px-3 text-xs font-semibold transition-colors sm:px-4 ${
            value === section
              ? section === "ELDERLY" ? "bg-teal text-white" : "bg-coral text-ink"
              : "text-muted hover:bg-page"
          }`}
        >
          {section === "ELDERLY" ? "Elderly Care" : "Babysitting"}
        </button>
      ))}
    </div>
  );
}
