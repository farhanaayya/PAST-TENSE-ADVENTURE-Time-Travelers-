import { DifficultyTier } from '../types/game';

export function shuffleArray<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Shuffles multiple-choice options and avoids repeating the exact same
 * correct answer slot index consecutively.
 */
export function shuffleOptionsNonRepeating<T>(
  options: readonly T[],
  isCorrect: (item: T) => boolean,
  previousCorrectIndex: number | null
): { shuffled: T[]; correctIndex: number } {
  let candidate = shuffleArray(options);
  let correctIdx = candidate.findIndex(isCorrect);

  if (options.length > 1 && previousCorrectIndex !== null) {
    let attempts = 0;
    while (correctIdx === previousCorrectIndex && attempts < 12) {
      candidate = shuffleArray(options);
      correctIdx = candidate.findIndex(isCorrect);
      attempts++;
    }
  }

  return { shuffled: candidate, correctIndex: correctIdx };
}

/**
 * Picks N non-repeating items, prioritizing items not yet seen in this session.
 */
export function pickSessionQuestions<T extends { id: string }>(
  bank: readonly T[],
  count: number,
  seenIds: readonly string[]
): T[] {
  const unseen = shuffleArray(bank.filter((q) => !seenIds.includes(q.id)));
  const seen = shuffleArray(bank.filter((q) => seenIds.includes(q.id)));
  return [...unseen, ...seen].slice(0, Math.min(count, bank.length));
}

export function normalizeEnglishAnswer(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\s+/g, ' ')
    .replace(/\s+([?.!,])/g, '$1')
    .replace(/[.?!]+$/g, '')
    .trim();
}

export function expandContractionsVariants(normalized: string): string[] {
  const variants = new Set<string>([normalized]);
  const pairs: Array<[RegExp, string]> = [
    [/\bdidn't\b/g, 'did not'],
    [/\bwasn't\b/g, 'was not'],
    [/\bweren't\b/g, 'were not'],
    [/\bdoesn't\b/g, 'does not'],
    [/\bdon't\b/g, 'do not'],
  ];

  for (const [regex, expanded] of pairs) {
    const currentList = Array.from(variants);
    for (const v of currentList) {
      variants.add(v.replace(regex, expanded));
      const reverseRegex = new RegExp(`\\b${expanded}\\b`, 'g');
      const contracted =
        expanded === 'did not'
          ? "didn't"
          : expanded === 'was not'
          ? "wasn't"
          : expanded === 'were not'
          ? "weren't"
          : expanded === 'does not'
          ? "doesn't"
          : "don't";
      variants.add(v.replace(reverseRegex, contracted));
    }
  }
  return Array.from(variants);
}

export function answersMatch(userRaw: string, acceptedList: readonly string[]): boolean {
  const userNorm = normalizeEnglishAnswer(userRaw);
  const userVariants = expandContractionsVariants(userNorm);

  for (const acc of acceptedList) {
    const accNorm = normalizeEnglishAnswer(acc);
    const accVariants = expandContractionsVariants(accNorm);
    for (const uv of userVariants) {
      if (accVariants.includes(uv)) {
        return true;
      }
    }
  }
  return false;
}

export function getPointsForDifficulty(difficulty: DifficultyTier): number {
  switch (difficulty) {
    case 'easy':
      return 10;
    case 'intermediate':
      return 15;
    case 'difficult':
      return 20;
    case 'bonus':
      return 25;
  }
}

export function getStreakBonus(streakCount: number): number {
  if (streakCount >= 5) return 15;
  if (streakCount >= 3) return 10;
  if (streakCount >= 2) return 5;
  return 0;
}

export function calculateStars(accuracy: number): 0 | 1 | 2 | 3 {
  if (accuracy >= 90) return 3;
  if (accuracy >= 75) return 2;
  if (accuracy >= 60) return 1;
  return 0;
}

export function getAchievementTier(accuracy: number): {
  title: string;
  tier: 'gold' | 'silver' | 'bronze' | 'apprentice';
  summary: string;
} {
  if (accuracy >= 90) {
    return {
      title: 'Gold Past Tense Champion',
      tier: 'gold',
      summary: 'Outstanding mastery! You command irregular verbs, questions, and story context like a true time master.',
    };
  }
  if (accuracy >= 70) {
    return {
      title: 'Silver Grammar Master',
      tier: 'silver',
      summary: 'Strong command of Simple Past Tense! A tiny bit more practice will bring you to Gold Champion.',
    };
  }
  if (accuracy >= 60) {
    return {
      title: 'Bronze Time Traveler',
      tier: 'bronze',
      summary: 'Solid progress through time! Review the grammar tips on missed items and climb to Silver.',
    };
  }
  return {
    title: 'Time Cadet in Training',
    tier: 'apprentice',
    summary: 'Every explorer learns from each timeline jump. Check the Grammar Guide and try this mission again!',
  };
}
