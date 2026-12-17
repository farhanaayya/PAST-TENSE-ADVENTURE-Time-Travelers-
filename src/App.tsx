/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { AdventureMap } from './components/AdventureMap';
import { GrammarGuide } from './components/GrammarGuide';
import { ReadingLevelPlayer } from './components/ReadingLevelPlayer';
import { StandardLevelPlayer } from './components/StandardLevelPlayer';
import { StoryLevelPlayer } from './components/StoryLevelPlayer';
import { SummaryScreen } from './components/SummaryScreen';
import { TitleScreen } from './components/TitleScreen';
import { TopBar } from './components/TopBar';
import { TrophyRoom } from './components/TrophyRoom';
import { BANK_LEVEL_1 } from './data/bankLevel1';
import { BANK_LEVEL_2 } from './data/bankLevel2';
import { BANK_LEVEL_3 } from './data/bankLevel3';
import { BANK_LEVEL_4 } from './data/bankLevel4';
import { BANK_LEVEL_5_STORIES } from './data/bankLevel5';
import { BANK_LEVEL_6_PASSAGES } from './data/bankLevel6';
import { BANK_LEVEL_7_BOSS, BANK_BONUS_TENSE_SHIFT } from './data/bankLevel7AndBonus';
import { BADGE_DEFINITIONS, BONUS_LEVEL_META, LEVELS_META } from './data/levelsMeta';
import {
  BadgeDefinition,
  DiaryStory,
  LevelId,
  LevelMeta,
  LevelRunSummary,
  PlayerProgress,
  QuestionAttemptResult,
  ReadingPassage,
  ScreenView,
  StandardQuestion,
} from './types/game';
import { calculateStars, pickSessionQuestions, shuffleArray } from './utils/shuffle';
import { soundEngine } from './utils/sound';
import { clearProgress, loadProgress, saveProgress } from './utils/storage';

type ActiveRun =
  | {
      runKey: number;
      mode: 'standard';
      levelMeta: LevelMeta;
      questions: StandardQuestion[];
    }
  | {
      runKey: number;
      mode: 'story';
      levelMeta: LevelMeta;
      story: DiaryStory;
    }
  | {
      runKey: number;
      mode: 'reading';
      levelMeta: LevelMeta;
      passage: ReadingPassage;
    };

