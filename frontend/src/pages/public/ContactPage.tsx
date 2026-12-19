import { useState, type FormEvent } from "react";
import { Button, Card, DarkCallout, Eyebrow, Field } from "../../components/ui";
import { PageContainer } from "../../components/layout";
import { sendContactMessage } from "../../lib/api/pages";
import { ApiError } from "../../lib/api/client";

type ContactForm = {
  name: string;
  email: string;
  subject: string;
  message: string;
};

const initialForm: ContactForm = { name: "", email: "", subject: "", message: "" };

export default function ContactPage() {
  const [form, setForm] = useState<ContactForm>(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const updateField = (field: keyof ContactForm, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    setError(null);
    setSuccess(false);
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError(null);
    setSuccess(false);
    try {
      await sendContactMessage({
        name: form.name.trim(),
        email: form.email.trim(),
        message: `Subject: ${form.subject.trim()}\n\n${form.message.trim()}`,
      });
      setSuccess(true);
      setForm(initialForm);
    } catch (requestError) {
      setError(requestError instanceof ApiError ? requestError.message : "We couldn’t send your message. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-full bg-page py-8 sm:py-10">
      <PageContainer className="grid gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(390px,1fr)] lg:gap-10">
        <section className="min-w-0">
          <Eyebrow>Contact us</Eyebrow>
          <h1 className="mt-4 font-heading text-4xl font-semibold leading-tight tracking-[-0.03em] text-primary sm:text-5xl">
            How can I get help?
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-6 text-muted sm:text-base sm:leading-7">
            Ask about an account, caregiver verification, or privacy. Please don’t include citizenship documents, PAN details, or other sensitive information in your message.
          </p>
          <DarkCallout eyebrow="Immediate safety" className="mt-5">
            If someone is in immediate danger, contact local emergency services. This form is not monitored for emergencies.
          </DarkCallout>
        </section>

        <Card className="min-w-0 p-5 sm:p-6">
          <h2 className="font-heading text-2xl font-semibold text-primary">Send a message</h2>
          {success && (
            <p role="status" className="mt-4 rounded-lg bg-[#e2f0ed] p-3 text-sm font-medium text-primary">
              Your message has been sent.
            </p>
          )}
          {error && (
            <p role="alert" className="mt-4 rounded-lg bg-[#fff1ed] p-3 text-sm font-medium text-coral-ink">
              {error}
            </p>
          )}
          <form className="mt-3 space-y-3" onSubmit={submit}>
            <Field
              id="contact-name"
              label="Full name"
              autoComplete="name"
              required
              maxLength={100}
              value={form.name}
              onChange={(event) => updateField("name", event.currentTarget.value)}
            />
            <Field
              id="contact-email"
              label="Email address"
              type="email"
              autoComplete="email"
              required
              value={form.email}
              onChange={(event) => updateField("email", event.currentTarget.value)}
            />
            <Field
              id="contact-subject"
              label="Subject"
              required
              maxLength={100}
              value={form.subject}
              onChange={(event) => updateField("subject", event.currentTarget.value)}
            />
            <Field
              id="contact-message"
              as="textarea"
              label="Message"
              required
              maxLength={1889}
              value={form.message}
              onChange={(event) => updateField("message", event.currentTarget.value)}
            />
            <Button type="submit" loading={submitting}>Send message</Button>
          </form>
        </Card>
      </PageContainer>
    </div>
  );
}
