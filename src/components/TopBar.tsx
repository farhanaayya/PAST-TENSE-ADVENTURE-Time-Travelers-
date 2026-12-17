import { ScreenView } from '../types/game';
import { soundEngine } from '../utils/sound';

interface TopBarProps {
  currentScreen: ScreenView;
  onNavigate: (screen: ScreenView) => void;
  onContinueMission: () => void;
}

export function TopBar({ currentScreen, onNavigate, onContinueMission }: TopBarProps) {
  const handleNav = (screen: ScreenView) => {
    soundEngine.playClick();
    onNavigate(screen);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => handleNav('title')}
          className="text-lg font-bold tracking-tight text-slate-900 hover:text-sky-700 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 rounded"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Past Tense Masters
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
          <button
            type="button"
            onClick={() => handleNav('map')}
            className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              currentScreen === 'map'
                ? 'border-sky-600 text-slate-900 font-semibold'
                : 'border-transparent hover:text-slate-900 hover:border-slate-300'
            }`}
          >
            Adventure Map
          </button>
          <button
            type="button"
            onClick={() => handleNav('guide')}
            className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              currentScreen === 'guide'
                ? 'border-sky-600 text-slate-900 font-semibold'
                : 'border-transparent hover:text-slate-900 hover:border-slate-300'
            }`}
          >
            Grammar Guide
          </button>
          <button
            type="button"
            onClick={() => handleNav('trophies')}
            className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              currentScreen === 'trophies'
                ? 'border-sky-600 text-slate-900 font-semibold'
                : 'border-transparent hover:text-slate-900 hover:border-slate-300'
            }`}
          >
            Trophy Room
          </button>
          <button
            type="button"
            onClick={() => handleNav('title')}
            className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              currentScreen === 'title'
                ? 'border-sky-600 text-slate-900 font-semibold'
                : 'border-transparent hover:text-slate-900 hover:border-slate-300'
            }`}
          >
            Briefing
          </button>
        </nav>

        {/* Zone 3: Single primary action button */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onContinueMission();
            }}
            className="px-4 py-2 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 active:scale-[0.98] rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
          >
            Play Mission
          </button>
        </div>
      </div>

      {/* Compact mobile nav bar for small screens */}
      <nav
        aria-label="Mobile Navigation"
        className="flex md:hidden items-center justify-around border-t border-slate-100 px-2 py-1.5 text-xs font-medium text-slate-600 bg-slate-50"
      >
        <button
          type="button"
          onClick={() => handleNav('map')}
          className={`px-2 py-1.5 rounded whitespace-nowrap ${
            currentScreen === 'map' ? 'text-sky-700 font-semibold bg-white' : ''
          }`}
        >
          Map
        </button>
        <button
          type="button"
          onClick={() => handleNav('guide')}
          className={`px-2 py-1.5 rounded whitespace-nowrap ${
            currentScreen === 'guide' ? 'text-sky-700 font-semibold bg-white' : ''
          }`}
        >
          Grammar Guide
        </button>
        <button
          type="button"
          onClick={() => handleNav('trophies')}
          className={`px-2 py-1.5 rounded whitespace-nowrap ${
            currentScreen === 'trophies' ? 'text-sky-700 font-semibold bg-white' : ''
          }`}
        >
          Trophies
        </button>
        <button
          type="button"
          onClick={() => handleNav('title')}
          className={`px-2 py-1.5 rounded whitespace-nowrap ${
            currentScreen === 'title' ? 'text-sky-700 font-semibold bg-white' : ''
          }`}
        >
          Home
        </button>
      </nav>
    </header>
  );
}
