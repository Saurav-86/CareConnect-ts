import type { Role } from "../../types/api";

type AccountRole = Extract<Role, "CUSTOMER" | "VENDOR">;

export function RoleChoice({
  value,
  onChange,
  legend = "I am joining as",
}: {
  value: AccountRole;
  onChange: (role: AccountRole) => void;
  legend?: string;
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-semibold text-ink">{legend}</legend>
      <div className="grid grid-cols-2 gap-3">
        <label className={`flex min-h-12 cursor-pointer items-center gap-2 rounded-lg border px-3 text-sm font-medium ${value === "CUSTOMER" ? "border-teal bg-page text-primary" : "border-border bg-white text-ink"}`}>
          <input
            type="radio"
            name="account-role"
            value="CUSTOMER"
            checked={value === "CUSTOMER"}
            onChange={() => onChange("CUSTOMER")}
          />
          Customer
        </label>
        <label className={`flex min-h-12 cursor-pointer items-center gap-2 rounded-lg border px-3 text-sm font-medium ${value === "VENDOR" ? "border-teal bg-page text-primary" : "border-border bg-white text-ink"}`}>
          <input
            type="radio"
            name="account-role"
            value="VENDOR"
            checked={value === "VENDOR"}
            onChange={() => onChange("VENDOR")}
          />
          Caregiver
        </label>
      </div>
    </fieldset>
  );
}
