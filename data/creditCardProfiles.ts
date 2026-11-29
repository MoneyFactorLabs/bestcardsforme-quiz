import { cardProfileSpecs } from "@/data/cardProfileSpecs";
import { cards } from "@/data/cards";
import { buildCardProfile } from "@/lib/cardProfileBuilder";
import { assertValidCardProfiles } from "@/lib/cardProfileValidation";
import type { CreditCardProfile } from "@/types/creditCardProfile";

// Hand-written premium profiles were last reviewed when they were published.
const HANDWRITTEN_REVIEWED_AT = "2026-04-28";

const handwrittenProfiles: CreditCardProfile[] = [
  {
    slug: "chase-sapphire-reserve",
    cardName: "Chase Sapphire Reserve",
    issuer: "Chase",
    annualFee: 795,
    bestFor: "Frequent travelers who use travel credits, lounges, and Chase Ultimate Rewards strategically",
    rewardsSummary:
      "Best for travel and dining households that redeem Chase Ultimate Rewards through transfer partners or high-value travel redemptions.",
    creditsSummary:
      "The $300 annual travel credit is the easiest value to capture. The rest need a specific booking path: up to $500 a year for The Edit prepaid hotel bookings, up to $300 a year in dining credits at Sapphire Reserve Exclusive Tables restaurants, and up to $300 a year in StubHub/viagogo credits. Count those only if they match plans you already have.",
    earnRates: [
      "8x points on Chase Travel purchases",
      "4x points on flights and hotels booked direct",
      "3x points on dining",
      "1x on everything else",
    ],
    marketingOverstates: [
      "The $795 fee is pitched against more than $1,000 of credits, but only the $300 travel credit is easy to use in full; The Edit, Exclusive Tables and StubHub credits each work through one channel.",
      "The 8x rate applies only to bookings made through Chase Travel. Flights and hotels booked direct earn 4x.",
      "Points are worth what you redeem them for. We value Ultimate Rewards at 1.6¢ (our published methodology), not at a best-case transfer redemption.",
    ],
    alternatives: [
      { slug: "chase-sapphire-preferred", reason: "Ultimate Rewards points at a $95 fee, for travelers who don't need lounge access or the credit stack." },
      { slug: "capital-one-venture-x", reason: "Lounge access and a $300 Capital One Travel credit at a $395 fee, if you're willing to book through Capital One's portal." },
      { slug: "amex-platinum", reason: "Wider lounge access, including Centurion Lounges, at $895: worth it only if you use its hotel and lifestyle credits." },
    ],
    travelPerks:
      "Strong travel protections, airport lounge access, and premium Chase travel benefits for households that fly regularly.",
    transferPartners:
      "Chase Ultimate Rewards airline and hotel partners, including United, Southwest, Hyatt, British Airways, Air Canada, and others.",
    recommendedUserTypes: [
      "Frequent travelers who fly at least several times per year",
      "Households willing to track credits and redeem points strategically",
      "Chase ecosystem users who value travel protections and lounge access",
    ],
    skipIf: [
      "You travel rarely",
      "You prefer simple cash back",
      "You will not track credits or use airport lounges",
    ],
    moneyFactorScores: {
      rewardsValue: 8,
      feeJustification: 7,
      travelUtility: 9,
      everydayUse: 7,
      beginnerFriendliness: 4,
      overall: 7.6,
    },
    reviewedAt: HANDWRITTEN_REVIEWED_AT,
    affiliateStatus: "placeholder",
    affiliateUrlPlaceholder: "/go/chase-sapphire-reserve",
    relatedArticleSlugs: [
      "amex-gold-vs-chase-sapphire-reserve-2026",
      "is-chase-sapphire-reserve-worth-it-2026",
      "is-chase-sapphire-preferred-best-95-travel-card-2026",
      "is-amex-platinum-worth-it-2026",
      "is-capital-one-venture-x-worth-it-2026",
      "best-second-credit-card-for-premium-card-owners-2026",
      "multiple-premium-credit-cards-vs-one-2026",
    ],
  },
  {
    slug: "chase-sapphire-preferred",
    cardName: "Chase Sapphire Preferred",
    issuer: "Chase",
    annualFee: 95,
    bestFor: "Moderate travelers who want flexible points without a premium annual fee",
    rewardsSummary:
      "A balanced transferable-points card for dining, travel, and everyday households that want upside without a high fee.",
    creditsSummary:
      "Lower-fee value comes mostly from rewards and travel protections rather than a large credit stack.",
    travelPerks:
      "Useful travel protections and Chase transfer-partner access, but no meaningful premium lounge footprint.",
    transferPartners:
      "Chase Ultimate Rewards airline and hotel partners, including Hyatt, United, Southwest, British Airways, and Air Canada.",
    recommendedUserTypes: [
      "Moderate travelers who want flexible points",
      "Users building a Chase points strategy",
      "Households that want an easier downgrade path from Sapphire Reserve",
    ],
    skipIf: [
      "You need premium airport lounge access",
      "You want the simplest flat-rate cash-back setup",
      "You will not use travel points at all",
    ],
    moneyFactorScores: {
      rewardsValue: 7,
      feeJustification: 9,
      travelUtility: 7,
      everydayUse: 8,
      beginnerFriendliness: 8,
      overall: 7.8,
    },
    reviewedAt: HANDWRITTEN_REVIEWED_AT,
    affiliateStatus: "placeholder",
    affiliateUrlPlaceholder: "/go/chase-sapphire-preferred",
    relatedArticleSlugs: [
      "is-chase-sapphire-preferred-best-95-travel-card-2026",
      "is-chase-sapphire-reserve-worth-it-2026",
      "is-capital-one-venture-x-worth-it-2026",
    ],
  },
  {
    slug: "amex-platinum",
    cardName: "American Express Platinum",
    issuer: "American Express",
    annualFee: 895,
    bestFor: "Frequent travelers who can use Centurion Lounge access and multiple lifestyle credits",
    rewardsSummary:
      "Strong on flights and prepaid hotel bookings through Amex Travel, but weak for most everyday spending categories.",
    creditsSummary:
      "The stated credits add up to $2,219 a year at face value: up to $600 in hotel credits on prepaid Fine Hotels + Resorts or The Hotel Collection bookings, up to $400 in Resy restaurant credits, up to $300 in digital entertainment credits, up to $300 in lululemon credits, up to $219 for CLEAR+, up to $200 in airline incidental fee credits and up to $200 in Uber Cash. Each is tied to one merchant or booking channel, so most households capture well under half.",
    earnRates: [
      "5x points on flights booked directly with airlines or with Amex Travel",
      "No dining or grocery bonus: use another card for everyday spending",
    ],
    marketingOverstates: [
      "The credit total is real only if you already spend with all seven merchants and booking channels; the $600 hotel credit, the largest, applies only to prepaid Fine Hotels + Resorts or The Hotel Collection stays.",
      "Delta Sky Club access is 10 visits a Medallion Year, only when flying a same-day Delta flight, and not on Delta Main Basic fares.",
      "Centurion Lounge guests cost $50 each ($30 for children aged 2 through 17) unless you spend $75,000 in a calendar year.",
    ],
    alternatives: [
      { slug: "capital-one-venture-x", reason: "Lounge access for you and two guests at a $395 fee, with a simpler $300 travel credit." },
      { slug: "chase-sapphire-reserve", reason: "Earns on dining and direct-booked hotels as well as flights, at a $795 fee." },
      { slug: "amex-gold", reason: "Keeps Membership Rewards earning on restaurants and U.S. supermarkets at $325, without lounge access." },
    ],
    travelPerks:
      "Centurion Lounge access, Priority Pass access, hotel status, premium travel credits, and travel-service benefits.",
    transferPartners:
      "American Express Membership Rewards airline and hotel partners, including Delta, British Airways, Air Canada, ANA, Hilton, Marriott, and others.",
    recommendedUserTypes: [
      "Frequent flyers who value Centurion Lounge access",
      "Households already using Amex lifestyle partners",
      "Travel optimizers comfortable managing a high-fee card",
    ],
    skipIf: [
      "You travel only occasionally",
      "You dislike tracking monthly or partner-specific credits",
      "You want one card for strong grocery and dining rewards",
    ],
    moneyFactorScores: {
      rewardsValue: 7,
      feeJustification: 6,
      travelUtility: 10,
      everydayUse: 4,
      beginnerFriendliness: 3,
      overall: 7.0,
    },
    reviewedAt: HANDWRITTEN_REVIEWED_AT,
    affiliateStatus: "placeholder",
    affiliateUrlPlaceholder: "/go/amex-platinum",
    relatedArticleSlugs: [
      "capital-one-venture-x-vs-amex-platinum-2026",
      "is-amex-platinum-worth-it-2026",
      "is-chase-sapphire-reserve-worth-it-2026",
      "is-capital-one-venture-x-worth-it-2026",
      "best-second-credit-card-for-premium-card-owners-2026",
      "multiple-premium-credit-cards-vs-one-2026",
    ],
  },
  {
    slug: "capital-one-venture-x",
    cardName: "Capital One Venture X",
    issuer: "Capital One",
    annualFee: 395,
    bestFor: "Travelers who want premium perks at a lower effective fee than ultra-premium cards",
    rewardsSummary:
      "Simple base earning and transferable miles make it easier to use than many premium competitors.",
    creditsSummary:
      "Two benefits carry the fee: a $300 annual credit for bookings through Capital One Travel, and 10,000 bonus miles every account anniversary (about $140 at our published 1.4¢ per mile). Together they exceed the $395 fee only if you use the whole credit, which means booking through Capital One's portal.",
    travelPerks:
      "Complimentary lounge access for the cardholder and two guests at 1,300+ lounges, including Capital One Lounges and the Partner Lounge Network; Priority Pass access requires enrollment. The fee is lower than Sapphire Reserve's or Amex Platinum's.",
    earnRates: [
      "2 miles per dollar on every purchase",
      "Higher rates on Capital One Travel bookings are not counted in our math",
    ],
    marketingOverstates: [
      "The $300 credit applies only to bookings made through Capital One Travel; book direct and it goes unused.",
      "2 miles per dollar beats a 2% card only when miles go to travel or transfer partners; redeemed as cash, it is no better than one.",
      "Lounge access is described for primary cardholders; check the issuer's current rules before counting on it for authorized users.",
    ],
    alternatives: [
      { slug: "chase-sapphire-reserve", reason: "Higher earn rates on dining and direct-booked travel, at twice the fee." },
      { slug: "amex-platinum", reason: "The most lounge networks, including Centurion Lounges, if you'll use its credit stack at $895." },
      { slug: "citi-double-cash", reason: "The same 2% headline rate with no fee, if you won't use the travel credit or lounges." },
    ],
    transferPartners:
      "Capital One airline and hotel partners, including Air Canada, British Airways, Turkish Airlines, Flying Blue, Wyndham, and others.",
    recommendedUserTypes: [
      "Travelers who want premium value without the highest annual fees",
      "Users comfortable with Capital One Travel portal credits",
      "Households that like simple everyday earning",
    ],
    skipIf: [
      "You dislike portal bookings",
      "You rarely travel",
      "You want a richer set of domestic airline transfer options",
    ],
    moneyFactorScores: {
      rewardsValue: 8,
      feeJustification: 8,
      travelUtility: 8,
      everydayUse: 8,
      beginnerFriendliness: 7,
      overall: 8.0,
    },
    reviewedAt: HANDWRITTEN_REVIEWED_AT,
    affiliateStatus: "placeholder",
    affiliateUrlPlaceholder: "/go/capital-one-venture-x",
    relatedArticleSlugs: [
      "capital-one-venture-x-vs-amex-platinum-2026",
      "is-capital-one-venture-x-worth-it-2026",
      "is-chase-sapphire-preferred-best-95-travel-card-2026",
      "is-chase-sapphire-reserve-worth-it-2026",
      "hilton-aspire-vs-marriott-bonvoy-brilliant-2026",
    ],
  },
  {
    slug: "hilton-aspire",
    cardName: "Hilton Honors Aspire",
    issuer: "American Express",
    annualFee: 550,
    bestFor: "Hilton loyalists who can use hotel credits, premium status, and annual travel benefits",
    rewardsSummary:
      "Best value comes from Hilton stays and Hilton-specific benefits rather than general everyday spending.",
    creditsSummary:
      "Credits and certificates can offset the fee for loyal Hilton travelers, but they require planning and brand fit.",
    travelPerks:
      "Hilton-focused premium hotel benefits, potential resort value, and status-driven upgrades for loyal users.",
    transferPartners:
      "Hilton Honors ecosystem. Transferable-bank partner strategy is not the main reason to hold this card.",
    recommendedUserTypes: [
      "Households with predictable Hilton stays",
      "Travelers who value hotel status and property credits",
      "Users who can plan around annual hotel benefits",
    ],
    skipIf: [
      "You are not loyal to Hilton",
      "You want flexible rewards across hotel brands",
      "You dislike managing hotel credits and certificates",
    ],
    moneyFactorScores: {
      rewardsValue: 7,
      feeJustification: 7,
      travelUtility: 8,
      everydayUse: 4,
      beginnerFriendliness: 5,
      overall: 6.8,
    },
    reviewedAt: HANDWRITTEN_REVIEWED_AT,
    affiliateStatus: "placeholder",
    affiliateUrlPlaceholder: "/go/hilton-aspire",
    relatedArticleSlugs: [
      "is-hilton-honors-aspire-worth-it-2026",
      "hilton-aspire-vs-marriott-bonvoy-brilliant-2026",
      "is-marriott-bonvoy-brilliant-worth-it-2026",
    ],
  },
  {
    slug: "marriott-bonvoy-brilliant",
    cardName: "Marriott Bonvoy Brilliant",
    issuer: "American Express",
    annualFee: 650,
    bestFor: "Marriott loyalists who can use premium hotel credits, status, and annual night value",
    rewardsSummary:
      "Most compelling for Marriott-heavy travelers, not as a general-purpose rewards card.",
    creditsSummary:
      "Hotel credits and annual-night-style value can be meaningful, but only if the household already stays with Marriott.",
    travelPerks:
      "Premium Marriott status, hotel-related credits, and property benefits for brand-loyal travelers.",
    transferPartners:
      "Marriott Bonvoy ecosystem. Flexible transfer value is secondary to Marriott-specific hotel utility.",
    recommendedUserTypes: [
      "Marriott loyalists with regular paid stays",
      "Travelers who value hotel status and premium property treatment",
      "Households that can reliably use annual hotel benefits",
    ],
    skipIf: [
      "You are not loyal to Marriott",
      "You want simple cash-like rewards",
      "You do not want to plan around hotel certificates or credits",
    ],
    moneyFactorScores: {
      rewardsValue: 6,
      feeJustification: 6,
      travelUtility: 8,
      everydayUse: 4,
      beginnerFriendliness: 4,
      overall: 6.3,
    },
    reviewedAt: HANDWRITTEN_REVIEWED_AT,
    affiliateStatus: "placeholder",
    affiliateUrlPlaceholder: "/go/marriott-bonvoy-brilliant",
    relatedArticleSlugs: [
      "is-marriott-bonvoy-brilliant-worth-it-2026",
      "hilton-aspire-vs-marriott-bonvoy-brilliant-2026",
      "is-hilton-honors-aspire-worth-it-2026",
    ],
  },
  {
    slug: "amex-gold",
    cardName: "American Express Gold",
    issuer: "American Express",
    annualFee: 325,
    bestFor: "Households with heavy dining and grocery spend who can use food-related credits",
    rewardsSummary:
      "High grocery and dining earning can create strong value for households that redeem Membership Rewards well.",
    creditsSummary:
      "Four food credits total $424 a year at face value: up to $120 in dining credits, up to $120 in Uber Cash, up to $100 in Resy credits and up to $84 in Dunkin' credits. They beat the $325 fee only when they replace spending you were already going to make at those merchants.",
    earnRates: [
      "4x points at restaurants worldwide, on up to $50,000 a year",
      "4x points at U.S. supermarkets, on up to $25,000 a year",
      "Other purchases earn less: pair it with a 2% card for everything else",
    ],
    marketingOverstates: [
      "The $424 of credits is tied to four specific merchants and programs; a household that doesn't use Uber, Resy or Dunkin' captures a fraction of it.",
      "4x stops at $50,000 a year at restaurants and $25,000 a year at U.S. supermarkets.",
      "Points beat cash only if you redeem them well. We value Membership Rewards at 1.7¢ (our published methodology); as plain cash back they are worth less.",
    ],
    alternatives: [
      { slug: "blue-cash-preferred", reason: "Cash back on U.S. supermarket spending, if you'd rather not manage points." },
      { slug: "chase-sapphire-preferred", reason: "A $95-fee transferable-points card, if you don't want to track food credits." },
      { slug: "citi-double-cash", reason: "Flat 2% on everything: the usual partner for Gold's non-bonus spending." },
    ],
    travelPerks:
      "Not a lounge card; travel value comes mainly from Membership Rewards transfer partners.",
    transferPartners:
      "American Express Membership Rewards airline and hotel partners, including Delta, British Airways, Air Canada, ANA, Hilton, Marriott, and others.",
    recommendedUserTypes: [
      "High grocery-spend households",
      "Dining-heavy users who value transferable points",
      "Travel optimizers who do not need lounge access from this card",
    ],
    skipIf: [
      "You want airport lounge access",
      "You prefer simple cash back",
      "You will not use food-related credits or transfer partners",
    ],
    moneyFactorScores: {
      rewardsValue: 9,
      feeJustification: 8,
      travelUtility: 5,
      everydayUse: 9,
      beginnerFriendliness: 6,
      overall: 7.8,
    },
    reviewedAt: HANDWRITTEN_REVIEWED_AT,
    affiliateStatus: "placeholder",
    affiliateUrlPlaceholder: "/go/amex-gold",
    relatedArticleSlugs: [
      "amex-gold-vs-chase-sapphire-reserve-2026",
      "best-grocery-credit-card-high-spend-households-2026",
      "credit-card-strategy-200k-400k-household-income-2026",
      "best-second-credit-card-for-premium-card-owners-2026",
    ],
  },
];

export const creditCardProfiles: CreditCardProfile[] = [
  ...handwrittenProfiles,
  ...cardProfileSpecs.map(buildCardProfile),
];

// Fails the build if any profile ships placeholder copy, broken links,
// incoherent scores, or a fee that disagrees with the quiz card data.
assertValidCardProfiles(creditCardProfiles, cards);

export function getCreditCardProfileBySlug(slug: string) {
  return creditCardProfiles.find((profile) => profile.slug === slug);
}

export function getAllCreditCardProfileSlugs() {
  const slugs = new Set<string>([
    ...creditCardProfiles.map((profile) => profile.slug),
    ...cards.map((card) => card.id),
  ]);

  return Array.from(slugs);
}
