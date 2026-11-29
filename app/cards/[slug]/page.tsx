import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Disclaimer } from "@/components/Disclaimer";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { JsonLd } from "@/components/JsonLd";
import { LeadCaptureForm } from "@/components/LeadCaptureForm";
import { CardPageAnalytics } from "@/components/analytics/CardPageAnalytics";
import { CardReviewActions } from "@/components/analytics/CardReviewActions";
import { ProductProfileLayout } from "@/components/platform/ProductProfileLayout";
import { articles } from "@/data/articles";
import { getLoungePolicy } from "@/data/loungePolicies";
import { authorizedUsersText, freeGuestsText, guestFeeText, visitsText } from "@/lib/loungeFormat";
import {
  getAllCreditCardProfileSlugs,
  getCreditCardProfileBySlug,
} from "@/data/creditCardProfiles";
import { describeScoreWeights } from "@/lib/cardProfileBuilder";
import issuerSources from "@/quality/issuer-sources.json";
import { absoluteUrl } from "@/lib/site";
import { buildCardProfileStructuredData } from "@/lib/structuredData";
import type { ProductProfileSection } from "@/components/platform/ProductProfileLayout";
import type { CreditCardProfile, FactStatus } from "@/types/creditCardProfile";

type CardDetailsPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

function formatAnnualFee(annualFee: number) {
  return annualFee === 0 ? "$0" : `$${annualFee}`;
}

function parseIsoDate(value: string) {
  const [year, month, day] = value.split("-").map(Number);

  return new Date(year, month - 1, day);
}

function formatReviewedLabel(reviewedAt: string) {
  const month = new Intl.DateTimeFormat("en", { month: "long", year: "numeric" }).format(
    parseIsoDate(reviewedAt),
  );

  return `Reviewed & updated ${month}`;
}

function formatCheckedDate(checkedAt: string) {
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(
    parseIsoDate(checkedAt),
  );
}

type IssuerSourceEntry = {
  issuerUrl: string;
  discontinued?: boolean;
  secondary: { publisher: string; url: string; checkedAt: string; covers: string }[];
};

const factStatusLabels: Record<FactStatus, string> = {
  verified: "Verified",
  changed: "Changed",
  unverified: "Not yet verified",
  discontinued: "Discontinued",
};

// Article deks are written in inline markdown; related-article cards render plain text.
function stripInlineMarkdown(text: string) {
  return text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1");
}

function getRelatedArticleItems(profile: CreditCardProfile) {
  return profile.relatedArticleSlugs
    .map((slug) => articles.find((article) => article.slug === slug))
    .filter((article): article is NonNullable<typeof article> => Boolean(article))
    .map((article) => ({
      title: article.title,
      href: `/articles/${article.slug}`,
      // The short meta description, not the full dek: deks run up to ~130 words and
      // repeated on every card page that links the article they made card pages
      // largely copies of article intros.
      dek: article.metaDescription ?? stripInlineMarkdown(article.dek),
      label: article.category,
    }));
}

function getScorecard(profile: CreditCardProfile) {
  if (profile.scoreStatus === "withheld") return undefined;

  return {
    title: "Scored for credit-card fit",
    summary: profile.scoringCategory
      ? `MoneyFactor scores weigh realistic rewards, fee defensibility, travel utility, everyday usefulness, and how easy the card is to manage. ${describeScoreWeights(
          profile.scoringCategory,
        )}`
      : "MoneyFactor scores weigh realistic rewards, fee defensibility, travel utility, everyday usefulness, and how easy the card is to manage.",
    overallScore: profile.moneyFactorScores.overall,
    metrics: [
      { label: "Rewards Value", value: profile.moneyFactorScores.rewardsValue },
      { label: "Fee Justification", value: profile.moneyFactorScores.feeJustification },
      { label: "Travel Utility", value: profile.moneyFactorScores.travelUtility },
      { label: "Everyday Use", value: profile.moneyFactorScores.everydayUse },
      { label: "Beginner Friendliness", value: profile.moneyFactorScores.beginnerFriendliness },
    ],
  };
}


