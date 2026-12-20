import { Button } from "../ui";
import type { Role } from "../../types/api";
import { RoleChoice } from "./RoleChoice";

type AccountRole = Extract<Role, "CUSTOMER" | "VENDOR">;

export function GoogleRoleStep({
  role,
  onRoleChange,
  onSubmit,
  onCancel,
  loading,
  error,
}: {
  role: AccountRole;
  onRoleChange: (role: AccountRole) => void;
  onSubmit: () => void;
  onCancel: () => void;
  loading: boolean;
  error: string | null;
}) {
  return (
    <section aria-labelledby="google-role-heading">
      <h2 id="google-role-heading" className="font-heading text-2xl font-semibold text-primary">
        Choose your account type
      </h2>
      <p className="mt-2 text-sm leading-6 text-muted">
        Google doesn’t provide a CareConnect role. Choose how you’ll use CareConnect to finish creating your account.
      </p>
      {error && <p role="alert" className="mt-4 rounded-lg bg-[#fff1ed] p-3 text-sm font-medium text-coral-ink">{error}</p>}
      <div className="mt-5 space-y-4">
        <RoleChoice value={role} onChange={onRoleChange} legend="Continue as" />
        <Button type="button" loading={loading} onClick={onSubmit}>Continue</Button>
        <button type="button" className="ml-3 min-h-11 px-2 text-sm font-semibold text-teal" onClick={onCancel} disabled={loading}>
          Back
        </button>
      </div>
    </section>
  );
}
