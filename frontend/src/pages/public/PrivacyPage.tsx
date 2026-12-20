import { PageContainer } from "../../components/layout";
import { Card, Eyebrow } from "../../components/ui";

const sections = [
  {
    id: "who-we-are",
    number: "01",
    title: "Who we are",
    content: (
      <p>
        CareConnect is operated by Saurav Adhikari, as a final year project
        (module CS6P05NP) at Informatics College Pokhara (London Metropolitan
        University). Contact: saurav.adhikari.a242icp.edu.np
      </p>
    ),
  },
  {
    id: "information-we-collect",
    number: "02",
    title: "Information we collect",
    content: (
      <>
        <h3 className="font-semibold text-primary">For all users</h3>
        <ul className="mt-1 list-disc space-y-1 pl-5">
          <li>Name, email address, phone number and address, provided when you register.</li>
          <li>Your password, which we store only in hashed form, never as plain text.</li>
          <li>If you sign in with Google: your name, email address and Google account ID. We do not receive your Google password.</li>
          <li>Messages you send through the Contact form.</li>
        </ul>
        <h3 className="mt-3 font-semibold text-primary">For caregivers (additional)</h3>
        <ul className="mt-1 list-disc space-y-1 pl-5">
          <li>Date of birth, to confirm you are 18 or older.</li>
          <li>Your PAN (Permanent Account Number).</li>
          <li>Identity and qualification documents you upload (JPG, PNG or PDF, up to 5 MB each).</li>
          <li>The sections you apply to (Elderly Care, Babysitting), and the outcome of each application, including any rejection or revocation reason.</li>
        </ul>
        <h3 className="mt-3 font-semibold text-primary">Collected automatically</h3>
        <ul className="mt-1 list-disc pl-5">
          <li>The backend does not currently log browser type or request-level server logs. This section will be updated if logging is added later.</li>
        </ul>
      </>
    ),
  },
  {
    id: "how-we-use-your-information",
    number: "03",
    title: "How we use your information",
    content: (
      <>
        <ul className="list-disc space-y-1 pl-5">
          <li>To create and secure your account.</li>
          <li>To verify caregivers before they can offer services. This is the main reason we collect identity documents and PAN.</li>
          <li>To respond to your messages and support requests.</li>
          <li>To keep the platform safe, prevent fraud and enforce our rules.</li>
          <li>To meet legal obligations.</li>
        </ul>
        <p className="mt-3">We do not sell your personal information, and we do not use it for advertising.</p>
      </>
    ),
  },
  {
    id: "who-can-see-your-information",
    number: "04",
    title: "Who can see your information",
    content: (
      <ul className="list-disc space-y-1 pl-5">
        <li>Administrators can view caregiver details and documents, but only to carry out verification. Documents are served only to signed-in, authorized users and are not available through public links. PAN is masked by default in the admin view.</li>
        <li>Other users cannot see your identity documents or PAN. (This will be updated when public profiles and bookings are added in Increment 2.)</li>
        <li>Service providers: Google (for sign-in). The application currently runs locally during development; a hosting and database provider will be named here once the project is deployed.</li>
        <li>Authorities, if the law requires us to disclose information.</li>
      </ul>
    ),
  },
  {
    id: "sensitive-information-and-documents",
    number: "05",
    title: "Sensitive information and documents",
    content: (
      <p>
        Identity documents and PAN are sensitive. We limit access to
        administrators, keep them only as long as needed for verification and
        legal purposes, and do not use them for anything else.
      </p>
    ),
  },
  {
    id: "how-long-we-keep-your-information",
    number: "06",
    title: "How long we keep your information",
    content: (
      <ul className="list-disc space-y-1 pl-5">
        <li>Account information: while your account is active.</li>
        <li>Verification documents: kept while your caregiver account is active, and deleted within 30 days of account closure.</li>
        <li>Contact messages: kept for 12 months.</li>
      </ul>
    ),
  },
  {
    id: "security",
    number: "07",
    title: "Security",
    content: (
      <p>
        We protect your data with hashed passwords, authenticated access to
        uploaded files, role-based access controls and encrypted connections
        (HTTPS) in production. No system is completely secure, so we cannot
        guarantee absolute security.
      </p>
    ),
  },
  {
    id: "your-rights",
    number: "08",
    title: "Your rights",
    content: (
      <>
        <p>You can ask us to:</p>
        <ul className="mt-1 list-disc space-y-1 pl-5">
          <li>access the personal information we hold about you,</li>
          <li>correct inaccurate information,</li>
          <li>delete your account and data, subject to legal retention requirements,</li>
          <li>withdraw your consent where we rely on it.</li>
        </ul>
        <p className="mt-3">
          To make a request, contact us at saurav.adhikari.a242icp.edu.np. We
          will respond within 14 days.
        </p>
      </>
    ),
  },
  {
    id: "children",
    number: "09",
    title: "Children",
    content: (
      <p>
        CareConnect accounts are for adults (18+). Caregivers must be at least
        18. Families use the platform to arrange care for children, but we do
        not knowingly collect information directly from anyone under 18. (How
        information about care recipients is handled will be documented when
        bookings are built in Increment 2.)
      </p>
    ),
  },
  {
    id: "cookies-and-local-storage",
    number: "10",
    title: "Cookies and local storage",
    content: (
      <p>
        We use browser local storage only to keep you signed in (storing your
        login token). We do not use advertising or tracking cookies. Storing
        the login token in local storage is simpler to implement but carries a
        known security trade-off (it could be read by malicious script if the
        site were compromised by a cross-site scripting attack); this is a
        documented and accepted risk for this project&apos;s current scope.
      </p>
    ),
  },
  {
    id: "changes-to-this-policy",
    number: "11",
    title: "Changes to this policy",
    content: (
      <p>
        We may update this policy. When we do, we will change the &quot;Last
        updated&quot; date and, for significant changes, notify you.
      </p>
    ),
  },
  {
    id: "contact",
    number: "12",
    title: "Contact",
    content: <p>saurav.adhikari.a242icp.edu.np · Pokhara, Nepal</p>,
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
            <p className="pb-3 text-sm leading-6 text-muted">
              <strong>Last updated: 20 December 2026</strong>
            </p>
            <p className="pb-3 text-sm leading-6 text-ink">
              CareConnect is a web marketplace that connects families in Nepal
              with verified caregivers for elderly care and babysitting. This
              policy explains what personal information we collect, why we
              collect it, and the choices you have.
            </p>
            <div className="divide-y divide-border">
              {sections.map((section) => (
                <section key={section.id} id={section.id} className="scroll-mt-6 py-3.5">
                  <h2 className="font-heading text-lg font-semibold text-primary">
                    {section.number.replace(/^0/, "")}. {section.title}
                  </h2>
                  <div className="mt-1 text-sm leading-6 text-ink">{section.content}</div>
                </section>
              ))}
            </div>
          </Card>
        </div>
      </PageContainer>
    </div>
  );
}