// Lounge guest rules from data/loungePolicies.ts (issuer-verified claims); "not published" when the issuer page is silent.
function getLoungeSection(profile: CreditCardProfile): ProductProfileSection | undefined {
  const policy = getLoungePolicy(profile.slug);
  if (!policy) return undefined;
  return {
    title: "Lounge access and guests",
    body: policy.summary,
    items: policy.networks.map((access) =>
      [
        `${access.name}: free guests ${freeGuestsText(access)}; extra guest ${guestFeeText(access)}; visits ${visitsText(access)}; authorized users ${authorizedUsersText(access)}.`,
        ...access.restrictions.map((restriction) => restriction.text),
      ].join(" "),
    ),
    links: [
      {
        href: "/credit-card-lounge-access",
        label: "Compare lounge guest costs",
        description: "Guest rules for the Reserve, Platinum and Venture X side by side, with a calculator for your party.",
      },
    ],
    footnotes: [`Checked against ${policy.issuer} pages on ${formatCheckedDate(policy.verifiedAt)}. ${policy.caveats.join(" ")}`],
  };
}

function getProfileSections(profile: CreditCardProfile): ProductProfileSection[] {
  const credits: ProductProfileSection = {
    title: "Credits and perks",
    body: profile.creditsSummary,
    items: [profile.travelPerks, profile.transferPartners],
  };
  const fit: ProductProfileSection[] = [
    { title: "Who should get it", items: profile.recommendedUserTypes },
    { title: "Who should skip it", items: profile.skipIf },
  ];

  const lounge = getLoungeSection(profile);

  // Hand-written premium profiles have no value model or fact-check record, but show
  // every registry-verified section they carry (earn rates, overstatements,
  // alternatives, sources) so the page is not a thin copy of its siblings.
  if (!profile.factCheck) {
    return [
      { title: "Rewards summary", body: profile.rewardsSummary },
      ...(profile.earnRates?.length ? [{ title: "Earn rates", items: profile.earnRates }] : []),
      credits,
      ...(lounge ? [lounge] : []),
      ...(profile.marketingOverstates?.length
        ? [{ title: "What the marketing overstates", items: profile.marketingOverstates }]
        : []),
      ...fit,
      ...getAlternativesSection(profile),
      ...getSourcesSection(profile),
    ];
  }

  const sections: ProductProfileSection[] = [];

  if (profile.factCheck.flags.some((flag) => flag.status === "discontinued")) {
    sections.push({
      title: "Profile status: retired",
      body: "This profile records a discontinued product. It is closed to new applications.",
    });
  } else if (profile.scoreStatus === "withheld") {
    sections.push({
      title: "Profile status: under re-review",
      body: "This card changed materially and we have not yet verified the replacement terms, so we are not publishing a score or value estimate. The facts we could confirm are below.",
    });
  }

  sections.push(
    { title: "Rewards summary", body: profile.rewardsSummary },
    { title: "Earn rates", items: profile.earnRates },
  );

  if (profile.valueAnalysis) {
    sections.push({
      title: "Year-2 value math",
      body: profile.valueAnalysis.summary,
      rows: profile.valueAnalysis.lines,
      footnotes: [
        profile.valueAnalysis.breakEven,
        ...(profile.valueAnalysis.alternateValuation ? [profile.valueAnalysis.alternateValuation] : []),
      ],
    });
    sections.push({ title: "Assumptions behind the math", items: profile.valueAnalysis.assumptions });
  }

  sections.push(credits);
  if (lounge) sections.push(lounge);

  if (profile.marketingOverstates?.length) {
    sections.push({ title: "What the marketing overstates", items: profile.marketingOverstates });
  }

  sections.push(...fit);
  sections.push(...getAlternativesSection(profile));

  sections.push({
    title: "Fact check",
    body: `Checked ${formatCheckedDate(profile.factCheck.checkedAt)}. ${profile.factCheck.method}`,
    items: profile.factCheck.flags.map((flag) => `${factStatusLabels[flag.status]}: ${flag.note}`),
  });

  sections.push(...getSourcesSection(profile));

  return sections;
}

