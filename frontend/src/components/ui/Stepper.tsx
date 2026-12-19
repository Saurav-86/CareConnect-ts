type Step = { label: string; href?: string };

export function Stepper({ steps, currentStep, className = "" }: { steps: Step[]; currentStep: number; className?: string }) {
  const progress = (currentStep / steps.length) * 100;
  return (
    <div className={className}>
      <p className="text-sm font-semibold text-primary">
        Step {currentStep} of {steps.length}: {steps[currentStep - 1]?.label}
      </p>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#e1e9e9]" role="progressbar" aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={currentStep}>
        <div className="h-full rounded-full bg-teal transition-[width]" style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
}