export default function App() {
  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgress());
  const [screen, setScreen] = useState<ScreenView>('title');
  const [practiceUnlockAll, setPracticeUnlockAll] = useState(false);
  const [activeRun, setActiveRun] = useState<ActiveRun | null>(null);
  const [lastSummary, setLastSummary] = useState<LevelRunSummary | null>(null);

  useEffect(() => {
    soundEngine.setEnabled(progress.soundEnabled);
    saveProgress(progress);
  }, [progress]);

  const getLevelMeta = (id: LevelId): LevelMeta => {
    if (id === 'bonus') return BONUS_LEVEL_META;
    return LEVELS_META.find((l) => l.id === id) || LEVELS_META[0];
  };

  const launchLevel = (levelId: LevelId) => {
    const meta = getLevelMeta(levelId);
    const runKey = Date.now();

    if (levelId === 5) {
      const unplayed = BANK_LEVEL_5_STORIES.filter(
        (s) => !progress.completedStoryIds.includes(s.id)
      );
      const pool = unplayed.length > 0 ? unplayed : BANK_LEVEL_5_STORIES;
      const picked = shuffleArray(pool)[0];
      setActiveRun({ runKey, mode: 'story', levelMeta: meta, story: picked });
      setScreen('playing');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (levelId === 6) {
      const unplayed = BANK_LEVEL_6_PASSAGES.filter(
        (p) => !progress.completedPassageIds.includes(p.id)
      );
      const pool = unplayed.length > 0 ? unplayed : BANK_LEVEL_6_PASSAGES;
      const picked = shuffleArray(pool)[0];
      setActiveRun({ runKey, mode: 'reading', levelMeta: meta, passage: picked });
      setScreen('playing');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    let bank: StandardQuestion[] = BANK_LEVEL_1;
    if (levelId === 2) bank = BANK_LEVEL_2;
    else if (levelId === 3) bank = BANK_LEVEL_3;
    else if (levelId === 4) bank = BANK_LEVEL_4;
    else if (levelId === 7) bank = BANK_LEVEL_7_BOSS;
    else if (levelId === 'bonus') bank = BANK_BONUS_TENSE_SHIFT;

    const picked = pickSessionQuestions(
      bank,
      meta.questionCountPerRun,
      progress.seenQuestionIds
    );
    setActiveRun({ runKey, mode: 'standard', levelMeta: meta, questions: picked });
    setScreen('playing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleContinueMission = () => {
    const nextUnfinished = LEVELS_META.find((lvl) => {
      const state = progress.levels[String(lvl.id)];
      return state?.unlocked && !state?.completed;
    });
    if (nextUnfinished) {
      launchLevel(nextUnfinished.id);
    } else {
      setScreen('map');
    }
  };

  const finalizeRun = (payload: {
    levelId: LevelId;
    score: number;
    correctCount: number;
    totalCount: number;
    bestStreakInRun: number;
    results: QuestionAttemptResult[];
    seenIds?: string[];
    storyId?: string;
    passageId?: string;
  }) => {
    const meta = getLevelMeta(payload.levelId);
    const accuracy =
      payload.totalCount > 0
        ? Math.round((payload.correctCount / payload.totalCount) * 100)
        : 0;
    const passed = accuracy >= meta.passThreshold;
    const starsEarned = calculateStars(accuracy);

    if (passed) {
      if (payload.levelId === 7) soundEngine.playBossDefeat();
      else soundEngine.playLevelComplete();
    }

    // Determine newly earned badges
    const existingBadges = new Set(progress.unlockedBadges);
    const badgeCandidates: string[] = [];

    if (passed) {
      if (payload.levelId === 1) badgeCandidates.push('verb_sleuth');
      if (payload.levelId === 2) badgeCandidates.push('error_hunter');
      if (payload.levelId === 3) badgeCandidates.push('sentence_architect');
      if (payload.levelId === 4) badgeCandidates.push('auxiliary_ace');
      if (payload.levelId === 5) badgeCandidates.push('diary_restorer');
      if (payload.levelId === 6) badgeCandidates.push('story_scholar');
      if (payload.levelId === 7) badgeCandidates.push('time_machine_savior');
      if (payload.levelId === 'bonus') badgeCandidates.push('tense_shifter');
    }
    if (payload.bestStreakInRun >= 5) {
      badgeCandidates.push('streak_five');
    }
    if (accuracy >= 90) {
      badgeCandidates.push('gold_champion');
    }

    const newlyEarnedBadgeIds = badgeCandidates.filter((id) => !existingBadges.has(id));
    const newlyEarnedBadges: BadgeDefinition[] = BADGE_DEFINITIONS.filter((b) =>
      newlyEarnedBadgeIds.includes(b.id)
    );

    let newlyUnlockedNext = false;
    const key = String(payload.levelId);
    const prevLevel = progress.levels[key] || {
      unlocked: true,
      completed: false,
      bestScore: 0,
      bestAccuracy: 0,
      stars: 0,
      attempts: 0,
    };

    const nextLevels = {
      ...progress.levels,
      [key]: {
        unlocked: true,
        completed: prevLevel.completed || passed,
        bestScore: Math.max(prevLevel.bestScore, payload.score),
        bestAccuracy: Math.max(prevLevel.bestAccuracy, accuracy),
        stars: Math.max(prevLevel.stars, starsEarned) as 0 | 1 | 2 | 3,
        attempts: prevLevel.attempts + 1,
      },
    };

    if (passed && typeof payload.levelId === 'number' && payload.levelId < 7) {
      const nextKey = String(payload.levelId + 1);
      if (!nextLevels[nextKey]?.unlocked) {
        newlyUnlockedNext = true;
      }
      nextLevels[nextKey] = {
        ...(nextLevels[nextKey] || {
          completed: false,
          bestScore: 0,
          bestAccuracy: 0,
          stars: 0,
          attempts: 0,
        }),
        unlocked: true,
      };
    }

    const updatedSeen = Array.from(
      new Set([...progress.seenQuestionIds, ...(payload.seenIds ?? [])])
    ).slice(-140);

    const updatedStories = payload.storyId
      ? Array.from(new Set([...progress.completedStoryIds, payload.storyId]))
      : progress.completedStoryIds;

    const updatedPassages = payload.passageId
      ? Array.from(new Set([...progress.completedPassageIds, payload.passageId]))
      : progress.completedPassageIds;

    setProgress((prev) => ({
      ...prev,
      totalPoints: prev.totalPoints + payload.score,
      highestStreak: Math.max(prev.highestStreak, payload.bestStreakInRun),
      levels: nextLevels,
      unlockedBadges: Array.from(new Set([...prev.unlockedBadges, ...newlyEarnedBadgeIds])),
      seenQuestionIds: updatedSeen,
      completedStoryIds: updatedStories,
      completedPassageIds: updatedPassages,
    }));

    setLastSummary({
      levelId: payload.levelId,
      score: payload.score,
      correctCount: payload.correctCount,
      totalCount: payload.totalCount,
      accuracy,
      starsEarned,
      passed,
      bestStreakInRun: payload.bestStreakInRun,
      newlyUnlockedNext,
      newlyEarnedBadges,
      results: payload.results,
    });
    setScreen('summary');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <TopBar
        currentScreen={screen}
        onNavigate={(nextScreen) => setScreen(nextScreen)}
        onContinueMission={handleContinueMission}
      />

      <div className="flex-1">
        {screen === 'title' && (
          <TitleScreen
            progress={progress}
            onUpdateName={(name) =>
              setProgress((prev) => ({ ...prev, travelerName: name }))
            }
            onStartAdventure={() => setScreen('map')}
            onOpenGuide={() => setScreen('guide')}
          />
        )}

        {screen === 'map' && (
          <AdventureMap
            progress={progress}
            practiceUnlockAll={practiceUnlockAll}
            onTogglePracticeUnlock={() => setPracticeUnlockAll((prev) => !prev)}
            onToggleSound={() => {
              const next = !progress.soundEnabled;
              soundEngine.setEnabled(next);
              if (next) soundEngine.playClick();
              setProgress((prev) => ({ ...prev, soundEnabled: next }));
            }}
            onToggleCalmMode={() =>
              setProgress((prev) => ({ ...prev, calmMode: !prev.calmMode }))
            }
            onSelectLevel={launchLevel}
          />
        )}

        {screen === 'guide' && <GrammarGuide />}

        {screen === 'trophies' && (
          <TrophyRoom
            progress={progress}
            onResetProgress={() => {
              const fresh = clearProgress();
              setProgress(fresh);
              setLastSummary(null);
              setActiveRun(null);
            }}
          />
        )}

        {screen === 'playing' && activeRun && activeRun.mode === 'standard' && (
          <StandardLevelPlayer
            key={activeRun.runKey}
            levelMeta={activeRun.levelMeta}
            questions={activeRun.questions}
            calmMode={progress.calmMode}
            onExitToMap={() => setScreen('map')}
            onCompleteRun={(res) =>
              finalizeRun({
                levelId: activeRun.levelMeta.id,
                ...res,
              })
            }
          />
        )}

        {screen === 'playing' && activeRun && activeRun.mode === 'story' && (
          <StoryLevelPlayer
            key={activeRun.runKey}
            levelMeta={activeRun.levelMeta}
            story={activeRun.story}
            onExitToMap={() => setScreen('map')}
            onCompleteRun={(res) =>
              finalizeRun({
                levelId: 5,
                ...res,
              })
            }
          />
        )}

        {screen === 'playing' && activeRun && activeRun.mode === 'reading' && (
          <ReadingLevelPlayer
            key={activeRun.runKey}
            levelMeta={activeRun.levelMeta}
            passage={activeRun.passage}
            onExitToMap={() => setScreen('map')}
            onCompleteRun={(res) =>
              finalizeRun({
                levelId: 6,
                ...res,
              })
            }
          />
        )}

        {screen === 'summary' && lastSummary && (
          <SummaryScreen
            summary={lastSummary}
            onReplay={() => launchLevel(lastSummary.levelId)}
            onBackToMap={() => setScreen('map')}
            onNextLevel={(nextId) => launchLevel(nextId)}
          />
        )}
      </div>

      <footer className="border-t border-slate-200 bg-white py-5 px-4 sm:px-6 lg:px-8 mt-12">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <span>Past Tense Masters · Grade 6 English Grammar Adventure</span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setScreen('map')}
              className="hover:text-slate-900 cursor-pointer"
            >
              Adventure Map
            </button>
            <button
              type="button"
              onClick={() => setScreen('guide')}
              className="hover:text-slate-900 cursor-pointer"
            >
              Grammar Rules
            </button>
            <button
              type="button"
              onClick={() => setScreen('trophies')}
              className="hover:text-slate-900 cursor-pointer"
            >
              Trophy Room
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
