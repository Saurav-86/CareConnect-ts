import { PageContainer } from "../../components/layout";
import { Card, DarkCallout, Eyebrow } from "../../components/ui";

const principles = [
  {
    number: "01",
    title: "Identity comes first",
    description: "Caregivers submit a date of birth, PAN number and supporting identity documents.",
  },
  {
    number: "02",
    title: "Decisions are section-specific",
    description: "An approval for one care section is not an approval for the other.",
  },
  {
    number: "03",
    title: "Qualifications are distinct",
    description: "When evidence of a qualification is reviewed and accepted, the relevant section can display a Qualified badge.",
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-full bg-page py-8 sm:py-10">
      <PageContainer>
        <section className="grid gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(300px,0.8fr)] lg:items-start lg:gap-10">
          <div className="min-w-0">
            <Eyebrow>About CareConnect</Eyebrow>
            <h1 className="mt-4 max-w-3xl font-heading text-4xl font-semibold leading-[1.13] tracking-[-0.03em] text-primary sm:text-5xl">
              A clearer way to find care in Nepal.
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-6 text-muted sm:text-base sm:leading-7">
              CareConnect is built for families looking for elderly care or babysitting, and for caregivers who want to show what they bring to the work.
            </p>
          </div>
          <DarkCallout eyebrow="Our approach" className="lg:mt-0">
            <h2 className="font-heading text-xl font-semibold leading-snug text-white sm:text-2xl">Start with what can be checked.</h2>
            <p className="mt-2">We separate identity review from qualifications and communicate the result for each care section.</p>
          </DarkCallout>
        </section>

        <Card className="mt-6 p-4 sm:mt-7 sm:px-5 sm:py-3">
          <ol>
            {principles.map((principle, index) => (
              <li
                key={principle.number}
                className={`grid gap-2 py-4 sm:grid-cols-[2rem_minmax(190px,0.65fr)_minmax(0,1.7fr)] sm:items-start sm:gap-3 ${
                  index < principles.length - 1 ? "border-b border-border" : ""
                }`}
              >
                <span className="text-xs font-bold text-teal">{principle.number}</span>
                <h2 className="text-sm font-semibold text-primary">{principle.title}</h2>
                <p className="text-sm leading-6 text-muted">{principle.description}</p>
              </li>
            ))}
          </ol>
        </Card>
      </PageContainer>
    </div>
  );
}
