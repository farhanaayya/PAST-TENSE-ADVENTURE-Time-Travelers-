import { ArrowRight, CheckCircle2, HelpCircle, Sparkles } from 'lucide-react';
import { GrammarFeedback } from '../types/game';
import { ENCOURAGING_CORRECT, ENCOURAGING_WRONG } from '../data/levelsMeta';

interface QuestionFeedbackPanelProps {
  isCorrect: boolean;
  pointsEarned: number;
  streakBonus: number;
  encouragingSeed: number;
  correctAnswerDisplay: string;
  feedback: GrammarFeedback;
  isLastQuestion: boolean;
  onNext: () => void;
}

export function QuestionFeedbackPanel({
  isCorrect,
  pointsEarned,
  streakBonus,
  encouragingSeed,
  correctAnswerDisplay,
  feedback,
  isLastQuestion,
  onNext,
}: QuestionFeedbackPanelProps) {
  const headline = isCorrect
    ? ENCOURAGING_CORRECT[encouragingSeed % ENCOURAGING_CORRECT.length]
    : ENCOURAGING_WRONG[encouragingSeed % ENCOURAGING_WRONG.length];

  return (
    <div
      role="status"
      aria-live="polite"
      className={`animate-pop-in mt-6 rounded-xl border p-5 sm:p-6 ${
        isCorrect
          ? 'bg-emerald-50/70 border-emerald-200 text-slate-900'
          : 'bg-amber-50/80 border-amber-200 text-slate-900'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-200/80">
        <div className="flex items-start gap-3">
          {isCorrect ? (
            <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
          ) : (
            <HelpCircle className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
          )}
          <div>
            <p className="text-base font-bold text-slate-900">
              {isCorrect ? 'Correct Answer' : 'Not Quite Right — 0 Points Deducted'}
            </p>
            <p className="text-sm text-slate-700 mt-0.5">{headline}</p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0 font-mono tabular-nums text-sm">
          {isCorrect ? (
            <span className="font-bold text-emerald-700">
              +{pointsEarned} pts
              {streakBonus > 0 ? ` (includes +${streakBonus} streak)` : ''}
            </span>
          ) : (
            <span className="font-semibold text-amber-800">0 pts deducted</span>
          )}
        </div>
      </div>

      <div className="mt-4 space-y-3 text-sm leading-relaxed">
        {!isCorrect && (
          <p className="text-slate-900">
            <span className="font-semibold text-slate-700">Correct Answer: </span>
            <span className="font-bold text-emerald-800">{correctAnswerDisplay}</span>
          </p>
        )}

        <p className="text-slate-800">
          <span className="font-semibold text-slate-900">Why: </span>
          {feedback.explanation}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
          <div className="rounded-lg bg-white border border-slate-200 p-3.5">
            <p className="text-xs font-semibold text-sky-700 mb-1">
              Grammar Rule · {feedback.ruleTitle}
            </p>
            <p className="font-mono text-xs sm:text-sm font-semibold text-slate-900">
              {feedback.ruleFormula}
            </p>
          </div>

          <div className="rounded-lg bg-white border border-slate-200 p-3.5">
            <p className="text-xs font-semibold text-slate-600 mb-1 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
              <span>Similar Example</span>
            </p>
            <p className="text-sm text-slate-800 italic">“{feedback.exampleSentence}”</p>
          </div>
        </div>
      </div>

      <div className="mt-5 flex justify-end">
        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold transition-all active:scale-[0.98] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
        >
          <span>{isLastQuestion ? 'View Mission Report' : 'Next Challenge'}</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
