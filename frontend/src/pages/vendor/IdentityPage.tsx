import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Button, Card, Eyebrow, Field } from "../../components/ui";
import { VerificationShell } from "../../components/layout";
import { createProfile } from "../../lib/api/vendor";
import { ApiError } from "../../lib/api/client";
import { getPanNumberError, isAtLeast18, latestEligibleDate } from "../../utils/caregiverValidation";

export default function IdentityPage() {
  const navigate = useNavigate();
  const [panNumber, setPanNumber] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [panError, setPanError] = useState<string | null>(null);
  const [dateError, setDateError] = useState<string | null>(null);
  const [requestError, setRequestError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    const nextPanError = getPanNumberError(panNumber);
    const nextDateError = !dateOfBirth
      ? "Enter your date of birth."
      : !isAtLeast18(dateOfBirth)
        ? "You must be at least 18 years old to apply as a caregiver."
        : null;
    setPanError(nextPanError);
    setDateError(nextDateError);
    setRequestError(null);
    if (nextPanError || nextDateError) return;

    setSubmitting(true);
    try {
      await createProfile({ panNumber, dateOfBirth });
      navigate("/caregiver/verification/documents");
    } catch (error) {
      if (error instanceof ApiError && (error.status === 409 || error.code === "CONFLICT")) {
        const message = "This PAN number is already registered to another account. Contact support if you think this is an error.";
        setPanError(message);
      } else {
        setRequestError(error instanceof Error ? error.message : "We couldn't save your identity details. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <VerificationShell
      currentStep={1}
      note="Your identity details are used to verify your caregiver application. Your date of birth must show that you are at least 18."
    >
      <Card>
        <Eyebrow>Step 1 <span className="px-1">/</span> Identity</Eyebrow>
        <h1 className="mt-2 font-heading text-2xl font-semibold text-primary">Your identity details</h1>
        <p className="mt-2 text-sm leading-6 text-muted">Enter the date of birth and PAN number shown on your identity documents.</p>
        {requestError && <p role="alert" className="mt-4 rounded-lg bg-[#fff1ed] p-3 text-sm font-medium text-coral-ink">{requestError}</p>}
        <form className="mt-5 space-y-4" onSubmit={submit} noValidate>
          <Field
            id="caregiver-date-of-birth"
            label="Date of birth"
            type="date"
            autoComplete="bday"
            max={latestEligibleDate()}
            required
            value={dateOfBirth}
            error={dateError ?? undefined}
            onChange={(event) => {
              setDateOfBirth(event.currentTarget.value);
              setDateError(null);
              setRequestError(null);
            }}
          />
          <Field
            id="caregiver-pan-number"
            label="PAN number"
            inputMode="numeric"
            autoComplete="off"
            maxLength={9}
            pattern="[0-9]{9}"
            helperText="Enter the 9-digit number shown on your PAN card."
            required
            value={panNumber}
            error={panError ?? undefined}
            onChange={(event) => {
              setPanNumber(event.currentTarget.value);
              setPanError(null);
              setRequestError(null);
            }}
          />
          <Button type="submit" loading={submitting}>Save and continue</Button>
        </form>
      </Card>
    </VerificationShell>
  );
}
