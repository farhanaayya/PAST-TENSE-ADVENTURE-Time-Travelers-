import { useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Map,
  RotateCcw,
  Star,
  XCircle,
} from 'lucide-react';
import { BONUS_LEVEL_META, GAME_IMAGES, LEVELS_META } from '../data/levelsMeta';
import { LevelId, LevelRunSummary } from '../types/game';
import { getAchievementTier } from '../utils/shuffle';
import { soundEngine } from '../utils/sound';
import { GameImage } from './GameImage';

interface SummaryScreenProps {
  summary: LevelRunSummary;
  onReplay: () => void;
  onBackToMap: () => void;
  onNextLevel: (nextId: LevelId) => void;
}

export function SummaryScreen({
  summary,
  onReplay,
  onBackToMap,
  onNextLevel,
}: SummaryScreenProps) {
  const [showReview, setShowReview] = useState(false);

  const meta =
    summary.levelId === 'bonus'
      ? BONUS_LEVEL_META
      : LEVELS_META.find((l) => l.id === summary.levelId)!;

  const rank = getAchievementTier(summary.accuracy);
  const nextLevelId: LevelId | null =
    typeof summary.levelId === 'number' && summary.levelId < 7
      ? ((summary.levelId + 1) as LevelId)
      : null;

  const canProceedNext =
    nextLevelId !== null && (summary.passed || summary.newlyUnlockedNext);

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Main Report Card */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-100">
          <div>
            <p className="text-sm font-semibold text-sky-700">
              {meta.numberLabel} · {meta.title}
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              {summary.passed
                ? summary.levelId === 7
                  ? 'Chronos Guardian Defeated!'
                  : `${meta.machinePart} Repaired!`
                : 'Mission Complete — Keep Practicing!'}
            </h1>
            <p className="mt-2 text-sm text-slate-600 max-w-xl">{rank.summary}</p>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <div className="w-16 h-16 rounded-2xl overflow-hidden border border-slate-200 bg-amber-50">
              <GameImage
                src={summary.levelId === 7 && summary.passed ? GAME_IMAGES.hero : GAME_IMAGES.owl}
                alt="Mission companion celebration"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Stars + Metrics Row */}
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-medium text-slate-500">Accuracy</p>
            <p className="mt-1 text-2xl font-extrabold font-mono tabular-nums text-slate-900">
              {summary.accuracy}%
            </p>
            <p className="text-xs text-slate-500 font-mono tabular-nums">
              {summary.correctCount} / {summary.totalCount} right
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-medium text-slate-500">Mission Score</p>
            <p className="mt-1 text-2xl font-extrabold font-mono tabular-nums text-sky-700">
              +{summary.score}
            </p>
            <p className="text-xs text-slate-500">Points earned</p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-medium text-slate-500">Stars Earned</p>
            <div className="mt-1.5 flex items-center gap-1">
              {[1, 2, 3].map((n) => (
                <Star
                  key={n}
                  className={`w-6 h-6 ${
                    n <= summary.starsEarned
                      ? 'text-amber-500 fill-amber-500'
                      : 'text-slate-300'
                  }`}
                  aria-hidden="true"
                />
              ))}
            </div>
            <p className="text-xs text-slate-500 mt-1 font-mono tabular-nums">
              {summary.starsEarned} / 3 stars
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-medium text-slate-500">Best Streak</p>
            <p className="mt-1 text-2xl font-extrabold font-mono tabular-nums text-emerald-700">
              {summary.bestStreakInRun}x
            </p>
            <p className="text-xs text-slate-500">{rank.title}</p>
          </div>
        </div>

        {/* Newly Earned Badges */}
        {summary.newlyEarnedBadges.length > 0 && (
          <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50/70 p-4">
            <p className="text-sm font-bold text-amber-950 flex items-center gap-2 mb-2">
              <Award className="w-4 h-4 text-amber-600" aria-hidden="true" />
              <span>New Explorer Badges Unlocked!</span>
            </p>
            <div className="flex flex-wrap gap-3">
              {summary.newlyEarnedBadges.map((b) => (
                <div
                  key={b.id}
                  className="bg-white border border-amber-200 rounded-lg px-3.5 py-2 text-xs"
                >
                  <p className="font-bold text-slate-900">{b.title}</p>
                  <p className="text-slate-600">{b.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="mt-6 pt-6 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onBackToMap();
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-800 cursor-pointer"
          >
            <Map className="w-4 h-4 text-slate-600" aria-hidden="true" />
            <span>Adventure Map</span>
          </button>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onReplay();
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-sm font-semibold text-slate-900 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Play Again</span>
            </button>

            {canProceedNext && nextLevelId !== null && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onNextLevel(nextLevelId);
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold cursor-pointer"
              >
                <span>Next Mission (Level {nextLevelId})</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Expandable Answer Review */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setShowReview((prev) => !prev);
          }}
          className="w-full flex items-center justify-between text-left cursor-pointer"
        >
          <div>
            <h2 className="text-lg font-bold text-slate-900">Question-by-Question Review</h2>
            <p className="text-xs text-slate-600">
              Inspect every grammar rule and explanation from this run.
            </p>
          </div>
          {showReview ? (
            <ChevronUp className="w-5 h-5 text-slate-500" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-5 h-5 text-slate-500" aria-hidden="true" />
          )}
        </button>

        {showReview && (
          <div className="mt-5 space-y-3">
            {summary.results.map((r, idx) => (
              <div
                key={`${r.questionId}_${idx}`}
                className={`rounded-xl border p-4 text-sm ${
                  r.correct
                    ? 'bg-emerald-50/40 border-emerald-200'
                    : 'bg-amber-50/50 border-amber-200'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 font-bold text-slate-900">
                    {r.correct ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                    ) : (
                      <XCircle className="w-4 h-4 text-amber-600 shrink-0" aria-hidden="true" />
                    )}
                    <span>
                      #{idx + 1} · {r.label}
                    </span>
                  </div>
                  <span className="font-mono text-xs font-semibold text-slate-700">
                    +{r.pointsEarned} pts
                  </span>
                </div>

                <p className="mt-2 text-slate-700">
                  <span className="font-semibold">Your Answer:</span> {r.userAnswerDisplay}
                </p>
                {!r.correct && (
                  <p className="mt-1 text-emerald-800">
                    <span className="font-semibold">Correct Answer:</span> {r.correctAnswerDisplay}
                  </p>
                )}
                <p className="mt-1.5 text-slate-700">{r.feedback.explanation}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
