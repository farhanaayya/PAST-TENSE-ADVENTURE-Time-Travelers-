import { useMemo, useState } from 'react';
import { ArrowLeft, BookOpen, Flame, GripVertical } from 'lucide-react';
import { DiaryStory, LevelMeta, QuestionAttemptResult } from '../types/game';
import { getStreakBonus, shuffleOptionsNonRepeating } from '../utils/shuffle';
import { soundEngine } from '../utils/sound';
import { QuestionFeedbackPanel } from './QuestionFeedbackPanel';

interface StoryLevelPlayerProps {
  levelMeta: LevelMeta;
  story: DiaryStory;
  onExitToMap: () => void;
  onCompleteRun: (payload: {
    score: number;
    correctCount: number;
    totalCount: number;
    bestStreakInRun: number;
    results: QuestionAttemptResult[];
    storyId: string;
  }) => void;
}

export function StoryLevelPlayer({
  levelMeta,
  story,
  onExitToMap,
  onCompleteRun,
}: StoryLevelPlayerProps) {
  const preparedBlanks = useMemo(() => {
    let prevIdx: number | null = null;
    return story.blanks.map((b) => {
      const { shuffled, correctIndex } = shuffleOptionsNonRepeating(
        b.options,
        (opt) => opt === b.correctAnswer,
        prevIdx
      );
      prevIdx = correctIndex;
      return { ...b, shuffledOptions: shuffled };
    });
  }, [story]);

  const [activeBlankIdx, setActiveBlankIdx] = useState(0);
  const [filledAnswers, setFilledAnswers] = useState<
    Record<string, { answer: string; isCorrect: boolean }>
  >({});
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [results, setResults] = useState<QuestionAttemptResult[]>([]);
  const [feedbackState, setFeedbackState] = useState<{
    isCorrect: boolean;
    pointsEarned: number;
    streakBonus: number;
  } | null>(null);

  const activeBlank = preparedBlanks[activeBlankIdx];

  const handleChooseOption = (option: string) => {
    if (!activeBlank || feedbackState) return;

    const isCorrect = option === activeBlank.correctAnswer;
    const nextStreak = isCorrect ? streak + 1 : 0;
    const streakBonus = isCorrect ? getStreakBonus(nextStreak) : 0;
    const basePts = isCorrect ? 15 : 0;
    const totalEarned = basePts + streakBonus;

    if (isCorrect) {
      if (nextStreak >= 3) soundEngine.playStreak();
      else soundEngine.playCorrect();
    } else {
      soundEngine.playWrong();
    }

    setFilledAnswers((prev) => ({
      ...prev,
      [activeBlank.id]: { answer: activeBlank.correctAnswer, isCorrect },
    }));
    setScore((prev) => prev + totalEarned);
    setStreak(nextStreak);
    setBestStreak((prev) => Math.max(prev, nextStreak));
    setResults((prev) => [
      ...prev,
      {
        questionId: activeBlank.id,
        label: `Verb (${activeBlank.baseVerb})`,
        correct: isCorrect,
        pointsEarned: totalEarned,
        userAnswerDisplay: option,
        correctAnswerDisplay: activeBlank.correctAnswer,
        feedback: activeBlank.feedback,
      },
    ]);
    setFeedbackState({ isCorrect, pointsEarned: totalEarned, streakBonus });
  };

  const handleAdvance = () => {
    soundEngine.playClick();
    if (activeBlankIdx + 1 < preparedBlanks.length) {
      setActiveBlankIdx((prev) => prev + 1);
      setFeedbackState(null);
    } else {
      const correctCount = results.filter((r) => r.correct).length;
      onCompleteRun({
        score,
        correctCount,
        totalCount: preparedBlanks.length,
        bestStreakInRun: bestStreak,
        results,
        storyId: story.id,
      });
    }
  };

  const progressPct = Math.round(
    ((activeBlankIdx + (feedbackState ? 1 : 0)) / preparedBlanks.length) * 100
  );

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      {/* HUD */}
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
                {levelMeta.numberLabel} · {story.eraLabel}
              </p>
              <h1 className="text-base sm:text-lg font-bold text-slate-900">{story.title}</h1>
            </div>
          </div>

          <div className="flex items-center gap-5 font-mono tabular-nums text-sm">
            <div className="text-right">
              <p className="text-[11px] font-sans text-slate-500">Blank</p>
              <p className="font-bold text-slate-900">
                {activeBlankIdx + 1} / {preparedBlanks.length}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[11px] font-sans text-slate-500">Score</p>
              <p className="font-bold text-sky-700">{score} pts</p>
            </div>
            <div className="text-right">
              <p className="text-[11px] font-sans text-slate-500">Streak</p>
              <p className="font-bold text-amber-600 flex items-center gap-1">
                <Flame className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{streak}x</span>
              </p>
            </div>
          </div>
        </div>

        <div className="mt-4 h-2 w-full bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-sky-600 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Diary Page */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
        <div className="flex items-center justify-between gap-2 pb-4 mb-5 border-b border-slate-100">
          <div className="flex items-center gap-2 text-amber-800 font-semibold text-sm">
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            <span>Lost Diary Entry · {story.dateLabel}</span>
          </div>
          <span className="text-xs text-slate-500">Drag or click a verb to fill the highlighted slot</span>
        </div>

        <div className="rounded-xl bg-amber-50/45 border border-amber-200/80 p-5 sm:p-7 text-base sm:text-lg leading-[2.1] text-slate-900">
          {story.contentTokens.map((token, idx) => {
            if (token.type === 'text') {
              return <span key={idx}>{token.value}</span>;
            }
            const blankIndex = preparedBlanks.findIndex((b) => b.id === token.blankId);
            const filled = filledAnswers[token.blankId];
            const isActive = blankIndex === activeBlankIdx && !feedbackState;

            if (filled) {
              return (
                <span
                  key={token.blankId}
                  className={`inline-block mx-1 px-2.5 py-0.5 rounded-md border font-mono text-sm sm:text-base font-bold ${
                    filled.isCorrect
                      ? 'bg-emerald-100 border-emerald-400 text-emerald-900'
                      : 'bg-amber-100 border-amber-400 text-amber-950'
                  }`}
                >
                  {filled.answer}
                </span>
              );
            }

            return (
              <span
                key={token.blankId}
                onDragOver={(e) => {
                  if (isActive) e.preventDefault();
                }}
                onDrop={(e) => {
                  if (!isActive) return;
                  e.preventDefault();
                  const dropped = e.dataTransfer.getData('text/plain');
                  if (dropped) handleChooseOption(dropped);
                }}
                className={`inline-block mx-1 px-3 py-0.5 rounded-md border font-mono text-sm sm:text-base font-semibold transition-all ${
                  isActive
                    ? 'bg-sky-100 border-sky-500 text-sky-900 ring-2 ring-sky-300'
                    : 'bg-white border-dashed border-slate-300 text-slate-400'
                }`}
              >
                {isActive ? `#${blankIndex + 1} _____` : `#${blankIndex + 1}`}
              </span>
            );
          })}
        </div>

        {/* Active Verb Selection Chips */}
        {activeBlank && !feedbackState && (
          <div className="mt-6">
            <p className="text-sm font-bold text-slate-900 mb-3">
              Blank #{activeBlankIdx + 1}: Choose or drag the correct past form for “
              <span className="text-sky-700 font-mono">{activeBlank.baseVerb}</span>”
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {activeBlank.shuffledOptions.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  draggable
                  onDragStart={(e) => e.dataTransfer.setData('text/plain', opt)}
                  onClick={() => handleChooseOption(opt)}
                  className="min-h-[48px] px-4 py-3 rounded-xl bg-white border border-slate-300 hover:border-sky-500 hover:bg-sky-50/50 text-slate-900 font-semibold text-base flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.98]"
                >
                  <GripVertical className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                  <span>{opt}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {feedbackState && activeBlank && (
          <QuestionFeedbackPanel
            isCorrect={feedbackState.isCorrect}
            pointsEarned={feedbackState.pointsEarned}
            streakBonus={feedbackState.streakBonus}
            encouragingSeed={activeBlankIdx}
            correctAnswerDisplay={activeBlank.correctAnswer}
            feedback={activeBlank.feedback}
            isLastQuestion={activeBlankIdx + 1 === preparedBlanks.length}
            onNext={handleAdvance}
          />
        )}
      </section>
    </main>
  );
}
