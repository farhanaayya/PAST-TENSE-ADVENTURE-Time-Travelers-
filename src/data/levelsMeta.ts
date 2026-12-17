import { BadgeDefinition, LevelMeta } from '../types/game';

export const GAME_IMAGES = {
  portal: '/src/assets/images/time_machine_portal_1797484011935.jpg',
  hero: '/src/assets/images/hero_time_traveler_1797484014155.jpg',
  owl: '/src/assets/images/companion_chrono_owl_1797484014430.jpg',
  map: '/src/assets/images/adventure_map_backdrop_1797484013035.jpg',
  boss: '/src/assets/images/final_boss_chronos_guardian_1797484015522.jpg',
};

export const LEVELS_META: LevelMeta[] = [
  {
    id: 1,
    numberLabel: 'Level 1',
    title: 'Verb Master: V1, V2 & V3',
    subtitle: 'Regular & Irregular Verbs',
    eraName: 'Ancient Stone Ruins',
    machinePart: 'Chronos Gear',
    description:
      'Master tricky irregular verbs, complete V1-V2-V3 tables, spot incorrect pairs, and match verbs to their past forms.',
    passThreshold: 60,
    questionCountPerRun: 10,
    hasTimer: false,
    timerSecondsPerQuestion: 0,
    mapPosition: { x: 16, y: 28 },
  },
  {
    id: 2,
    numberLabel: 'Level 2',
    title: 'Grammar Detective',
    subtitle: 'Find & Fix the Mistake',
    eraName: 'Medieval Castle',
    machinePart: 'Grammar Lens',
    description:
      'Investigate broken sentences, click the grammatical error, and rewrite the sentence cleanly in Simple Past Tense.',
    passThreshold: 60,
    questionCountPerRun: 10,
    hasTimer: false,
    timerSecondsPerQuestion: 0,
    mapPosition: { x: 23, y: 71 },
  },
  {
    id: 3,
    numberLabel: 'Level 3',
    title: 'Sentence Construction',
    subtitle: 'Build It Right',
    eraName: 'Brass Clockwork City',
    machinePart: 'Syntax Coil',
    description:
      'Drag and arrange words to construct positive, negative, Yes/No, and WH-questions in proper word order.',
    passThreshold: 60,
    questionCountPerRun: 10,
    hasTimer: false,
    timerSecondsPerQuestion: 0,
    mapPosition: { x: 40, y: 40 },
  },
  {
    id: 4,
    numberLabel: 'Level 4',
    title: 'Was, Were, or Did?',
    subtitle: 'Be vs. Do in the Past',
    eraName: 'Cozy Sunlit Village',
    machinePart: 'Auxiliary Valve',
    description:
      'Analyze sentence structures carefully to choose between past forms of "be" (was/were) and "do" (did).',
    passThreshold: 60,
    questionCountPerRun: 10,
    hasTimer: true,
    timerSecondsPerQuestion: 35,
    mapPosition: { x: 58, y: 67 },
  },
  {
    id: 5,
    numberLabel: 'Level 5',
    title: 'The Lost Diary',
    subtitle: 'Story Completion',
    eraName: 'Mystical Library',
    machinePart: 'Memory Crystal',
    description:
      'Read an authentic diary entry and restore 8–10 missing verbs in context using the right Simple Past forms.',
    passThreshold: 60,
    questionCountPerRun: 9,
    hasTimer: false,
    timerSecondsPerQuestion: 0,
    mapPosition: { x: 57, y: 24 },
  },
  {
    id: 6,
    numberLabel: 'Level 6',
    title: 'What Happened?',
    subtitle: 'Reading Comprehension',
    eraName: 'Stormy Hills',
    machinePart: 'Story Compass',
    description:
      'Read 150–200 word adventure stories, answer comprehension questions, find evidence sentences, and spot past verbs.',
    passThreshold: 60,
    questionCountPerRun: 5,
    hasTimer: false,
    timerSecondsPerQuestion: 0,
    mapPosition: { x: 74, y: 56 },
  },
  {
    id: 7,
    numberLabel: 'Level 7',
    title: 'Final Boss: Chronos Guardian',
    subtitle: 'Ultimate Grammar Challenge',
    eraName: 'Floating Chronos Citadel',
    machinePart: 'Main Time Core',
    description:
      'Face 15 mixed grammar challenges under the clock. Score at least 80% to defeat the Chronos Guardian and repair the time machine!',
    passThreshold: 80,
    questionCountPerRun: 15,
    hasTimer: true,
    timerSecondsPerQuestion: 45,
    mapPosition: { x: 87, y: 26 },
  },
];

