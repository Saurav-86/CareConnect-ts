import { PageContainer } from "../../components/layout";
import { Card, Eyebrow } from "../../components/ui";

const sections = [
  {
    id: "information-we-collect",
    number: "01",
    title: "Information we collect",
    content: "Account details include your name, email, account role, and any phone number or address you provide. Caregiver applications include date of birth, PAN, citizenship documentation, a photo, and any qualification evidence you choose to provide.",
  },
  {
    id: "how-we-use-information",
    number: "02",
    title: "How we use information",
    content: "We use account information to manage access and application information to review identity, eligibility, and qualifications for each care section.",
  },
  {
    id: "who-can-access-it",
    number: "03",
    title: "Who can access it",
    content: "Your PAN, date of birth, and submitted documents are visible only to you and verification admins. Admins use them to review caregiver applications. Application results are separate from the documents used in the review.",
  },
  {
    id: "your-privacy-choices",
    number: "04",
    title: "Your privacy choices",
    content: "Use Contact Us to ask about access to, correction of, or deletion of your personal information. Do not attach identity documents to a support message.",
  },
];

export default function PrivacyPage() {
  return (
    <div className="min-h-full bg-page py-8 sm:py-10">
      <PageContainer>
        <Eyebrow>CareConnect <span className="px-1">/</span> Privacy</Eyebrow>
        <h1 className="mt-4 font-heading text-4xl font-semibold leading-tight tracking-[-0.03em] text-primary sm:text-5xl">
          Privacy Policy
        </h1>

        <div className="mt-5 grid gap-4 lg:grid-cols-[230px_minmax(0,1fr)] lg:items-start lg:gap-5">
          <nav aria-label="On this page" className="min-w-0 rounded-[10px] border border-border bg-white p-3 lg:sticky lg:top-5 lg:p-4">
            <p className="hidden px-1 pb-2 text-xs font-semibold text-primary lg:block">On this page</p>
            <ol className="flex gap-2 overflow-x-auto lg:block lg:space-y-1">
              {sections.map((section) => (
                <li key={section.id} className="shrink-0 lg:shrink">
                  <a
                    href={`#${section.id}`}
                    className="inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-md px-2 text-xs font-semibold text-teal hover:bg-page focus-visible:outline-teal lg:w-full"
                  >
                    <span>{section.number}</span>
                    <span>{section.title}</span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <Card className="min-w-0 p-4 sm:px-5 sm:py-4">
            <p className="pb-3 text-sm leading-6 text-muted">
              This draft describes the information used for accounts and caregiver verification in Increment 1.
            </p>
            <div className="divide-y divide-border">
              {sections.map((section) => (
                <section key={section.id} id={section.id} className="scroll-mt-6 py-3.5">
                  <h2 className="font-heading text-lg font-semibold text-primary">{section.title}</h2>
                  <p className="mt-1 text-sm leading-6 text-ink">{section.content}</p>
                </section>
              ))}
            </div>
          </Card>
        </div>
      </PageContainer>
    </div>
  );
}
