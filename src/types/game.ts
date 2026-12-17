export type DifficultyTier = 'easy' | 'intermediate' | 'difficult' | 'bonus';

export type LevelId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 'bonus';

export type ScreenView = 'title' | 'map' | 'guide' | 'trophies' | 'playing' | 'summary';

export interface GrammarFeedback {
  explanation: string;
  ruleTitle: string;
  ruleFormula: string;
  exampleSentence: string;
}

export interface McqQuestion {
  id: string;
  kind: 'mcq';
  difficulty: DifficultyTier;
  categoryLabel: string;
  prompt: string;
  sentenceWithBlank?: string;
  miniPassage?: string;
  options: string[];
  correctAnswer: string;
  feedback: GrammarFeedback;
}

export interface VerbTableQuestion {
  id: string;
  kind: 'verb-table';
  difficulty: DifficultyTier;
  categoryLabel: string;
  prompt: string;
  v1: string;
  v2: string | null;
  v3: string | null;
  missingSlot: 'v2' | 'v3';
  options: string[];
  correctAnswer: string;
  feedback: GrammarFeedback;
}

export interface MatchPairsQuestion {
  id: string;
  kind: 'match-pairs';
  difficulty: DifficultyTier;
  categoryLabel: string;
  prompt: string;
  pairs: { v1: string; v2: string }[];
  feedback: GrammarFeedback;
}

export interface DetectiveQuestion {
  id: string;
  kind: 'detective';
  difficulty: DifficultyTier;
  categoryLabel: string;
  prompt: string;
  tokens: string[];
  errorTokenIndex: number;
  acceptedRewrites: string[];
  canonicalRewrite: string;
  feedback: GrammarFeedback;
}

export interface SentenceBuilderQuestion {
  id: string;
  kind: 'builder';
  difficulty: DifficultyTier;
  categoryLabel: string;
  sentenceType: 'Positive' | 'Negative' | 'Yes/No Question' | 'WH-Question';
  instruction: string;
  sourceSentence?: string;
  wordBank: string[];
  acceptedSentences: string[];
  canonicalSentence: string;
  feedback: GrammarFeedback;
}

export interface DualBlankQuestion {
  id: string;
  kind: 'dual-blank';
  difficulty: DifficultyTier;
  categoryLabel: string;
  prompt: string;
  parts: [string, string, string]; // text before blank1, between blank1 & blank2, after blank2
  blank1Hint: string;
  blank2Hint: string;
  options: { label: string; first: string; second: string }[];
  correctLabel: string;
  feedback: GrammarFeedback;
}

export type StandardQuestion =
  | McqQuestion
  | VerbTableQuestion
  | MatchPairsQuestion
  | DetectiveQuestion
  | SentenceBuilderQuestion
  | DualBlankQuestion;

export interface StoryBlank {
  id: string;
  baseVerb: string;
  correctAnswer: string;
  options: string[];
  feedback: GrammarFeedback;
}

export interface DiaryStory {
  id: string;
  title: string;
  dateLabel: string;
  eraLabel: string;
  // Segments alternate text and blank placeholders using {{blankId}}
  segments: { type: 'text'; value: string } | { type: 'blank'; blankId: string };
  contentTokens: Array<{ type: 'text'; value: string } | { type: 'blank'; blankId: string }>;
  blanks: StoryBlank[];
}

export interface PassageEvidenceQuestion {
  id: string;
  kind: 'evidence';
  difficulty: DifficultyTier;
  prompt: string;
  claim: string;
  correctSentenceIndex: number;
  feedback: GrammarFeedback;
}

export interface PassageVerbHuntQuestion {
  id: string;
  kind: 'verb-hunt';
  difficulty: DifficultyTier;
  prompt: string;
  targetSentenceIndex: number;
  correctVerbTokens: string[];
  feedback: GrammarFeedback;
}

export interface PassageStandardQuestion {
  id: string;
  kind: 'passage-mcq' | 'passage-tf';
  difficulty: DifficultyTier;
  prompt: string;
  options: string[];
  correctAnswer: string;
  feedback: GrammarFeedback;
}

export type ReadingQuestion =
  | PassageStandardQuestion
  | PassageEvidenceQuestion
  | PassageVerbHuntQuestion;

export interface ReadingPassage {
  id: string;
  title: string;
  topic: string;
  wordCount: number;
  sentences: string[];
  questions: ReadingQuestion[];
}

export interface LevelMeta {
  id: LevelId;
  numberLabel: string;
  title: string;
  subtitle: string;
  eraName: string;
  machinePart: string;
  description: string;
  passThreshold: number; // percentage (e.g., 60 or 80)
  questionCountPerRun: number;
  hasTimer: boolean;
  timerSecondsPerQuestion: number;
  mapPosition: { x: number; y: number };
}

export interface LevelProgress {
  unlocked: boolean;
  completed: boolean;
  bestScore: number;
  bestAccuracy: number;
  stars: 0 | 1 | 2 | 3;
  attempts: number;
}

export interface BadgeDefinition {
  id: string;
  title: string;
  description: string;
  iconName: string;
}

export interface PlayerProgress {
  travelerName: string;
  totalPoints: number;
  highestStreak: number;
  soundEnabled: boolean;
  calmMode: boolean;
  levels: Record<string, LevelProgress>;
  unlockedBadges: string[];
  seenQuestionIds: string[];
  completedStoryIds: string[];
  completedPassageIds: string[];
}

export interface QuestionAttemptResult {
  questionId: string;
  label: string;
  correct: boolean;
  pointsEarned: number;
  userAnswerDisplay: string;
  correctAnswerDisplay: string;
  feedback: GrammarFeedback;
}

export interface LevelRunSummary {
  levelId: LevelId;
  score: number;
  correctCount: number;
  totalCount: number;
  accuracy: number;
  starsEarned: 0 | 1 | 2 | 3;
  passed: boolean;
  bestStreakInRun: number;
  newlyUnlockedNext: boolean;
  newlyEarnedBadges: BadgeDefinition[];
  results: QuestionAttemptResult[];
}
