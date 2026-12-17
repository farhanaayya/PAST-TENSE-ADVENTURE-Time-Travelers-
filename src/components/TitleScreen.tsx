import { ArrowRight, BookOpen, Cog, Compass, ShieldCheck, Trophy } from 'lucide-react';
import { GAME_IMAGES, LEVELS_META } from '../data/levelsMeta';
import { PlayerProgress } from '../types/game';
import { soundEngine } from '../utils/sound';
import { GameImage } from './GameImage';

interface TitleScreenProps {
  progress: PlayerProgress;
  onUpdateName: (name: string) => void;
  onStartAdventure: () => void;
  onOpenGuide: () => void;
}

export function TitleScreen({
  progress,
  onUpdateName,
  onStartAdventure,
  onOpenGuide,
}: TitleScreenProps) {
  const completedCount = LEVELS_META.filter((lvl) => progress.levels[String(lvl.id)]?.completed).length;

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
      {/* Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-between bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 lg:p-10">
          <div>
            <p className="text-sm font-semibold text-sky-700 mb-3">
              Grade 6 English Grammar · Time Travel Adventure
            </p>
            <h1
              className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.1]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Past Tense Masters: Time Travel Challenge
            </h1>
            <p className="mt-4 text-base text-slate-600 leading-relaxed max-w-xl">
              Oh no! The Chronos Time Machine shattered into seven missing parts across history.
              Step into your explorer boots, master Simple Past Tense, and repair every component
              before facing the Chronos Guardian!
            </p>

            {/* Companion briefing strip */}
            <div className="mt-6 flex items-center gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="w-14 h-14 rounded-xl overflow-hidden border border-slate-200 shrink-0 animate-float-slow bg-amber-50">
                <GameImage
                  src={GAME_IMAGES.owl}
                  alt="Chronos Owl companion mascot"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="text-sm">
                <p className="font-bold text-slate-900">Chronos Owl’s Golden Rule</p>
                <p className="text-slate-600 mt-0.5">
                  Use <span className="font-semibold text-slate-900">V2</span> for positive past events, and never use V2 after{' '}
                  <span className="font-mono font-semibold text-sky-700">did</span> or{' '}
                  <span className="font-mono font-semibold text-sky-700">didn’t</span>!
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-100 space-y-4">
            <div>
              <label htmlFor="traveler-name" className="block text-sm font-semibold text-slate-800 mb-1.5">
                Time Traveler Name
              </label>
              <input
                id="traveler-name"
                type="text"
                maxLength={24}
                value={progress.travelerName}
                onChange={(e) => onUpdateName(e.target.value)}
                placeholder="Enter your name"
                className="w-full sm:max-w-xs px-3.5 py-2.5 text-sm font-medium text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600 focus:border-sky-600"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onStartAdventure();
                }}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-sky-600 hover:bg-sky-700 active:scale-[0.98] text-white text-sm font-semibold transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
              >
                <span>{completedCount > 0 ? 'Continue Adventure' : 'Start Adventure'}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onOpenGuide();
                }}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-semibold transition-colors cursor-pointer"
              >
                <BookOpen className="w-4 h-4 text-sky-700" aria-hidden="true" />
                <span>Grammar Guide</span>
              </button>
            </div>
          </div>
        </div>

        {/* Hero Visual Panel */}
        <div className="lg:col-span-6 relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-900 min-h-[320px] lg:min-h-full">
          <GameImage
            src={GAME_IMAGES.portal}
            alt="Whimsical brass time machine workshop with glowing portal"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/55 to-transparent p-6 sm:p-8 text-white">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl overflow-hidden border border-white/30 shrink-0">
                <GameImage
                  src={GAME_IMAGES.hero}
                  alt="Time Traveler hero avatar"
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <p className="text-sm font-bold text-amber-300">
                  Welcome, {progress.travelerName.trim() || 'Explorer'}
                </p>
                <p className="text-sm text-slate-100 mt-0.5 font-mono tabular-nums">
                  Time Machine Repair: {completedCount} / 7 Parts · {progress.totalPoints} Points
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Full-width 4-column Mission Overview Strip */}
      <section aria-label="Game Highlights" className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-start gap-3.5">
          <Cog className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="text-base font-bold text-slate-900 tabular-nums">7 Unlockable Eras</p>
            <p className="text-sm text-slate-600 mt-0.5">
              Repair one brass time machine component in every mission.
            </p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-start gap-3.5">
          <Compass className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="text-base font-bold text-slate-900 tabular-nums">160+ Questions</p>
            <p className="text-sm text-slate-600 mt-0.5">
              Fresh randomized verbs, stories, and passages on every replay.
            </p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-start gap-3.5">
          <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="text-base font-bold text-slate-900">Instant Rule Guides</p>
            <p className="text-sm text-slate-600 mt-0.5">
              Zero points deducted on mistakes, with clear examples after every item.
            </p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-start gap-3.5">
          <Trophy className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="text-base font-bold text-slate-900">3 Mastery Ranks</p>
            <p className="text-sm text-slate-600 mt-0.5">
              Earn Bronze, Silver, or Gold Past Tense Champion awards.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
