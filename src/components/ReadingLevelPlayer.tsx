import { useMemo, useState } from 'react';
import { ArrowLeft, BookOpen, Flame, Search } from 'lucide-react';
import { LevelMeta, QuestionAttemptResult, ReadingPassage, ReadingQuestion } from '../types/game';
import { getPointsForDifficulty, getStreakBonus, shuffleOptionsNonRepeating } from '../utils/shuffle';
import { soundEngine } from '../utils/sound';
import { QuestionFeedbackPanel } from './QuestionFeedbackPanel';

interface ReadingLevelPlayerProps {
  levelMeta: LevelMeta;
  passage: ReadingPassage;
  onExitToMap: () => void;
  onCompleteRun: (payload: {
    score: number;
    correctCount: number;
    totalCount: number;
    bestStreakInRun: number;
    results: QuestionAttemptResult[];
    passageId: string;
  }) => void;
}

type PreparedReadingQ =
  | (Extract<ReadingQuestion, { kind: 'passage-mcq' | 'passage-tf' }> & {
      shuffledOptions: string[];
    })
  | Extract<ReadingQuestion, { kind: 'evidence' | 'verb-hunt' }>;

function cleanWordToken(tok: string): string {
  return tok.toLowerCase().replace(/^[^a-z]+|[^a-z]+$/gi, '');
}

