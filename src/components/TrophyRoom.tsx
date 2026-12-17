import { useState } from 'react';
import {
  Award,
  Blocks,
  BookOpen,
  CheckCircle2,
  Cog,
  Compass,
  Crown,
  Flame,
  RotateCcw,
  Scale,
  Search,
  Sparkles,
  Star,
} from 'lucide-react';
import { BADGE_DEFINITIONS, LEVELS_META } from '../data/levelsMeta';
import { PlayerProgress } from '../types/game';
import { getAchievementTier } from '../utils/shuffle';
import { soundEngine } from '../utils/sound';

interface TrophyRoomProps {
  progress: PlayerProgress;
  onResetProgress: () => void;
}

function BadgeIcon({ name, unlocked }: { name: string; unlocked: boolean }) {
  const cls = `w-6 h-6 ${unlocked ? 'text-amber-600' : 'text-slate-400'}`;
  switch (name) {
    case 'Cog':
      return <Cog className={cls} aria-hidden="true" />;
    case 'Search':
      return <Search className={cls} aria-hidden="true" />;
    case 'Blocks':
      return <Blocks className={cls} aria-hidden="true" />;
    case 'Scale':
      return <Scale className={cls} aria-hidden="true" />;
    case 'BookOpen':
      return <BookOpen className={cls} aria-hidden="true" />;
    case 'Compass':
      return <Compass className={cls} aria-hidden="true" />;
    case 'Crown':
      return <Crown className={cls} aria-hidden="true" />;
    case 'Sparkles':
      return <Sparkles className={cls} aria-hidden="true" />;
    case 'Flame':
      return <Flame className={cls} aria-hidden="true" />;
    default:
      return <Award className={cls} aria-hidden="true" />;
  }
}

export function TrophyRoom({ progress, onResetProgress }: TrophyRoomProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  const completedLevels = LEVELS_META.filter((l) => progress.levels[String(l.id)]?.completed);
  const avgAccuracy =
    completedLevels.length > 0
      ? Math.round(
          completedLevels.reduce(
            (sum, l) => sum + (progress.levels[String(l.id)]?.bestAccuracy ?? 0),
            0
          ) / completedLevels.length
        )
      : 0;

  const totalStars = LEVELS_META.reduce(
    (sum, l) => sum + (progress.levels[String(l.id)]?.stars ?? 0),
    0
  );

  const rank = getAchievementTier(avgAccuracy);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header & Overall Rank */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-sky-700">
              Time Traveler Record · {progress.travelerName.trim() || 'Explorer'}
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              Trophy Room & Repair Log
            </h1>
          </div>

          <div className="flex items-center gap-3">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setConfirmReset(true);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset Progress</span>
              </button>
            ) : (
              <div className="flex items-center gap-2 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                <span className="text-xs font-semibold text-rose-900">Clear all stars & scores?</span>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onResetProgress();
                    setConfirmReset(false);
                  }}
                  className="px-2.5 py-1 rounded bg-rose-600 text-white text-xs font-semibold cursor-pointer"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-2.5 py-1 rounded bg-white border border-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>

        {/* 4 Stats Row */}
        <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-medium text-slate-500">Total Points</p>
            <p className="mt-1 text-2xl font-extrabold font-mono tabular-nums text-slate-900">
              {progress.totalPoints}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-medium text-slate-500">Stars Collected</p>
            <p className="mt-1 text-2xl font-extrabold font-mono tabular-nums text-amber-600 flex items-center gap-1.5">
              <span>{totalStars} / 21</span>
              <Star className="w-5 h-5 fill-amber-500 text-amber-500" aria-hidden="true" />
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-medium text-slate-500">Average Accuracy</p>
            <p className="mt-1 text-2xl font-extrabold font-mono tabular-nums text-sky-700">
              {avgAccuracy}%
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-medium text-slate-500">Best Streak</p>
            <p className="mt-1 text-2xl font-extrabold font-mono tabular-nums text-emerald-700">
              {progress.highestStreak}x
            </p>
          </div>
        </div>

        {/* 3 Achievement Levels Breakdown */}
        <div className="mt-6 rounded-xl border border-slate-200 p-5 bg-slate-50/50">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
            <div>
              <p className="text-xs font-semibold text-slate-500">Current Traveler Rank</p>
              <p className="text-lg font-bold text-slate-900">{rank.title}</p>
            </div>
            <p className="text-xs font-mono text-slate-600 tabular-nums">
              Based on {completedLevels.length}/7 completed missions
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
            <div
              className={`rounded-lg border p-3.5 ${
                avgAccuracy >= 60 && avgAccuracy < 70
                  ? 'bg-amber-50 border-amber-300'
                  : 'bg-white border-slate-200'
              }`}
            >
              <p className="font-bold text-slate-900">Bronze Time Traveler</p>
              <p className="text-xs font-mono text-slate-600 mt-0.5">60% – 69% Accuracy</p>
            </div>
            <div
              className={`rounded-lg border p-3.5 ${
                avgAccuracy >= 70 && avgAccuracy < 90
                  ? 'bg-sky-50 border-sky-300'
                  : 'bg-white border-slate-200'
              }`}
            >
              <p className="font-bold text-slate-900">Silver Grammar Master</p>
              <p className="text-xs font-mono text-slate-600 mt-0.5">70% – 89% Accuracy</p>
            </div>
            <div
              className={`rounded-lg border p-3.5 ${
                avgAccuracy >= 90
                  ? 'bg-emerald-50 border-emerald-300'
                  : 'bg-white border-slate-200'
              }`}
            >
              <p className="font-bold text-slate-900">Gold Past Tense Champion</p>
              <p className="text-xs font-mono text-slate-600 mt-0.5">90% – 100% Accuracy</p>
            </div>
          </div>
        </div>
      </section>

      {/* Badges Showcase */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
        <h2 className="text-xl font-bold text-slate-900">
          Explorer Badges ({progress.unlockedBadges.length} / {BADGE_DEFINITIONS.length})
        </h2>
        <p className="text-sm text-slate-600 mt-1">
          Complete missions, hit streaks, and reach 90%+ accuracy to unlock every badge.
        </p>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {BADGE_DEFINITIONS.map((badge) => {
            const unlocked = progress.unlockedBadges.includes(badge.id);
            return (
              <div
                key={badge.id}
                className={`rounded-xl border p-4 flex flex-col justify-between ${
                  unlocked
                    ? 'bg-amber-50/40 border-amber-200'
                    : 'bg-slate-50 border-slate-200 opacity-75'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <BadgeIcon name={badge.iconName} unlocked={unlocked} />
                    {unlocked && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                    )}
                  </div>
                  <h3 className="text-sm font-bold text-slate-900">{badge.title}</h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{badge.description}</p>
                </div>
                <p className="mt-3 text-[11px] font-semibold text-slate-500">
                  {unlocked ? 'Earned' : 'Locked'}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