export const BONUS_LEVEL_META: LevelMeta = {
  id: 'bonus',
  numberLabel: 'Bonus Lab',
  title: 'Past Tense or Present Tense?',
  subtitle: 'Time Clue Switch Challenge',
  eraName: 'Chronos Calibration Lab',
  machinePart: 'Overdrive Booster',
  description:
    'Spot time expressions like "every morning" vs. "yesterday" to switch smoothly between Simple Present and Simple Past. Worth 25 points each!',
  passThreshold: 60,
  questionCountPerRun: 10,
  hasTimer: true,
  timerSecondsPerQuestion: 40,
  mapPosition: { x: 50, y: 88 },
};

export const BADGE_DEFINITIONS: BadgeDefinition[] = [
  {
    id: 'verb_sleuth',
    title: 'Irregular Verb Sleuth',
    description: 'Completed Level 1 (Verb Master) and forged the Chronos Gear.',
    iconName: 'Cog',
  },
  {
    id: 'error_hunter',
    title: 'Grammar Detective',
    description: 'Completed Level 2 and repaired the Grammar Lens.',
    iconName: 'Search',
  },
  {
    id: 'sentence_architect',
    title: 'Sentence Architect',
    description: 'Completed Level 3 and wired the Syntax Coil.',
    iconName: 'Blocks',
  },
  {
    id: 'auxiliary_ace',
    title: 'Auxiliary Ace',
    description: 'Mastered Was, Were, and Did in Level 4.',
    iconName: 'Scale',
  },
  {
    id: 'diary_restorer',
    title: 'Diary Restorer',
    description: 'Completed a Lost Diary entry in Level 5.',
    iconName: 'BookOpen',
  },
  {
    id: 'story_scholar',
    title: 'Reading Scholar',
    description: 'Passed Reading Comprehension in Level 6.',
    iconName: 'Compass',
  },
  {
    id: 'time_machine_savior',
    title: 'Time Machine Savior',
    description: 'Scored 80%+ on Level 7 to defeat the Chronos Guardian!',
    iconName: 'Crown',
  },
  {
    id: 'tense_shifter',
    title: 'Tense Shifter',
    description: 'Passed the Bonus Challenge: Past Tense vs. Present Tense.',
    iconName: 'Sparkles',
  },
  {
    id: 'streak_five',
    title: '5x Chronos Streak',
    description: 'Answered 5 consecutive questions accurately without breaking focus.',
    iconName: 'Flame',
  },
  {
    id: 'gold_champion',
    title: 'Gold Past Tense Champion',
    description: 'Achieved 90% or higher accuracy on any mission.',
    iconName: 'Award',
  },
];

export const ENCOURAGING_CORRECT = [
  'Brilliant work, Time Traveler!',
  'Spot on! Your time machine gears are spinning smoothly.',
  'Excellent grammar instincts!',
  'Chronos Owl hoots in approval — nailed it!',
  'Sharp thinking! That unlocked another timeline spark.',
];

export const ENCOURAGING_WRONG = [
  'Good try! No points deducted — check the grammar clue below.',
  'Almost there! Every time traveler learns from tricky clues.',
  'Keep going! Understanding this rule will power up your next jump.',
  'Nice effort! Take a quick look at the pattern below.',
];
