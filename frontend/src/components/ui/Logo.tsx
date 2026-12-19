type LogoProps = { variant?: "light" | "dark"; className?: string };

export function Logo({ variant = "dark", className = "" }: LogoProps) {
  const wordmarkClass = variant === "light" ? "text-white" : "text-primary";
  return (
    <a href="/" aria-label="CareConnect home" className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg aria-hidden="true" viewBox="0 0 32 32" className="size-8 shrink-0">
        <rect width="32" height="32" rx="8" fill="#F7CFC0" />
        <path d="M16 25.2 7.6 17.4A5.1 5.1 0 0 1 14.8 10l1.2 1.3 1.2-1.3a5.1 5.1 0 0 1 7.2 7.4L16 25.2Z" fill="#2E7D7D" />
        <path d="M16 11.3 17.2 10a5.1 5.1 0 0 1 7.2 7.4L16 25.2V11.3Z" fill="#E25B3F" />
        <circle cx="12.3" cy="15.2" r="1.1" fill="#1B4F4F" />
        <circle cx="19.7" cy="15.2" r="1.1" fill="#1B4F4F" />
      </svg>
      <span className={`font-heading text-xl font-semibold tracking-tight ${wordmarkClass}`}>
        Care<span className="text-coral">Connect</span>
      </span>
    </a>
  );
}
