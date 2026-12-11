import type { Metadata } from "next";
import Image from "next/image";

export const metadata: Metadata = {
  title: "MoneyFactor — The Real Math Behind Every Money Decision",
  description:
    "MoneyFactor builds financial decision engines that help consumers compare credit cards, leases, home costs, and other major financial choices using transparent math.",
  alternates: {
    canonical: "https://moneyfactor.io",
  },
};

const futureEngines = [
  {
    name: "LeaseFactor",
    description: "Auto lease math, money factor, residuals, and lease deal quality.",
  },
  {
    name: "HomeFactor",
    description:
      "True cost of homeownership, including taxes, insurance, maintenance, and utilities.",
  },
  {
    name: "InsuranceFactor / LoanFactor",
    description: "Future finance decision engines for high-stakes comparison shopping.",
  },
];

export default function MoneyFactorLandingPage() {
  return (
    <main className="min-h-screen bg-[#f5f8fb] text-navy">
      <section className="mx-auto w-full max-w-5xl px-5 py-10 sm:px-8 sm:py-14">
        <header className="rounded-lg border border-blue-gray/70 bg-white shadow-soft">
          <div className="border-b border-blue-gray/70 px-5 py-5 sm:px-8">
            <Image
              src="/brand/moneyfactor-logo.svg"
              alt="MoneyFactor"
              width={2069}
              height={346}
              className="h-auto w-56 max-w-full sm:w-64"
            />
          </div>
          <div className="px-5 py-10 sm:px-8 sm:py-14">
            <p className="text-sm font-bold uppercase tracking-[0.22em] text-accent-ink">
              Parent company
            </p>
            <h1 className="mt-4 max-w-4xl text-4xl font-semibold leading-tight sm:text-6xl">
              The Real Math Behind Every Money Decision
            </h1>
            <p className="mt-6 max-w-3xl text-lg font-medium leading-8 text-mid-navy/80">
              MoneyFactor builds financial decision engines that help consumers compare credit
              cards, leases, home costs, and other major financial choices using transparent math
              and practical recommendations.
            </p>
          </div>
        </header>

        <div className="mt-6 grid gap-5">
          <section className="rounded-lg border border-blue-gray/70 bg-white p-5 shadow-soft sm:p-7">
            <div className="mb-4 h-1.5 w-14 rounded-full bg-accent" />
            <h2 className="text-2xl font-semibold">What MoneyFactor Does</h2>
            <ul className="mt-5 grid gap-3 text-sm font-medium leading-7 text-mid-navy/80">
              {[
                "Builds decision engines for confusing financial choices.",
                "Uses conservative math, clear tradeoffs, and structured scoring.",
                "Focuses on financial decisions where consumers are often overwhelmed by marketing or unclear pricing.",
              ].map((item) => (
                <li key={item} className="flex gap-3 rounded-md border border-blue-gray/70 bg-[#f8fafc] p-4">
                  <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="overflow-hidden rounded-lg border border-blue-gray/70 bg-white shadow-soft">
            <div className="bg-navy p-5 text-white sm:p-7">
              <p className="text-sm font-bold uppercase tracking-[0.22em] text-accent-bright">
                Active vertical
              </p>
              <h2 className="mt-3 text-3xl font-semibold">BestCardsForMe</h2>
              <p className="mt-4 max-w-3xl text-sm font-medium leading-7 text-blue-gray">
                Credit card comparison and recommendation engine focused on premium cards,
                annual-fee math, rewards value, and realistic usage.
              </p>
            </div>
            <div className="p-5 sm:p-7">
              <a
                href="https://bestcardsforme.com"
                className="focus-ring inline-flex rounded-md bg-navy px-5 py-3 text-sm font-bold text-white transition hover:bg-mid-navy"
              >
                Visit BestCardsForMe
              </a>
            </div>
            <div className="border-t border-blue-gray/70 bg-[#f8fafc] p-5 sm:p-7">
              <h3 className="text-xl font-semibold">Which credit card is best for you?</h3>
              <p className="mt-3 max-w-3xl text-sm font-medium leading-7 text-mid-navy/80">
                BestCardsForMe is MoneyFactor's active credit card decision engine. It helps
                consumers compare premium cards, annual fees, rewards value, and realistic benefit
                usage to find the card that actually fits their spending and travel habits.
              </p>
              <a
                href="https://bestcardsforme.com"
                className="focus-ring mt-4 inline-flex rounded-md border border-navy px-5 py-3 text-sm font-bold text-navy transition hover:bg-navy hover:text-white"
              >
                Find your best card →
              </a>
            </div>
          </section>

          <section className="rounded-lg border border-blue-gray/70 bg-white p-5 shadow-soft sm:p-7">
            <div className="mb-4 h-1.5 w-14 rounded-full bg-accent" />
            <h2 className="text-2xl font-semibold">Future Engines</h2>
            <p className="mt-3 text-sm font-medium leading-7 text-mid-navy/75">
              These are planned future verticals, not active products yet.
            </p>
            <div className="mt-5 grid gap-4 md:grid-cols-3">
              {futureEngines.map((engine) => (
                <article
                  key={engine.name}
                  className="rounded-md border border-blue-gray/70 bg-[#f8fafc] p-4"
                >
                  <h3 className="text-lg font-semibold">{engine.name}</h3>
                  <p className="mt-2 text-sm font-medium leading-6 text-mid-navy/75">
                    {engine.description}
                  </p>
                </article>
              ))}
            </div>
          </section>

          <section className="rounded-lg border border-blue-gray/70 bg-white p-5 shadow-soft sm:p-7">
            <div className="mb-4 h-1.5 w-14 rounded-full bg-accent" />
            <h2 className="text-2xl font-semibold">Trust & methodology</h2>
            <p className="mt-3 text-sm font-medium leading-7 text-mid-navy/75">
              MoneyFactor uses conservative assumptions, realistic benefit capture, and transparent
              tradeoffs instead of headline marketing value.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              {[
                ["Methodology", "https://bestcardsforme.com/methodology"],
                ["How We Review", "https://bestcardsforme.com/how-we-review-credit-cards"],
                ["Affiliate Disclosure", "https://bestcardsforme.com/affiliate-disclosure"],
                ["About MoneyFactor", "https://bestcardsforme.com/about"],
              ].map(([label, href]) => (
                <a
                  key={href}
                  href={href}
                  className="focus-ring rounded-md border border-blue-gray bg-[#f8fafc] px-4 py-2 text-sm font-bold text-mid-navy transition hover:border-navy hover:text-navy"
                >
                  {label}
                </a>
              ))}
            </div>
          </section>

          <section className="rounded-lg border border-blue-gray/70 bg-white p-5 shadow-soft sm:p-7">
            <div className="mb-4 h-1.5 w-14 rounded-full bg-accent" />
            <h2 className="text-2xl font-semibold">Contact</h2>
            <p className="mt-3 text-sm font-medium leading-7 text-mid-navy/75">
              For editorial, partnership, or company inquiries, email{" "}
              <a
                href="mailto:tim@moneyfactor.io"
                className="font-bold text-navy underline decoration-accent/70 underline-offset-4 transition hover:text-mid-navy"
              >
                tim@moneyfactor.io
              </a>
              .
            </p>
          </section>
        </div>
      </section>
    </main>
  );
}
