import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Clock,
  Flame,
  GripVertical,
  RotateCcw,
  Shield,
  Sparkles,
} from 'lucide-react';
import { GAME_IMAGES } from '../data/levelsMeta';
import {
  DualBlankQuestion,
  LevelMeta,
  MatchPairsQuestion,
  McqQuestion,
  QuestionAttemptResult,
  StandardQuestion,
  VerbTableQuestion,
} from '../types/game';
import {
  answersMatch,
  getPointsForDifficulty,
  getStreakBonus,
  shuffleArray,
  shuffleOptionsNonRepeating,
} from '../utils/shuffle';
import { soundEngine } from '../utils/sound';
import { GameImage } from './GameImage';
import { QuestionFeedbackPanel } from './QuestionFeedbackPanel';

interface StandardLevelPlayerProps {
  levelMeta: LevelMeta;
  questions: StandardQuestion[];
  calmMode: boolean;
  onExitToMap: () => void;
  onCompleteRun: (payload: {
    score: number;
    correctCount: number;
    totalCount: number;
    bestStreakInRun: number;
    results: QuestionAttemptResult[];
    seenIds: string[];
  }) => void;
}

type PreparedQuestion =
  | (McqQuestion & { shuffledOptions: string[] })
  | (VerbTableQuestion & { shuffledOptions: string[] })
  | (DualBlankQuestion & { shuffledOptions: { label: string; first: string; second: string }[] })
  | (MatchPairsQuestion & { shuffledV1: string[]; shuffledV2: string[] })
  | Exclude<StandardQuestion, McqQuestion | VerbTableQuestion | DualBlankQuestion | MatchPairsQuestion>;

interface TileItem {
  uid: string;
  word: string;
}