export function ReadingLevelPlayer({
  levelMeta,
  passage,
  onExitToMap,
  onCompleteRun,
}: ReadingLevelPlayerProps) {
  const preparedQuestions = useMemo<PreparedReadingQ[]>(() => {
    let prevIdx: number | null = null;
    return passage.questions.map((q): PreparedReadingQ => {
      switch (q.kind) {
        case 'passage-mcq': {
          const { shuffled, correctIndex } = shuffleOptionsNonRepeating(
            q.options,
            (opt) => opt === q.correctAnswer,
            prevIdx
          );
          prevIdx = correctIndex;
          return { ...q, shuffledOptions: shuffled };
        }
        case 'passage-tf':
          return { ...q, shuffledOptions: ['True', 'False'] };
        case 'evidence':
        case 'verb-hunt':
          return q;
      }
    });
  }, [passage]);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [results, setResults] = useState<QuestionAttemptResult[]>([]);

  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [selectedSentenceIdx, setSelectedSentenceIdx] = useState<number | null>(null);
  const [selectedVerbIndices, setSelectedVerbIndices] = useState<number[]>([]);
  const [submittedState, setSubmittedState] = useState<{
    isCorrect: boolean;
    pointsEarned: number;
    streakBonus: number;
    correctDisplay: string;
  } | null>(null);

  const currentQ = preparedQuestions[currentIdx];

  const recordOutcome = (isCorrect: boolean, userDisplay: string, correctDisplay: string) => {
    if (!currentQ || submittedState) return;
    const nextStreak = isCorrect ? streak + 1 : 0;
    const streakBonus = isCorrect ? getStreakBonus(nextStreak) : 0;
    const basePts = isCorrect ? getPointsForDifficulty(currentQ.difficulty) : 0;
    const totalEarned = basePts + streakBonus;

    if (isCorrect) {
      if (nextStreak >= 3) soundEngine.playStreak();
      else soundEngine.playCorrect();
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
        label:
          currentQ.kind === 'evidence'
            ? 'Find Text Evidence'
            : currentQ.kind === 'verb-hunt'
            ? 'Spot Past Verbs'
            : currentQ.kind === 'passage-tf'
            ? 'True or False'
            : 'Comprehension',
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
  };

  const handleAdvance = () => {
    soundEngine.playClick();
    if (currentIdx + 1 < preparedQuestions.length) {
      setCurrentIdx((prev) => prev + 1);
      setSelectedOption(null);
      setSelectedSentenceIdx(null);
      setSelectedVerbIndices([]);
      setSubmittedState(null);
    } else {
      const correctCount = results.filter((r) => r.correct).length;
      onCompleteRun({
        score,
        correctCount,
        totalCount: preparedQuestions.length,
        bestStreakInRun: bestStreak,
        results,
        passageId: passage.id,
      });
    }
  };

  const handleSubmitEvidence = () => {
    if (currentQ.kind !== 'evidence' || selectedSentenceIdx === null || submittedState) return;
    const isCorrect = selectedSentenceIdx === currentQ.correctSentenceIndex;
    recordOutcome(
      isCorrect,
      `Sentence ${selectedSentenceIdx + 1}`,
      `Sentence ${currentQ.correctSentenceIndex + 1}: "${passage.sentences[currentQ.correctSentenceIndex]}"`
    );
  };

  const handleSubmitVerbHunt = () => {
    if (currentQ.kind !== 'verb-hunt' || selectedVerbIndices.length === 0 || submittedState) return;
    const targetSentence = passage.sentences[currentQ.targetSentenceIndex];
    const words = targetSentence.split(/\s+/);
    const chosenWords = selectedVerbIndices.map((idx) => cleanWordToken(words[idx]));
    const expected = [...currentQ.correctVerbTokens].map((w) => w.toLowerCase()).sort();
    const chosenSorted = [...new Set(chosenWords)].sort();
    const isCorrect =
      expected.length === chosenSorted.length &&
      expected.every((val, i) => val === chosenSorted[i]);

    recordOutcome(
      isCorrect,
      chosenSorted.join(', '),
      currentQ.correctVerbTokens.join(', ')
    );
  };

  const progressPct = Math.round(
    ((currentIdx + (submittedState ? 1 : 0)) / preparedQuestions.length) * 100
  );

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      {/* HUD Header */}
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
                {levelMeta.numberLabel} · {passage.topic} · {passage.wordCount} words
              </p>
              <h1 className="text-base sm:text-lg font-bold text-slate-900">{passage.title}</h1>
            </div>
          </div>

          <div className="flex items-center gap-5 font-mono tabular-nums text-sm">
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

      {/* Split Layout: Passage on Left, Question on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Reading Passage Column */}
        <article className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 sm:p-7">
          <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-slate-100">
            <div className="flex items-center gap-2 text-sky-700 text-sm font-semibold">
              <BookOpen className="w-4 h-4" aria-hidden="true" />
              <span>{passage.title}</span>
            </div>
            <span className="text-xs text-slate-500">
              {currentQ.kind === 'evidence'
                ? 'Click a sentence to select evidence'
                : 'Read carefully'}
            </span>
          </div>

          <div className="space-y-2.5 text-base leading-relaxed text-slate-800">
            {passage.sentences.map((sentence, sIdx) => {
              const isEvidenceMode = currentQ.kind === 'evidence';
              const isTargetVerbSentence =
                currentQ.kind === 'verb-hunt' && currentQ.targetSentenceIndex === sIdx;
              const isSelected = selectedSentenceIdx === sIdx;
              const isCorrectEvidence =
                submittedState &&
                currentQ.kind === 'evidence' &&
                currentQ.correctSentenceIndex === sIdx;

              if (isEvidenceMode) {
                return (
                  <button
                    key={sIdx}
                    type="button"
                    disabled={!!submittedState}
                    onClick={() => {
                      soundEngine.playClick();
                      setSelectedSentenceIdx(sIdx);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg border transition-colors ${
                      isCorrectEvidence
                        ? 'bg-emerald-50 border-emerald-400 text-emerald-950 font-medium'
                        : isSelected && submittedState
                        ? 'bg-rose-50 border-rose-300 text-rose-900'
                        : isSelected
                        ? 'bg-sky-50 border-sky-500 text-slate-900 font-medium'
                        : 'bg-white border-transparent hover:bg-slate-50 hover:border-slate-200'
                    } ${!submittedState ? 'cursor-pointer' : 'cursor-default'}`}
                  >
                    <span className="font-mono text-xs font-bold text-slate-400 mr-2">
                      [{sIdx + 1}]
                    </span>
                    {sentence}
                  </button>
                );
              }

              return (
                <p
                  key={sIdx}
                  className={`px-2 py-1 rounded-lg ${
                    isTargetVerbSentence
                      ? 'bg-amber-50 border border-amber-200 text-slate-900 font-medium'
                      : ''
                  }`}
                >
                  <span className="font-mono text-xs font-bold text-slate-400 mr-2">
                    [{sIdx + 1}]
                  </span>
                  {sentence}
                </p>
              );
            })}
          </div>
        </article>

        {/* Interactive Question Column */}
        <section className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 sm:p-7">
          <p className="text-xs font-medium text-slate-500 mb-2">
            Question {currentIdx + 1} · Worth {getPointsForDifficulty(currentQ.difficulty)} pts
          </p>
          <h2 className="text-xl font-bold text-slate-900 leading-snug">{currentQ.prompt}</h2>

          {/* MCQ or True/False */}
          {(currentQ.kind === 'passage-mcq' || currentQ.kind === 'passage-tf') && (
            <div className="mt-5 space-y-3">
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
                    onClick={() => {
                      setSelectedOption(opt);
                      recordOutcome(opt === currentQ.correctAnswer, opt, currentQ.correctAnswer);
                    }}
                    className={`w-full min-h-[48px] text-left px-4 py-3 rounded-xl border text-sm sm:text-base font-medium flex items-center gap-3 transition-all ${btnStyle} ${
                      !submittedState ? 'cursor-pointer' : 'cursor-default'
                    }`}
                  >
                    <span className="w-6 h-6 rounded bg-slate-100 border border-slate-200 text-xs font-mono font-bold text-slate-700 flex items-center justify-center shrink-0">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Evidence Finder */}
          {currentQ.kind === 'evidence' && (
            <div className="mt-5 space-y-4">
              <div className="p-4 rounded-xl bg-sky-50/70 border border-sky-200 text-sm text-slate-800">
                <p className="font-semibold text-sky-900 flex items-center gap-1.5">
                  <Search className="w-4 h-4" aria-hidden="true" />
                  <span>Claim to Prove:</span>
                </p>
                <p className="mt-1 italic">“{currentQ.claim}”</p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm">
                <p className="text-xs font-semibold text-slate-500 mb-1">Selected Evidence:</p>
                {selectedSentenceIdx !== null ? (
                  <p className="text-slate-900 font-medium">
                    [{selectedSentenceIdx + 1}] {passage.sentences[selectedSentenceIdx]}
                  </p>
                ) : (
                  <p className="text-slate-400">
                    Click the matching sentence in the story on the left...
                  </p>
                )}
              </div>

              {!submittedState && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={selectedSentenceIdx === null}
                    onClick={handleSubmitEvidence}
                    className="px-5 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 disabled:bg-slate-200 disabled:text-slate-500 text-white text-sm font-semibold cursor-pointer disabled:cursor-not-allowed"
                  >
                    Submit Evidence
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Verb Hunt */}
          {currentQ.kind === 'verb-hunt' && (
            <div className="mt-5 space-y-4">
              <p className="text-xs text-slate-600">
                Click ONLY the Simple Past tense verbs inside Sentence{' '}
                {currentQ.targetSentenceIndex + 1} below:
              </p>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap gap-2">
                {passage.sentences[currentQ.targetSentenceIndex].split(/\s+/).map((word, wIdx) => {
                  const cleaned = cleanWordToken(word);
                  const isPicked = selectedVerbIndices.includes(wIdx);
                  const isTrueVerb = currentQ.correctVerbTokens
                    .map((v) => v.toLowerCase())
                    .includes(cleaned);

                  let chipClass =
                    'bg-white border-slate-300 hover:border-sky-500 text-slate-900';
                  if (submittedState) {
                    if (isTrueVerb) {
                      chipClass = 'bg-emerald-100 border-emerald-500 text-emerald-950 font-bold';
                    } else if (isPicked) {
                      chipClass = 'bg-rose-100 border-rose-400 text-rose-900';
                    }
                  } else if (isPicked) {
                    chipClass = 'bg-sky-600 border-sky-700 text-white font-semibold';
                  }

                  return (
                    <button
                      key={`${word}_${wIdx}`}
                      type="button"
                      disabled={!!submittedState}
                      onClick={() => {
                        soundEngine.playClick();
                        setSelectedVerbIndices((prev) =>
                          prev.includes(wIdx) ? prev.filter((i) => i !== wIdx) : [...prev, wIdx]
                        );
                      }}
                      className={`px-3 py-2 rounded-lg border text-sm sm:text-base transition-colors min-h-[42px] ${chipClass} ${
                        !submittedState ? 'cursor-pointer' : 'cursor-default'
                      }`}
                    >
                      {word}
                    </button>
                  );
                })}
              </div>

              {!submittedState && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={selectedVerbIndices.length === 0}
                    onClick={handleSubmitVerbHunt}
                    className="px-5 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 disabled:bg-slate-200 disabled:text-slate-500 text-white text-sm font-semibold cursor-pointer disabled:cursor-not-allowed"
                  >
                    Check Selected Verbs
                  </button>
                </div>
              )}
            </div>
          )}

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
      </div>
    </main>
  );
}