function getAlternativesSection(profile: CreditCardProfile): ProductProfileSection[] {
  const alternatives = (profile.alternatives ?? [])
    .map((alternative) => ({ alternative, target: getCreditCardProfileBySlug(alternative.slug) }))
    .filter((entry): entry is { alternative: typeof entry.alternative; target: CreditCardProfile } =>
      Boolean(entry.target),
    );
  if (alternatives.length === 0) return [];

  return [
    {
      title: "Alternatives to compare",
      links: alternatives.map(({ alternative, target }) => ({
        href: `/cards/${target.slug}`,
        label: `${target.cardName} (${formatAnnualFee(target.annualFee)} annual fee)`,
        description: alternative.reason,
      })),
    },
  ];
}

function getIssuerSources(profile: CreditCardProfile) {
  return (issuerSources.cards as Record<string, IssuerSourceEntry>)[profile.slug];
}

function getSourcesSection(profile: CreditCardProfile): ProductProfileSection[] {
  const sources = getIssuerSources(profile);
  if (!sources) return [];

  return [
    {
      title: "Sources",
      links: [
        {
          href: sources.issuerUrl,
          label: `${profile.issuer} official card page`,
          description: sources.discontinued
            ? "Product discontinued; the issuer page may describe its replacement."
            : "Primary source for current terms. Our automated check of this page runs weekly.",
        },
        ...sources.secondary.map((source) => ({
          href: source.url,
          label: source.publisher,
          description: `Checked ${formatCheckedDate(source.checkedAt)}: ${source.covers}.`,
        })),
      ],
    },
  ];
}

export function generateStaticParams() {
  return getAllCreditCardProfileSlugs().map((slug) => ({
    slug,
  }));
}

export async function generateMetadata({ params }: CardDetailsPageProps): Promise<Metadata> {
  const { slug } = await params;
  const profile = getCreditCardProfileBySlug(slug);

  return {
    title: profile
      ? `${profile.cardName} Review | BestCardsForMe by MoneyFactor`
      : "Card Review | BestCardsForMe",
    description: profile
      ? profile.metaDescription ||
        `MoneyFactor profile for ${profile.cardName}, including annual fee, best fit, rewards, perks, who should get it, and who should skip it.`
      : "BestCardsForMe honest credit card review.",
    alternates: profile
      ? {
          canonical: absoluteUrl(`/cards/${profile.slug}`),
        }
      : undefined,
  };
}

