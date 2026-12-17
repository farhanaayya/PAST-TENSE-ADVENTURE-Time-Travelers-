import { PlayerProgress } from '../types/game';

const STORAGE_KEY = 'past_tense_masters_progress_v1';

export function createInitialProgress(): PlayerProgress {
  return {
    travelerName: 'Explorer',
    totalPoints: 0,
    highestStreak: 0,
    soundEnabled: true,
    calmMode: false,
    levels: {
      '1': { unlocked: true, completed: false, bestScore: 0, bestAccuracy: 0, stars: 0, attempts: 0 },
      '2': { unlocked: false, completed: false, bestScore: 0, bestAccuracy: 0, stars: 0, attempts: 0 },
      '3': { unlocked: false, completed: false, bestScore: 0, bestAccuracy: 0, stars: 0, attempts: 0 },
      '4': { unlocked: false, completed: false, bestScore: 0, bestAccuracy: 0, stars: 0, attempts: 0 },
      '5': { unlocked: false, completed: false, bestScore: 0, bestAccuracy: 0, stars: 0, attempts: 0 },
      '6': { unlocked: false, completed: false, bestScore: 0, bestAccuracy: 0, stars: 0, attempts: 0 },
      '7': { unlocked: false, completed: false, bestScore: 0, bestAccuracy: 0, stars: 0, attempts: 0 },
      bonus: { unlocked: true, completed: false, bestScore: 0, bestAccuracy: 0, stars: 0, attempts: 0 },
    },
    unlockedBadges: [],
    seenQuestionIds: [],
    completedStoryIds: [],
    completedPassageIds: [],
  };
}

export function loadProgress(): PlayerProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialProgress();
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    const defaults = createInitialProgress();
    return {
      ...defaults,
      ...parsed,
      levels: {
        ...defaults.levels,
        ...(parsed.levels ?? {}),
      },
      unlockedBadges: Array.isArray(parsed.unlockedBadges) ? parsed.unlockedBadges : [],
      seenQuestionIds: Array.isArray(parsed.seenQuestionIds) ? parsed.seenQuestionIds : [],
      completedStoryIds: Array.isArray(parsed.completedStoryIds) ? parsed.completedStoryIds : [],
      completedPassageIds: Array.isArray(parsed.completedPassageIds) ? parsed.completedPassageIds : [],
    };
  } catch {
    return createInitialProgress();
  }
}

export function saveProgress(progress: PlayerProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function clearProgress(): PlayerProgress {
  const fresh = createInitialProgress();
  saveProgress(fresh);
  return fresh;
}
