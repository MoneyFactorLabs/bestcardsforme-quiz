"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Disclaimer } from "@/components/Disclaimer";
import { EmailCapture } from "@/components/EmailCapture";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { LandingHero } from "@/components/LandingHero";
import { OwnedCardQuestion } from "@/components/OwnedCardQuestion";
import { PopularNonFitCards } from "@/components/PopularNonFitCards";
import { ProgressBar } from "@/components/ProgressBar";
import { ProfileSummary } from "@/components/ProfileSummary";
import { QuizQuestion } from "@/components/QuizQuestion";
import { ResultsCard } from "@/components/ResultsCard";
import { ShortlistAtAGlance } from "@/components/ShortlistAtAGlance";
import { cards } from "@/data/cards";
import { quizQuestions } from "@/data/questions";
import { compareOwnedPortfolio } from "@/lib/ownedPortfolio";
import { trackEvent } from "@/lib/analyticsClient";
import {
  getPopularNonFits,
  getProfileSummary,
  getRecommendations,
} from "@/lib/recommendationEngine";
import type { QuizAnswers } from "@/types/quiz";

type Screen = "landing" | "quiz" | "results";

export function HomeQuiz() {
  const [screen, setScreen] = useState<Screen>("landing");
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Partial<QuizAnswers>>({});
  const resultsHeading = useRef<HTMLHeadingElement>(null);
  const pendingAdvance = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(pendingAdvance.current), []);

  // Each screen opens at its own top: otherwise a phone lands mid-page (e.g. on the
  // email form below the results) wherever the previous screen was scrolled to.
  useEffect(() => {
    if (screen === "landing") return;
    document.getElementById(screen === "quiz" ? "quiz" : "results")?.scrollIntoView({ block: "start" });
    if (screen === "results") resultsHeading.current?.focus({ preventScroll: true });
  }, [screen]);

  const [ownedCardIds, setOwnedCardIds] = useState<string[]>([]);
  const [hasUnlistedCard, setHasUnlistedCard] = useState(false);
  const portfolio = screen === "results" ? compareOwnedPortfolio(answers as QuizAnswers, ownedCardIds, hasUnlistedCard) : null;
  const isOwnershipStep = currentQuestionIndex === quizQuestions.length;
  const currentQuestion = quizQuestions[currentQuestionIndex];
  const selectedValue = answers[currentQuestion?.id];

  const recommendations = useMemo(() => {
    if (screen !== "results") return [];
    return getRecommendations(answers as QuizAnswers, ownedCardIds);
  }, [answers, ownedCardIds, screen]);

  const popularNonFits = useMemo(() => {
    if (screen !== "results") return [];
    return getPopularNonFits(answers as QuizAnswers, ownedCardIds);
  }, [answers, ownedCardIds, screen]);

  const profileSummary = useMemo(() => {
    if (screen !== "results") return null;
    return getProfileSummary(answers as QuizAnswers);
  }, [answers, screen]);

  function handleStart() {
    setScreen("quiz");
  }

  function handleSelect(value: string) {
    const nextAnswers = {
      ...answers,
      [currentQuestion.id]: value,
    };

    setAnswers(nextAnswers);

    window.clearTimeout(pendingAdvance.current);
    pendingAdvance.current = window.setTimeout(() => {
      pendingAdvance.current = undefined;
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }, 120);
  }

  function handleComplete(selectedIds: string[], unlisted: boolean) {
    setOwnedCardIds(selectedIds);
    setHasUnlistedCard(unlisted);
    const completedAnswers = answers as QuizAnswers;
    const topRecommendations = getRecommendations(completedAnswers, selectedIds);

    trackEvent({
      eventName: "quiz_completed",
      sourcePage: "quiz",
      metadata: {
        main_goal: completedAnswers.mainGoal,
        annual_fee_comfort: completedAnswers.annualFeeComfort,
        monthly_spend: completedAnswers.monthlySpend,
        top_category: completedAnswers.topCategory,
        travel_frequency: completedAnswers.travelFrequency,
        top_cards: topRecommendations.map((recommendation) => recommendation.card.id),
        used_owned_card_selector: selectedIds.length > 0 || unlisted,
      },
    });
    setScreen("results");
  }

  function handleBack() {
    window.clearTimeout(pendingAdvance.current);
    pendingAdvance.current = undefined;
    if (currentQuestionIndex === 0) {
      setScreen("landing");
      return;
    }

    setCurrentQuestionIndex((index) => Math.max(0, index - 1));
  }

  function handleRestart() {
    setAnswers({});
    setOwnedCardIds([]);
    setHasUnlistedCard(false);
    setCurrentQuestionIndex(0);
    setScreen("landing");
  }

  return (
    <main className="min-h-screen">
      <Header />

      {screen === "landing" && <LandingHero onStart={handleStart} />}

      {screen === "quiz" && (
        <section id="quiz" className="relative scroll-mt-6 bg-surface px-4 pb-12 pt-6 sm:px-8 sm:pb-16 sm:pt-10">
          <div aria-hidden="true" className="absolute inset-x-0 top-0 h-36 bg-navy" />
          <div className="relative mx-auto w-full max-w-3xl">
          <p className="mb-4 text-sm font-semibold text-accent-bright">Card fit quiz · about 2 minutes</p>
          <div className="rounded-2xl border border-line bg-white p-5 shadow-soft sm:p-9">
            <ProgressBar currentStep={currentQuestionIndex + 1} totalSteps={quizQuestions.length + 1} />
            <div className="mt-8">
              {isOwnershipStep ? (
                <OwnedCardQuestion
                  selectedIds={ownedCardIds}
                  onChange={setOwnedCardIds}
                  hasUnlistedCard={hasUnlistedCard}
                  onUnlistedChange={setHasUnlistedCard}
                  onContinue={handleComplete}
                />
              ) : (
                <QuizQuestion question={currentQuestion} selectedValue={selectedValue} onSelect={handleSelect} />
              )}
            </div>
            <div className="mt-8 flex flex-col-reverse gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={handleBack}
                className="focus-ring rounded-md px-1 py-2 text-left text-sm font-semibold text-mid-navy transition hover:text-navy"
              >
                ← Back
              </button>
              <p className="text-sm text-mid-navy/80 sm:text-right">No signup, no credit check. Answers stay in this session.</p>
            </div>
          </div>
          </div>
        </section>
      )}

      {screen === "results" && (
        <section id="results" className="scroll-mt-4">
          <div className="bg-navy text-white">
            <div className="mx-auto w-full max-w-6xl px-4 pb-8 pt-6 sm:px-8 sm:pb-10 sm:pt-10">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-accent-bright">Your personalized card shortlist</p>
                  <h1 ref={resultsHeading} tabIndex={-1} className="mt-2 max-w-3xl text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
                    Cards ranked for your actual spending life.
                  </h1>
                  {profileSummary ? (
                    <p className="mt-2 text-base text-blue-gray">
                      Read as a <span className="font-semibold text-white">{profileSummary.title.toLowerCase()}</span>. Values are estimates for
                      your answers, after each card&apos;s annual fee.
                    </p>
                  ) : null}
                </div>
                <button
                  type="button"
                  onClick={handleRestart}
                  className="focus-ring shrink-0 self-start rounded-md border border-white/30 px-5 py-3 text-sm font-bold text-white transition hover:border-white sm:self-auto"
                >
                  Restart quiz
                </button>
              </div>
              {recommendations.length > 0 && (
                <div className="mt-6">
                  <ShortlistAtAGlance recommendations={recommendations} />
                </div>
              )}
            </div>
          </div>

          <div className="bg-surface">
            <div className="mx-auto grid w-full max-w-6xl gap-5 px-4 py-8 sm:px-8 sm:py-10">
              {portfolio && portfolio.kind !== "skipped" && (
                <section className="rounded-xl border border-line bg-white p-5 text-navy">
                  <h2 className="font-semibold">Cards you already have</h2>
                  <p className="mt-1 text-sm">{cards.filter((card) => ownedCardIds.includes(card.id)).map((card) => card.name).join(", ")}</p>
                  {hasUnlistedCard && <p className="mt-1 text-sm">Includes an unlisted card.</p>}
                  <h3 className="mt-4 font-semibold">What a new card could add</h3>
                  {portfolio.kind === "unavailable" ? (
                    <p className="mt-1 text-sm">We don’t have enough comparable cash-back data for your cards or goal. The shortlist shows standalone estimates.</p>
                  ) : (
                    <>
                      {portfolio.additions.length > 0 ? (
                        <ul className="mt-2 space-y-1 text-sm">
                          {portfolio.additions.map(({ card, annualGain }) => (
                            <li key={card.id}>{card.name} could add about ${Math.round(annualGain / 5) * 5} per year after its fee.</li>
                          ))}
                        </ul>
                      ) : (
                        <p className="mt-1 text-sm">{portfolio.comparedCount > 0
                          ? "The cash-back cards we could compare add less than $25 per year under these assumptions."
                          : "There are no additional comparable cash-back cards within your fee preference."}</p>
                      )}
                      <p className="mt-2 text-sm">
                        Estimate based on ${portfolio.annualSpend.toLocaleString("en-US")} in annual purchases.
                        {answers.topCategory === "mixed" ? " Uses catch-all rates across purchases." : " Assumes 25% goes to your top category at eligible merchants and uses catch-all rates on the rest."}
                        {" "}Pays balances in full and uses cash redemptions. Excludes credits, perks, welcome offers, rotating categories, and portal rewards. Shortlist values below are standalone.
                      </p>
                    </>
                  )}
                </section>
              )}
              {recommendations.length === 0 && <p>You already own every card in our current recommendation catalog.</p>}
              {recommendations.map((recommendation, index) => (
                <ResultsCard key={recommendation.card.id} recommendation={recommendation} rank={index + 1} />
              ))}
            </div>
          </div>

          <div className="mx-auto grid w-full max-w-6xl gap-5 px-4 py-8 sm:px-8 sm:py-10">
            {profileSummary && <ProfileSummary profile={profileSummary} answers={answers as QuizAnswers} />}
            <PopularNonFitCards cards={popularNonFits} />
            <EmailCapture />
            <Disclaimer />
          </div>
        </section>
      )}

      <Footer />
    </main>
  );
}