export function StandardLevelPlayer({
  levelMeta,
  questions,
  calmMode,
  onExitToMap,
  onCompleteRun,
}: StandardLevelPlayerProps) {
  // Pre-shuffle options once per run with non-repeating correct index
  const preparedQuestions = useMemo<PreparedQuestion[]>(() => {
    let prevIdx: number | null = null;
    return questions.map((q) => {
      if (q.kind === 'mcq' || q.kind === 'verb-table') {
        const { shuffled, correctIndex } = shuffleOptionsNonRepeating(
          q.options,
          (opt) => opt === q.correctAnswer,
          prevIdx
        );
        prevIdx = correctIndex;
        return { ...q, shuffledOptions: shuffled };
      }
      if (q.kind === 'dual-blank') {
        const { shuffled, correctIndex } = shuffleOptionsNonRepeating(
          q.options,
          (opt) => opt.label === q.correctLabel,
          prevIdx
        );
        prevIdx = correctIndex;
        return { ...q, shuffledOptions: shuffled };
      }
      if (q.kind === 'match-pairs') {
        return {
          ...q,
          shuffledV1: shuffleArray(q.pairs.map((p) => p.v1)),
          shuffledV2: shuffleArray(q.pairs.map((p) => p.v2)),
        };
      }
      return q;
    });
  }, [questions]);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [results, setResults] = useState<QuestionAttemptResult[]>([]);

  // Per-question feedback state
  const [submittedState, setSubmittedState] = useState<{
    isCorrect: boolean;
    pointsEarned: number;
    streakBonus: number;
    correctDisplay: string;
  } | null>(null);

  // Interactive states by question type
  const [selectedOption, setSelectedOption] = useState<string | null>(null);

  // Match-pairs state: map from V2 slot -> V1 word placed
  const [matchPlacements, setMatchPlacements] = useState<Record<string, string>>({});
  const [activeV1Chip, setActiveV1Chip] = useState<string | null>(null);

  // Detective state
  const [selectedErrorIdx, setSelectedErrorIdx] = useState<number | null>(null);
  const [rewriteText, setRewriteText] = useState('');

  // Sentence builder state
  const [bankTiles, setBankTiles] = useState<TileItem[]>([]);
  const [placedTiles, setPlacedTiles] = useState<TileItem[]>([]);
  const [draggingUid, setDraggingUid] = useState<string | null>(null);

  // Timer state
  const timerEnabled = levelMeta.hasTimer && !calmMode;
  const [secondsLeft, setSecondsLeft] = useState(levelMeta.timerSecondsPerQuestion);

  const currentQ = preparedQuestions[currentIdx];
  const isBossLevel = levelMeta.id === 7;

  // Reset per-question interactive state whenever currentIdx changes
  useEffect(() => {
    setSubmittedState(null);
    setSelectedOption(null);
    setMatchPlacements({});
    setActiveV1Chip(null);
    setSelectedErrorIdx(null);
    setRewriteText('');
    setSecondsLeft(levelMeta.timerSecondsPerQuestion);

    if (currentQ?.kind === 'builder') {
      const shuffled = shuffleArray(currentQ.wordBank).map((word, idx) => ({
        uid: `${currentQ.id}_${idx}_${word}`,
        word,
      }));
      setBankTiles(shuffled);
      setPlacedTiles([]);
    } else {
      setBankTiles([]);
      setPlacedTiles([]);
    }
  }, [currentIdx, currentQ, levelMeta.timerSecondsPerQuestion]);

  const recordOutcome = useCallback(
    (isCorrect: boolean, userDisplay: string, correctDisplay: string) => {
      if (!currentQ || submittedState) return;

      const nextStreak = isCorrect ? streak + 1 : 0;
      const streakBonus = isCorrect ? getStreakBonus(nextStreak) : 0;
      const basePts = isCorrect ? getPointsForDifficulty(currentQ.difficulty) : 0;
      const totalEarned = basePts + streakBonus;

      if (isCorrect) {
        if (nextStreak >= 3) {
          soundEngine.playStreak();
        } else {
          soundEngine.playCorrect();
        }
      } else {
        soundEngine.playWrong();
      }

      setScore((prev) => prev + totalEarned);
      setStreak(nextStreak);
      setBestStreak((prev) => Math.max(prev, nextStreak));

      setResults((prev) => [
        ...prev,
        {
          questionId: currentQ.id,
          label: currentQ.categoryLabel,
          correct: isCorrect,
          pointsEarned: totalEarned,
          userAnswerDisplay: userDisplay,
          correctAnswerDisplay: correctDisplay,
          feedback: currentQ.feedback,
        },
      ]);

      setSubmittedState({
        isCorrect,
        pointsEarned: totalEarned,
        streakBonus,
        correctDisplay,
      });
    },
    [currentQ, streak, submittedState]
  );

  // Ref for timeout handler so timer effect stays stable
  const handleTimeoutRef = useRef<() => void>(() => {});
  useEffect(() => {
    handleTimeoutRef.current = () => {
      if (!currentQ || submittedState) return;
      let correctDisplay = '';
      if (currentQ.kind === 'mcq' || currentQ.kind === 'verb-table') {
        correctDisplay = currentQ.correctAnswer;
      } else if (currentQ.kind === 'dual-blank') {
        correctDisplay = currentQ.correctLabel;
      } else if (currentQ.kind === 'detective') {
        correctDisplay = currentQ.canonicalRewrite;
      } else if (currentQ.kind === 'builder') {
        correctDisplay = currentQ.canonicalSentence;
      } else if (currentQ.kind === 'match-pairs') {
        correctDisplay = currentQ.pairs.map((p) => `${p.v1} → ${p.v2}`).join(', ');
      }
      recordOutcome(false, 'Time expired', correctDisplay);
    };
  }, [currentQ, submittedState, recordOutcome]);

  // Countdown timer effect
  useEffect(() => {
    if (!timerEnabled || submittedState) return;

    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          handleTimeoutRef.current();
          return 0;
        }
        if (prev <= 6) {
          soundEngine.playTick();
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [timerEnabled, submittedState, currentIdx]);

  const handleAdvance = () => {
    soundEngine.playClick();
    if (currentIdx + 1 < preparedQuestions.length) {
      setCurrentIdx((prev) => prev + 1);
    } else {
      const correctCount = results.filter((r) => r.correct).length;
      onCompleteRun({
        score,
        correctCount,
        totalCount: preparedQuestions.length,
        bestStreakInRun: bestStreak,
        results,
        seenIds: preparedQuestions.map((q) => q.id),
      });
    }
  };

  // Submission handlers by question type
  const handleSelectMcq = (option: string, correctAnswer: string) => {
    if (submittedState) return;
    setSelectedOption(option);
    recordOutcome(option === correctAnswer, option, correctAnswer);
  };

  const handlePlaceMatchPair = (v2Target: string, v1Word: string) => {
    if (submittedState) return;
    soundEngine.playPlaceTile();
    setMatchPlacements((prev) => {
      const next = { ...prev };
      // Remove v1Word if already placed elsewhere
      for (const key of Object.keys(next)) {
        if (next[key] === v1Word) delete next[key];
      }
      next[v2Target] = v1Word;
      return next;
    });
    setActiveV1Chip(null);
  };

  const handleRemoveMatchTarget = (v2Target: string) => {
    if (submittedState) return;
    setMatchPlacements((prev) => {
      const next = { ...prev };
      delete next[v2Target];
      return next;
    });
  };

  const handleCheckMatches = (q: MatchPairsQuestion) => {
    const allCorrect = q.pairs.every((p) => matchPlacements[p.v2] === p.v1);
    const userDisplay = q.pairs
      .map((p) => `${matchPlacements[p.v2] || '?'} → ${p.v2}`)
      .join(', ');
    const correctDisplay = q.pairs.map((p) => `${p.v1} → ${p.v2}`).join(', ');
    recordOutcome(allCorrect, userDisplay, correctDisplay);
  };

  const handleCheckDetective = () => {
    if (currentQ?.kind !== 'detective' || submittedState) return;
    if (selectedErrorIdx === null || !rewriteText.trim()) return;
    const tokenRight = selectedErrorIdx === currentQ.errorTokenIndex;
    const rewriteRight = answersMatch(rewriteText, currentQ.acceptedRewrites);
    recordOutcome(
      tokenRight && rewriteRight,
      `Marked "${currentQ.tokens[selectedErrorIdx]}" → "${rewriteText.trim()}"`,
      currentQ.canonicalRewrite
    );
  };

  const moveTileToPlaced = (uid: string) => {
    if (submittedState) return;
    const found = bankTiles.find((t) => t.uid === uid);
    if (!found) return;
    soundEngine.playPlaceTile();
    setBankTiles((prev) => prev.filter((t) => t.uid !== uid));
    setPlacedTiles((prev) => [...prev, found]);
  };

  const moveTileToBank = (uid: string) => {
    if (submittedState) return;
    const found = placedTiles.find((t) => t.uid === uid);
    if (!found) return;
    soundEngine.playPlaceTile();
    setPlacedTiles((prev) => prev.filter((t) => t.uid !== uid));
    setBankTiles((prev) => [...prev, found]);
  };

  const reorderPlacedTile = (draggedUid: string, targetUid: string) => {
    if (submittedState || draggedUid === targetUid) return;
    setPlacedTiles((prev) => {
      const fromIdx = prev.findIndex((t) => t.uid === draggedUid);
      const toIdx = prev.findIndex((t) => t.uid === targetUid);
      if (fromIdx === -1 || toIdx === -1) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(fromIdx, 1);
      copy.splice(toIdx, 0, moved);
      return copy;
    });
  };

  const handleCheckBuilder = () => {
    if (currentQ?.kind !== 'builder' || submittedState) return;
    const builtSentence = placedTiles.map((t) => t.word).join(' ');
    const isCorrect = answersMatch(builtSentence, currentQ.acceptedSentences);
    recordOutcome(isCorrect, builtSentence || '(empty)', currentQ.canonicalSentence);
  };

  if (!currentQ) return null;

  const progressPct = Math.round(((currentIdx + (submittedState ? 1 : 0)) / preparedQuestions.length) * 100);
  const bossDamageCount = results.filter((r) => r.correct).length;
  const bossMaxHits = Math.ceil(preparedQuestions.length * 0.8);

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      {/* Level HUD Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 mb-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onExitToMap();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Map</span>
            </button>
            <div>
              <p className="text-xs font-medium text-slate-500">
                {levelMeta.numberLabel} · {currentQ.categoryLabel}
              </p>
              <h1 className="text-base sm:text-lg font-bold text-slate-900">{levelMeta.title}</h1>
            </div>
          </div>

          {/* Live HUD Metrics */}
          <div className="flex items-center gap-4 sm:gap-6 font-mono tabular-nums text-sm">
            <div className="text-right">
              <p className="text-[11px] font-sans text-slate-500">Question</p>
              <p className="font-bold text-slate-900">
                {currentIdx + 1} / {preparedQuestions.length}
              </p>
            </div>

            <div className="text-right">
              <p className="text-[11px] font-sans text-slate-500">Score</p>
              <p className="font-bold text-sky-700">{score} pts</p>
            </div>

            <div className="text-right">
              <p className="text-[11px] font-sans text-slate-500">Streak</p>
              <p className="font-bold text-amber-600 flex items-center justify-end gap-1">
                <Flame className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{streak}x</span>
              </p>
            </div>

            {timerEnabled && (
              <div className="text-right">
                <p className="text-[11px] font-sans text-slate-500">Timer</p>
                <p
                  className={`font-bold flex items-center justify-end gap-1 ${
                    secondsLeft <= 8 ? 'text-rose-600' : 'text-slate-900'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{secondsLeft}s</span>
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-4 h-2 w-full bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-sky-600 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Boss Battle Banner for Level 7 */}
        {isBossLevel && (
          <div className="mt-4 pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl overflow-hidden border border-slate-200 shrink-0 bg-indigo-950">
                <GameImage
                  src={GAME_IMAGES.boss}
                  alt="Chronos Guardian final boss"
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <Shield className="w-4 h-4 text-sky-600" aria-hidden="true" />
                  <span>Chronos Guardian Barrier</span>
                </p>
                <p className="text-xs text-slate-600">
                  Score at least 80% ({bossMaxHits}/{preparedQuestions.length} hits) to restore the Main Time Core.
                </p>
              </div>
            </div>
            <div className="text-xs font-mono tabular-nums font-bold text-slate-800">
              Guardian Hits: {bossDamageCount} / {bossMaxHits} needed
            </div>
          </div>
        )}
      </div>

      {/* Main Question Stage */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
        <div className="flex items-center justify-between gap-2 text-xs font-medium text-slate-500 mb-3">
          <span>
            Difficulty: {currentQ.difficulty.charAt(0).toUpperCase() + currentQ.difficulty.slice(1)} · Worth{' '}
            {getPointsForDifficulty(currentQ.difficulty)} pts
          </span>
        </div>

        {/* 1. MCQ Question */}
        {currentQ.kind === 'mcq' && (
          <div>
            {currentQ.miniPassage && (
              <div className="mb-5 p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm sm:text-base text-slate-800 leading-relaxed">
                {currentQ.miniPassage}
              </div>
            )}

            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">{currentQ.prompt}</h2>

            {currentQ.sentenceWithBlank && (
              <p className="mt-4 p-4 sm:p-5 rounded-xl bg-sky-50/70 border border-sky-200 text-lg sm:text-xl font-semibold text-slate-900">
                {currentQ.sentenceWithBlank}
              </p>
            )}

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {currentQ.shuffledOptions.map((opt, idx) => {
                const isSelected = selectedOption === opt;
                const isRight = opt === currentQ.correctAnswer;
                let btnStyle =
                  'bg-white border-slate-200 hover:border-sky-400 hover:bg-sky-50/40 text-slate-900';
                if (submittedState) {
                  if (isRight) {
                    btnStyle = 'bg-emerald-50 border-emerald-500 text-emerald-950 font-bold';
                  } else if (isSelected) {
                    btnStyle = 'bg-rose-50 border-rose-400 text-rose-900';
                  } else {
                    btnStyle = 'bg-slate-50 border-slate-200 text-slate-500';
                  }
                }

                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={!!submittedState}
                    onClick={() => handleSelectMcq(opt, currentQ.correctAnswer)}
                    className={`min-h-[52px] text-left px-4 py-3.5 rounded-xl border text-base font-medium transition-all flex items-center gap-3 ${btnStyle} ${
                      !submittedState ? 'cursor-pointer active:scale-[0.99]' : 'cursor-default'
                    }`}
                  >
                    <span className="w-7 h-7 rounded-md bg-slate-100 border border-slate-200 text-xs font-mono font-bold text-slate-700 flex items-center justify-center shrink-0">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 2. Verb Table Question */}
        {currentQ.kind === 'verb-table' && (
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">{currentQ.prompt}</h2>

            <div className="mt-5 overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-center border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4">Base Form (V1)</th>
                    <th className="py-3 px-4">Simple Past (V2)</th>
                    <th className="py-3 px-4">Past Participle (V3)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="text-lg sm:text-xl font-bold text-slate-900">
                    <td className="py-4 px-4">{currentQ.v1}</td>
                    <td
                      className={`py-4 px-4 ${
                        currentQ.missingSlot === 'v2' ? 'bg-sky-50 text-sky-700 font-mono' : ''
                      }`}
                    >
                      {currentQ.missingSlot === 'v2'
                        ? submittedState
                          ? currentQ.correctAnswer
                          : selectedOption || '_____'
                        : currentQ.v2}
                    </td>
                    <td
                      className={`py-4 px-4 ${
                        currentQ.missingSlot === 'v3' ? 'bg-sky-50 text-sky-700 font-mono' : ''
                      }`}
                    >
                      {currentQ.missingSlot === 'v3'
                        ? submittedState
                          ? currentQ.correctAnswer
                          : selectedOption || '_____'
                        : currentQ.v3}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
              {currentQ.shuffledOptions.map((opt) => {
                const isSelected = selectedOption === opt;
                const isRight = opt === currentQ.correctAnswer;
                let btnStyle =
                  'bg-white border-slate-200 hover:border-sky-400 hover:bg-sky-50/40 text-slate-900';
                if (submittedState) {
                  if (isRight) {
                    btnStyle = 'bg-emerald-50 border-emerald-500 text-emerald-950 font-bold';
                  } else if (isSelected) {
                    btnStyle = 'bg-rose-50 border-rose-400 text-rose-900';
                  } else {
                    btnStyle = 'bg-slate-50 border-slate-200 text-slate-500';
                  }
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={!!submittedState}
                    onClick={() => handleSelectMcq(opt, currentQ.correctAnswer)}
                    className={`min-h-[48px] px-4 py-3 rounded-xl border text-base font-semibold transition-all ${btnStyle} ${
                      !submittedState ? 'cursor-pointer' : 'cursor-default'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 3. Drag-and-Drop Match Pairs Question */}
        {currentQ.kind === 'match-pairs' && (
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">{currentQ.prompt}</h2>
            <p className="mt-1 text-sm text-slate-600">
              Drag any V1 verb onto its matching V2 slot, or click a V1 word then click its V2 partner.
            </p>

            {/* Available V1 Chips */}
            <div className="mt-5 p-4 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-xs font-semibold text-slate-500 mb-2.5">V1 Base Verbs</p>
              <div className="flex flex-wrap gap-2.5">
                {currentQ.shuffledV1.map((v1Word) => {
                  const isPlaced = Object.values(matchPlacements).includes(v1Word);
                  const isActive = activeV1Chip === v1Word;
                  return (
                    <button
                      key={v1Word}
                      type="button"
                      disabled={!!submittedState || isPlaced}
                      draggable={!submittedState && !isPlaced}
                      onDragStart={(e) => {
                        e.dataTransfer.setData('text/plain', v1Word);
                      }}
                      onClick={() => {
                        soundEngine.playClick();
                        setActiveV1Chip(isActive ? null : v1Word);
                      }}
                      className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border text-sm font-bold transition-all min-h-[44px] ${
                        isPlaced
                          ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-default'
                          : isActive
                          ? 'bg-sky-600 border-sky-700 text-white cursor-pointer'
                          : 'bg-white border-slate-300 hover:border-sky-500 text-slate-900 cursor-grab active:cursor-grabbing'
                      }`}
                    >
                      <GripVertical className="w-3.5 h-3.5 opacity-50" aria-hidden="true" />
                      <span>{v1Word}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* V2 Drop Slots */}
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {currentQ.shuffledV2.map((v2Word) => {
                const placedV1 = matchPlacements[v2Word];
                const expectedV1 = currentQ.pairs.find((p) => p.v2 === v2Word)?.v1;
                const slotCorrect = submittedState && placedV1 === expectedV1;
                const slotWrong = submittedState && placedV1 !== expectedV1;

                return (
                  <div
                    key={v2Word}
                    onDragOver={(e) => {
                      if (!submittedState) e.preventDefault();
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      const droppedWord = e.dataTransfer.getData('text/plain');
                      if (droppedWord) handlePlaceMatchPair(v2Word, droppedWord);
                    }}
                    onClick={() => {
                      if (submittedState) return;
                      if (activeV1Chip) {
                        handlePlaceMatchPair(v2Word, activeV1Chip);
                      } else if (placedV1) {
                        handleRemoveMatchTarget(v2Word);
                      }
                    }}
                    className={`rounded-xl border p-4 flex items-center justify-between gap-3 transition-colors min-h-[60px] ${
                      slotCorrect
                        ? 'bg-emerald-50 border-emerald-400'
                        : slotWrong
                        ? 'bg-rose-50 border-rose-300'
                        : activeV1Chip
                        ? 'bg-sky-50/70 border-sky-400 border-dashed cursor-pointer'
                        : 'bg-white border-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {placedV1 ? (
                        <span className="px-3 py-1.5 rounded-lg bg-sky-100 text-sky-900 font-bold text-sm">
                          {placedV1}
                        </span>
                      ) : (
                        <span className="px-3 py-1.5 rounded-lg border border-dashed border-slate-300 text-xs text-slate-400">
                          Drop V1 here
                        </span>
                      )}
                      <span className="text-slate-400 font-mono">→</span>
                    </div>

                    <span className="font-mono text-base font-bold text-slate-900">{v2Word}</span>
                  </div>
                );
              })}
            </div>

            {!submittedState && (
              <div className="mt-5 flex justify-end">
                <button
                  type="button"
                  disabled={Object.keys(matchPlacements).length < currentQ.pairs.length}
                  onClick={() => handleCheckMatches(currentQ)}
                  className="px-5 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 disabled:bg-slate-200 disabled:text-slate-500 text-white text-sm font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  Check Matches
                </button>
              </div>
            )}
          </div>
        )}

        {/* 4. Grammar Detective Question */}
        {currentQ.kind === 'detective' && (
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">{currentQ.prompt}</h2>

            {/* Step 1: Click Error Token */}
            <div className="mt-5">
              <p className="text-xs font-semibold text-slate-600 mb-2">
                Step 1: Click the word with the grammar mistake
              </p>
              <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap gap-2">
                {currentQ.tokens.map((tok, idx) => {
                  const isSelected = selectedErrorIdx === idx;
                  const isTrueError = idx === currentQ.errorTokenIndex;
                  let tokenClass =
                    'bg-white border-slate-300 hover:border-sky-500 text-slate-900';
                  if (submittedState) {
                    if (isTrueError) {
                      tokenClass = 'bg-emerald-100 border-emerald-500 text-emerald-950 font-bold';
                    } else if (isSelected) {
                      tokenClass = 'bg-rose-100 border-rose-400 text-rose-900';
                    }
                  } else if (isSelected) {
                    tokenClass = 'bg-amber-100 border-amber-500 text-amber-950 font-bold';
                  }

                  return (
                    <button
                      key={`${tok}_${idx}`}
                      type="button"
                      disabled={!!submittedState}
                      onClick={() => {
                        soundEngine.playClick();
                        setSelectedErrorIdx(idx);
                      }}
                      className={`px-3.5 py-2 rounded-lg border text-base sm:text-lg font-medium transition-all min-h-[44px] ${tokenClass} ${
                        !submittedState ? 'cursor-pointer' : 'cursor-default'
                      }`}
                    >
                      {tok}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Rewrite Sentence */}
            <div className="mt-5">
              <label
                htmlFor="detective-rewrite"
                className="block text-xs font-semibold text-slate-600 mb-2"
              >
                Step 2: Rewrite the complete sentence correctly
              </label>
              <input
                id="detective-rewrite"
                type="text"
                disabled={!!submittedState}
                value={rewriteText}
                onChange={(e) => setRewriteText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !submittedState) {
                    handleCheckDetective();
                  }
                }}
                placeholder="Type the corrected sentence here..."
                className="w-full px-4 py-3 text-base border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-600 disabled:bg-slate-50"
              />
            </div>

            {!submittedState && (
              <div className="mt-5 flex justify-end">
                <button
                  type="button"
                  disabled={selectedErrorIdx === null || !rewriteText.trim()}
                  onClick={handleCheckDetective}
                  className="px-5 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 disabled:bg-slate-200 disabled:text-slate-500 text-white text-sm font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  Submit Correction
                </button>
              </div>
            )}
          </div>
        )}

        {/* 5. Sentence Construction Builder Question */}
        {currentQ.kind === 'builder' && (
          <div>
            <p className="text-xs font-semibold text-sky-700 mb-1">
              Target Type · {currentQ.sentenceType}
            </p>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">{currentQ.instruction}</h2>

            {currentQ.sourceSentence && (
              <p className="mt-3 px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm sm:text-base text-slate-700">
                <span className="font-semibold text-slate-900">Original Sentence: </span>
                “{currentQ.sourceSentence}”
              </p>
            )}

            {/* Sentence Drop Zone */}
            <div className="mt-5">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-semibold text-slate-600">
                  Your Sentence (drag to reorder or click tiles to remove)
                </p>
                {!submittedState && placedTiles.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setBankTiles((prev) => [...prev, ...placedTiles]);
                      setPlacedTiles([]);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Clear</span>
                  </button>
                )}
              </div>

              <div
                onDragOver={(e) => {
                  if (!submittedState) e.preventDefault();
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  const uid = e.dataTransfer.getData('text/plain');
                  if (uid && bankTiles.some((t) => t.uid === uid)) {
                    moveTileToPlaced(uid);
                  }
                  setDraggingUid(null);
                }}
                className="min-h-[82px] p-4 rounded-xl border-2 border-dashed border-sky-300 bg-sky-50/40 flex flex-wrap items-center gap-2"
              >
                {placedTiles.length === 0 ? (
                  <span className="text-sm text-slate-400">
                    Click or drag word tiles here in the right order...
                  </span>
                ) : (
                  placedTiles.map((tile) => (
                    <button
                      key={tile.uid}
                      type="button"
                      disabled={!!submittedState}
                      draggable={!submittedState}
                      onDragStart={(e) => {
                        setDraggingUid(tile.uid);
                        e.dataTransfer.setData('text/plain', tile.uid);
                      }}
                      onDragOver={(e) => {
                        if (!submittedState) e.preventDefault();
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        if (draggingUid && placedTiles.some((t) => t.uid === draggingUid)) {
                          reorderPlacedTile(draggingUid, tile.uid);
                        } else {
                          const uid = e.dataTransfer.getData('text/plain');
                          if (uid) moveTileToPlaced(uid);
                        }
                        setDraggingUid(null);
                      }}
                      onClick={() => moveTileToBank(tile.uid)}
                      className="px-3.5 py-2 rounded-lg bg-white border border-sky-400 text-slate-900 font-semibold text-base shadow-xs hover:bg-rose-50 hover:border-rose-300 transition-colors min-h-[44px] cursor-pointer"
                    >
                      {tile.word}
                    </button>
                  ))
                )}
              </div>
            </div>

            {/* Word Bank Tray */}
            <div className="mt-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-xs font-semibold text-slate-500 mb-2.5">Word Bank</p>
              <div className="flex flex-wrap gap-2">
                {bankTiles.length === 0 ? (
                  <span className="text-xs text-slate-500">All word tiles placed!</span>
                ) : (
                  bankTiles.map((tile) => (
                    <button
                      key={tile.uid}
                      type="button"
                      disabled={!!submittedState}
                      draggable={!submittedState}
                      onDragStart={(e) => {
                        setDraggingUid(tile.uid);
                        e.dataTransfer.setData('text/plain', tile.uid);
                      }}
                      onClick={() => moveTileToPlaced(tile.uid)}
                      className="px-3.5 py-2 rounded-lg bg-white border border-slate-300 hover:border-sky-500 text-slate-900 font-semibold text-base min-h-[44px] cursor-pointer"
                    >
                      {tile.word}
                    </button>
                  ))
                )}
              </div>
            </div>

            {!submittedState && (
              <div className="mt-5 flex justify-end">
                <button
                  type="button"
                  disabled={placedTiles.length === 0}
                  onClick={handleCheckBuilder}
                  className="px-5 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 disabled:bg-slate-200 disabled:text-slate-500 text-white text-sm font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  Check Sentence
                </button>
              </div>
            )}
          </div>
        )}

        {/* 6. Dual Blank (Bonus Challenge: Past vs Present) */}
        {currentQ.kind === 'dual-blank' && (
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-700 mb-2">
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>Time Clue Switch · 25 Bonus Points</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">{currentQ.prompt}</h2>

            <p className="mt-5 p-5 rounded-xl bg-amber-50/60 border border-amber-200 text-lg sm:text-xl font-medium text-slate-900 leading-relaxed">
              {currentQ.parts[0]}
              <span className="inline-block px-2.5 py-0.5 mx-1 rounded bg-white border border-amber-300 font-mono font-bold text-sky-700">
                {selectedOption
                  ? currentQ.shuffledOptions.find((o) => o.label === selectedOption)?.first
                  : `___ (${currentQ.blank1Hint})`}
              </span>
              {currentQ.parts[1]}
              <span className="inline-block px-2.5 py-0.5 mx-1 rounded bg-white border border-amber-300 font-mono font-bold text-sky-700">
                {selectedOption
                  ? currentQ.shuffledOptions.find((o) => o.label === selectedOption)?.second
                  : `___ (${currentQ.blank2Hint})`}
              </span>
              {currentQ.parts[2]}
            </p>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {currentQ.shuffledOptions.map((opt, idx) => {
                const isSelected = selectedOption === opt.label;
                const isRight = opt.label === currentQ.correctLabel;
                let btnStyle =
                  'bg-white border-slate-200 hover:border-amber-400 hover:bg-amber-50/40 text-slate-900';
                if (submittedState) {
                  if (isRight) {
                    btnStyle = 'bg-emerald-50 border-emerald-500 text-emerald-950 font-bold';
                  } else if (isSelected) {
                    btnStyle = 'bg-rose-50 border-rose-400 text-rose-900';
                  } else {
                    btnStyle = 'bg-slate-50 border-slate-200 text-slate-500';
                  }
                }

                return (
                  <button
                    key={opt.label}
                    type="button"
                    disabled={!!submittedState}
                    onClick={() => handleSelectMcq(opt.label, currentQ.correctLabel)}
                    className={`min-h-[52px] text-left px-4 py-3.5 rounded-xl border text-base font-semibold transition-all flex items-center gap-3 ${btnStyle} ${
                      !submittedState ? 'cursor-pointer' : 'cursor-default'
                    }`}
                  >
                    <span className="w-7 h-7 rounded-md bg-slate-100 border border-slate-200 text-xs font-mono font-bold text-slate-700 flex items-center justify-center shrink-0">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className="font-mono">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Post-Answer Feedback & Explanation */}
        {submittedState && (
          <QuestionFeedbackPanel
            isCorrect={submittedState.isCorrect}
            pointsEarned={submittedState.pointsEarned}
            streakBonus={submittedState.streakBonus}
            encouragingSeed={currentIdx}
            correctAnswerDisplay={submittedState.correctDisplay}
            feedback={currentQ.feedback}
            isLastQuestion={currentIdx + 1 === preparedQuestions.length}
            onNext={handleAdvance}
          />
        )}
      </section>
    </main>
  );
}
