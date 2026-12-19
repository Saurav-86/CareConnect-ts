import { useState } from "react";
import { Link } from "react-router-dom";
import { PageContainer } from "../../components/layout";
import { Card, Eyebrow, SectionToggle } from "../../components/ui";
import type { CareSection } from "../../components/ui";

const checks = [
  { number: "01", title: "Identity", detail: "Date of birth and PAN details" },
  { number: "02", title: "Documents", detail: "Citizenship, PAN certificate and photo" },
  { number: "03", title: "Care section", detail: "A separate decision for each section" },
];

export default function LandingPage() {
  const [activeSection, setActiveSection] = useState<CareSection>("ELDERLY");

  return (
    <>
      <section className="bg-page py-10 sm:py-12 lg:py-10">
        <PageContainer className="grid items-center gap-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(330px,0.9fr)] lg:gap-12">
          <div className="min-w-0">
            <Eyebrow>Caregiver verification <span className="px-1">/</span> Nepal</Eyebrow>
            <h1 className="mt-4 max-w-[760px] font-heading text-[2.15rem] font-semibold leading-[1.08] tracking-[-0.035em] text-primary sm:text-5xl lg:text-[3.1rem]">
              Elderly care &amp; babysitting, booked with trust.
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-6 text-muted sm:text-base sm:leading-7">
              CareConnect brings families and caregivers in Nepal together, starting with identity checks and a manual review of caregiver documents.
            </p>
            <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
              <Link to="/register" className="inline-flex min-h-11 w-full items-center justify-center rounded-lg border border-primary bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-[#143e3e] sm:w-auto">
                Create an account
              </Link>
              <Link to="/about" className="inline-flex min-h-11 items-center justify-center gap-2 px-3 text-sm font-semibold text-primary hover:text-teal">
                Learn about CareConnect <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </div>

          <aside className="rounded-[10px] bg-primary p-6 text-white sm:p-7">
            <Eyebrow className="text-peach">The CareConnect standard</Eyebrow>
            <h2 className="mt-2 font-heading text-2xl font-semibold">What gets checked</h2>
            <ol className="mt-3 divide-y divide-white/15">
              {checks.map((check) => (
                <li key={check.number} className="grid grid-cols-[2rem_1fr] gap-2 py-3.5">
                  <span className="text-xs font-semibold text-peach">{check.number}</span>
                  <div>
                    <h3 className="text-sm font-semibold">{check.title}</h3>
                    <p className="mt-1 text-xs leading-5 text-white/75 sm:text-sm">{check.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </aside>
        </PageContainer>
      </section>

      <section className="bg-white py-6 sm:py-7">
        <PageContainer className="grid gap-3 lg:grid-cols-[minmax(270px,0.7fr)_minmax(0,1.4fr)] lg:items-center lg:gap-10">
          <div>
            <Eyebrow>Trust &amp; safety</Eyebrow>
            <h2 className="mt-1 font-heading text-2xl font-semibold leading-tight text-primary sm:text-[1.6rem]">Verification comes first.</h2>
          </div>
          <div className="text-sm leading-6 text-ink">
            <p>
              Caregivers submit identity documents before applying to Elderly Care, Babysitting, or both. The review team checks each application manually, and each section gets its own decision.
            </p>
            <p className="mt-2 text-xs leading-5 text-muted">
              A Qualified badge reflects reviewed qualification evidence. It is not a guarantee of care outcomes.
            </p>
          </div>
        </PageContainer>
      </section>

      <section className="bg-page py-6 sm:py-7">
        <PageContainer>
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <h2 className="font-heading text-2xl font-semibold leading-tight text-primary sm:text-[1.6rem]">
              Two care sections. One review standard.
            </h2>
            <SectionToggle value={activeSection} onChange={setActiveSection} />
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <Card className="border-[#bcd4d4] p-4">
              <Eyebrow>01 <span className="px-1">/</span> Elderly Care</Eyebrow>
              <p className="mt-1.5 text-sm text-ink">Support for older adults and their daily routines.</p>
            </Card>
            <Card className="border-[#f2c5b8] p-4">
              <Eyebrow className="text-coral-ink">02 <span className="px-1">/</span> Babysitting</Eyebrow>
              <p className="mt-1.5 text-sm text-ink">Care and supervision for children when families need support.</p>
            </Card>
          </div>
        </PageContainer>
      </section>
    </>
  );
}