export default async function CardDetailsPage({ params }: CardDetailsPageProps) {
  const { slug } = await params;
  const profile = getCreditCardProfileBySlug(slug);

  if (!profile) notFound();

  const issuerPage = getIssuerSources(profile);
  const retired = issuerPage?.discontinued === true;
  const termsStatus = profile.factCheck
    ? `Checked ${formatCheckedDate(profile.factCheck.checkedAt)}; verify before applying`
    : "Verify before applying";

  return (
    <main className="min-h-screen">
      <JsonLd data={buildCardProfileStructuredData(profile)} />
      <CardPageAnalytics cardId={profile.slug} />
      <Header />
      <ProductProfileLayout
        backHref="/cards"
        backLabel="Back to card profiles"
        eyebrow="BestCardsForMe Honest Review"
        title={profile.cardName}
        subtitle={`${profile.issuer} credit card profile built around realistic annual value, fee math, and user fit.`}
        meta={[
          { label: "Issuer", value: profile.issuer },
          { label: "Annual fee", value: profile.annualFeeNote || formatAnnualFee(profile.annualFee) },
          { label: "Best for", value: profile.bestFor },
          {
            label: "Terms status",
            value: retired ? "Closed to new applications" : termsStatus,
          },
        ]}
        reviewedLabel={formatReviewedLabel(profile.reviewedAt)}
        scorecard={getScorecard(profile)}
        sections={getProfileSections(profile)}
        recommendationCta={retired ? undefined : {
          productName: profile.cardName,
          whyWeLikeIt: profile.bestFor,
          annualFee: formatAnnualFee(profile.annualFee),
          bestFor: profile.bestFor,
          href: profile.affiliateUrlPlaceholder,
          buttonLabel: "Check current terms →",
        }}
        relatedArticles={getRelatedArticleItems(profile)}
        sidebar={
          retired ? (
            <aside
              id="issuer-terms"
              className="w-full rounded-lg border border-blue-gray/70 bg-white p-5 shadow-soft lg:sticky lg:top-5"
            >
              <h2 className="text-xl font-semibold text-navy">Retired card</h2>
              <p className="mt-2 text-sm leading-6 text-mid-navy/70">
                This profile documents a historical product that is closed to new applications.
              </p>
            </aside>
          ) : (
            <aside className="w-full overflow-hidden rounded-lg border border-blue-gray/70 bg-white shadow-soft lg:sticky lg:top-5">
              <div className="bg-navy p-5 text-white">
                <p className="text-sm font-bold uppercase tracking-[0.2em] text-accent-bright">Next step</p>
                <h2 className="mt-2 text-2xl font-semibold">Verify terms before applying</h2>
                <p className="mt-3 text-sm leading-6 text-blue-gray">
                  Offers, fees, credits, and eligibility rules can change. Treat issuer terms as the
                  source of truth before any application decision.
                </p>
              </div>

              <div className="grid gap-3 p-5">
                <div className="rounded-md border border-accent/50 bg-accent/10 p-4">
                  <p className="text-sm font-semibold text-navy">Profile decision checks</p>
                  <ul className="mt-3 space-y-2 text-sm leading-6 text-mid-navy/75">
                    <li>Annual fee clears realistic usage</li>
                    <li>Perks match your travel or spending pattern</li>
                    <li>Drawbacks are visible before you apply</li>
                  </ul>
                </div>

                <CardReviewActions cardId={profile.slug} affiliateSlug={profile.slug} />

                <div id="issuer-terms" className="rounded-md border border-blue-gray/70 bg-[#f5f8fb] p-4">
                  <p className="text-sm font-semibold text-navy">Issuer terms</p>
                  <p className="mt-2 text-sm leading-6 text-mid-navy/70">
                    We don&apos;t take applications. Rates, fees, credits and the current welcome
                    offer are set by {profile.issuer}; confirm them on the issuer&apos;s page before
                    you apply.
                  </p>
                  {issuerPage ? (
                    <a
                      href={issuerPage.issuerUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-block text-sm font-semibold text-accent-ink underline underline-offset-2 hover:text-navy"
                    >
                      Official {profile.cardName} page ↗
                    </a>
                  ) : null}
                </div>

                <div id="offer-updates" className="rounded-md border border-blue-gray/70 bg-[#f5f8fb] p-4">
                  <p className="text-sm font-semibold text-navy">Offer updates</p>
                  <p className="mt-2 text-sm leading-6 text-mid-navy/70">
                    Join the offer-watch list for this card. We use this request to understand which
                    reviews readers want kept closest to current public terms.
                  </p>
                  <div className="mt-4">
                    <LeadCaptureForm
                      sourcePage="card_detail"
                      sourceCard={profile.slug}
                      inputId={`${profile.slug}-offer-email`}
                      buttonLabel="Get offer updates"
                      successMessage={`You're on the offer-watch list for ${profile.cardName}.`}
                      variant="light"
                    />
                  </div>
                </div>
              </div>
            </aside>
          )
        }
      >
        <Disclaimer />
      </ProductProfileLayout>
      <Footer />
    </main>
  );
}
