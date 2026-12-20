import { useId, type ChangeEvent } from "react";

export type UploadState = "empty" | "uploading" | "uploaded" | "error";

type FileUploadRowProps = {
  label: string;
  helperText: string;
  state?: UploadState;
  fileName?: string;
  error?: string;
  accept?: string;
  disabled?: boolean;
  onFileChange: (file: File) => void;
};

export function FileUploadRow({
  label,
  helperText,
  state = "empty",
  fileName,
  error,
  accept = ".jpg,.jpeg,.png,.pdf",
  disabled = false,
  onFileChange,
}: FileUploadRowProps) {
  const inputId = useId();
  const onChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    if (file) onFileChange(file);
    event.currentTarget.value = "";
  };
  const mark = state === "uploaded" ? "✓" : state === "uploading" ? "…" : "↑";

  return (
    <div className={`flex min-w-0 flex-col gap-3 rounded-lg border bg-white p-3 sm:flex-row sm:items-center sm:justify-between ${error || state === "error" ? "border-coral" : "border-border"}`}>
      <span aria-hidden="true" className="hidden size-10 shrink-0 items-center justify-center rounded-lg bg-page font-semibold text-primary sm:inline-flex">{mark}</span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-ink" title={fileName || label}>{label}</p>
        <p className="break-words text-xs text-muted">{fileName || helperText}</p>
        {error && <p role="alert" className="mt-1 text-xs font-medium text-coral-ink">{error}</p>}
      </div>
      <input id={inputId} type="file" accept={accept} className="sr-only" disabled={disabled} onChange={onChange} />
      <label
        htmlFor={inputId}
        aria-disabled={disabled}
        className={`inline-flex min-h-11 items-center justify-center rounded-lg px-3 text-sm font-semibold text-teal ${
          disabled ? "cursor-not-allowed opacity-55" : "cursor-pointer hover:bg-page focus-within:outline focus-within:outline-2 focus-within:outline-teal"
        }`}
      >
        {state === "uploading" ? "Uploading…" : state === "uploaded" ? "Replace" : "Choose file"}
      </label>
    </div>
  );
}
