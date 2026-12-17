import {
  CheckCircle2,
  Clock,
  Lock,
  Play,
  Sparkles,
  Star,
  Unlock,
  Volume2,
  VolumeX,
  Wrench,
} from 'lucide-react';
import { BONUS_LEVEL_META, GAME_IMAGES, LEVELS_META } from '../data/levelsMeta';
import { LevelId, LevelMeta, PlayerProgress } from '../types/game';
import { soundEngine } from '../utils/sound';
import { GameImage } from './GameImage';

interface AdventureMapProps {
  progress: PlayerProgress;
  practiceUnlockAll: boolean;
  onTogglePracticeUnlock: () => void;
  onToggleSound: () => void;
  onToggleCalmMode: () => void;
  onSelectLevel: (levelId: LevelId) => void;
}

export function AdventureMap({
  progress,
  practiceUnlockAll,
  onTogglePracticeUnlock,
  onToggleSound,
  onToggleCalmMode,
  onSelectLevel,
}: AdventureMapProps) {
  const repairedParts = LEVELS_META.filter((lvl) => progress.levels[String(lvl.id)]?.completed).length;
  const totalStars = LEVELS_META.reduce(
    (sum, lvl) => sum + (progress.levels[String(lvl.id)]?.stars ?? 0),
    0
  );

  const isUnlocked = (lvl: LevelMeta) => {
    if (practiceUnlockAll) return true;
    return progress.levels[String(lvl.id)]?.unlocked ?? false;
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Compact Mission Control Toolbar (below TopBar) */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl overflow-hidden border border-slate-200 shrink-0">
            <GameImage
              src={GAME_IMAGES.hero}
              alt="Time Traveler avatar"
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <h1
              className="text-2xl sm:text-3xl font-extrabold text-slate-900"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Time Travel Adventure Map
            </h1>
            <p className="text-sm text-slate-600 mt-0.5 font-mono tabular-nums">
              {progress.travelerName.trim() || 'Explorer'} · {repairedParts}/7 Parts Repaired ·{' '}
              {totalStars}/21 Stars · {progress.totalPoints} Points
            </p>
          </div>
        </div>

        {/* Functional Workspace Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              onToggleSound();
            }}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-800 transition-colors cursor-pointer whitespace-nowrap"
          >
            {progress.soundEnabled ? (
              <Volume2 className="w-4 h-4 text-sky-600" aria-hidden="true" />
            ) : (
              <VolumeX className="w-4 h-4 text-slate-500" aria-hidden="true" />
            )}
            <span>{progress.soundEnabled ? 'Sound On' : 'Sound Muted'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onToggleCalmMode();
            }}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              progress.calmMode
                ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                : 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800'
            }`}
          >
            <Clock className="w-4 h-4 text-sky-600" aria-hidden="true" />
            <span>{progress.calmMode ? 'Timer Off (Calm)' : 'Timer On'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onTogglePracticeUnlock();
            }}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              practiceUnlockAll
                ? 'border-amber-300 bg-amber-50 text-amber-900'
                : 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800'
            }`}
          >
            {practiceUnlockAll ? (
              <Unlock className="w-4 h-4 text-amber-700" aria-hidden="true" />
            ) : (
              <Lock className="w-4 h-4 text-slate-500" aria-hidden="true" />
            )}
            <span>{practiceUnlockAll ? 'All Levels Open' : 'Unlock All Practice'}</span>
          </button>
        </div>
      </section>

      {/* Time Machine Repair Progress Bar */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Wrench className="w-4 h-4 text-amber-600" aria-hidden="true" />
            <span className="text-sm font-bold text-slate-900">Time Machine Repair Status</span>
          </div>
          <span className="text-xs font-mono tabular-nums font-semibold text-slate-600">
            {Math.round((repairedParts / 7) * 100)}% Restored
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
          {LEVELS_META.map((lvl) => {
            const done = progress.levels[String(lvl.id)]?.completed;
            return (
              <div
                key={lvl.id}
                className={`rounded-lg border px-3 py-2 text-xs transition-colors ${
                  done
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-slate-50 border-slate-200 text-slate-600'
                }`}
              >
                <div className="flex items-center justify-between gap-1 font-semibold">
                  <span className="truncate">{lvl.machinePart}</span>
                  {done ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
                  ) : (
                    <span className="text-[11px] font-mono text-slate-400">#{lvl.id}</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Visual Interactive Adventure Map */}
      <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="relative w-full aspect-[16/9] min-h-[260px] bg-slate-100">
          <GameImage
            src={GAME_IMAGES.map}
            alt="Time Travel Adventure Map across seven eras"
            className="w-full h-full object-cover"
          />

          {/* Interactive Pin Buttons aligned with the 7 eras on the map */}
          {LEVELS_META.map((lvl) => {
            const state = progress.levels[String(lvl.id)];
            const unlocked = isUnlocked(lvl);
            const completed = state?.completed;

            return (
              <button
                key={lvl.id}
                type="button"
                disabled={!unlocked}
                onClick={() => {
                  soundEngine.playClick();
                  onSelectLevel(lvl.id);
                }}
                style={{ left: `${lvl.mapPosition.x}%`, top: `${lvl.mapPosition.y}%` }}
                aria-label={`${lvl.numberLabel}: ${lvl.title} (${
                  completed ? 'Completed' : unlocked ? 'Ready to play' : 'Locked'
                })`}
                className={`absolute -translate-x-1/2 -translate-y-1/2 group flex flex-col items-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
                  unlocked ? 'cursor-pointer' : 'cursor-not-allowed opacity-75'
                }`}
              >
                <span
                  className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full border-2 flex items-center justify-center font-display font-extrabold text-sm sm:text-base shadow-md transition-transform ${
                    completed
                      ? 'bg-emerald-600 border-white text-white group-hover:scale-110'
                      : unlocked
                      ? 'bg-sky-600 border-white text-white group-hover:scale-110'
                      : 'bg-slate-700 border-slate-300 text-slate-200'
                  }`}
                >
                  {unlocked ? lvl.id : <Lock className="w-4 h-4" aria-hidden="true" />}
                </span>
                <span className="mt-1 hidden sm:block px-2 py-0.5 rounded bg-slate-900/90 text-white text-[11px] font-semibold whitespace-nowrap shadow">
                  {lvl.eraName}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Mission Cards Grid (All 7 Levels + Bonus Challenge) */}
      <section aria-label="Mission Select">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 mb-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Select Your Mission</h2>
            <p className="text-sm text-slate-600">
              Score at least 60% in Levels 1–6 to unlock the next era, and 80%+ to defeat the Level 7 Final Boss.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {LEVELS_META.map((lvl) => {
            const state = progress.levels[String(lvl.id)];
            const unlocked = isUnlocked(lvl);
            const completed = state?.completed;
            const stars = state?.stars ?? 0;

            return (
              <div
                key={lvl.id}
                className={`rounded-xl border p-5 flex flex-col justify-between transition-colors ${
                  unlocked
                    ? 'bg-white border-slate-200'
                    : 'bg-slate-100/80 border-slate-200 text-slate-500'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs font-medium text-slate-500">
                    <span>
                      {lvl.numberLabel} · {lvl.eraName}
                    </span>
                    <div className="flex items-center gap-0.5" aria-label={`${stars} out of 3 stars`}>
                      {[1, 2, 3].map((n) => (
                        <Star
                          key={n}
                          className={`w-3.5 h-3.5 ${
                            n <= stars ? 'text-amber-500 fill-amber-500' : 'text-slate-300'
                          }`}
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                  </div>

                  <h3 className="mt-2 text-lg font-bold text-slate-900 leading-snug">
                    {lvl.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{lvl.description}</p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                  <div className="text-xs font-mono tabular-nums text-slate-600">
                    {completed ? (
                      <span className="font-semibold text-emerald-700">
                        Best {state.bestAccuracy}%
                      </span>
                    ) : (
                      <span>Pass {lvl.passThreshold}%</span>
                    )}
                    <span className="mx-1.5 text-slate-300">·</span>
                    <span>{lvl.machinePart}</span>
                  </div>

                  <button
                    type="button"
                    disabled={!unlocked}
                    onClick={() => {
                      soundEngine.playClick();
                      onSelectLevel(lvl.id);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                      unlocked
                        ? 'bg-sky-600 hover:bg-sky-700 text-white cursor-pointer active:scale-[0.98]'
                        : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    {unlocked ? (
                      <>
                        <Play className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{completed ? 'Replay' : 'Play'}</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Locked</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}

          {/* Bonus Challenge Card */}
          <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 text-xs font-medium text-amber-800">
                <span>Bonus Challenge · 25 pts/Q</span>
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3].map((n) => (
                    <Star
                      key={n}
                      className={`w-3.5 h-3.5 ${
                        n <= (progress.levels.bonus?.stars ?? 0)
                          ? 'text-amber-500 fill-amber-500'
                          : 'text-amber-200'
                      }`}
                      aria-hidden="true"
                    />
                  ))}
                </div>
              </div>

              <h3 className="mt-2 text-lg font-bold text-slate-900 leading-snug">
                {BONUS_LEVEL_META.title}
              </h3>
              <p className="mt-1.5 text-sm text-slate-700 leading-relaxed">
                {BONUS_LEVEL_META.description}
              </p>
            </div>

            <div className="mt-5 pt-4 border-t border-amber-200/70 flex items-center justify-between gap-2">
              <div className="text-xs font-mono tabular-nums text-amber-900">
                {progress.levels.bonus?.completed
                  ? `Best ${progress.levels.bonus.bestAccuracy}%`
                  : 'Always Open'}
              </div>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onSelectLevel('bonus');
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold transition-all cursor-pointer active:scale-[0.98] whitespace-nowrap shrink-0"
              >
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Play Bonus</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
