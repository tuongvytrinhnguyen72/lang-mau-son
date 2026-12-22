import { AlertTriangle, CheckCircle2, ArrowRight, RotateCcw } from 'lucide-react';
import type { OptionLetter, QuizQuestion } from '../game/types';

interface FeedbackBannerProps {
  question: QuizQuestion;
  selectedLetter: OptionLetter;
  displayLetter?: OptionLetter;
  isCorrect: boolean;
  isLastQuestion: boolean;
  onRetry: () => void;
  onContinue: () => void;
}

export function FeedbackBanner({
  question,
  selectedLetter,
  displayLetter,
  isCorrect,
  isLastQuestion,
  onRetry,
  onContinue,
}: FeedbackBannerProps) {
  const chosen = question.options.find((o) => o.letter === selectedLetter);
  if (!chosen) return null;
  const shownLetter = displayLetter ?? chosen.letter;

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 p-2.5 sm:p-3.5 pointer-events-none flex justify-center">
      <div
        className={`w-full max-w-2xl pointer-events-auto rounded-2xl border-2 shadow-2xl p-3 sm:p-3.5 panel-enter ${
          isCorrect
            ? 'glass-panel-correct border-[#22C55E]'
            : 'glass-panel-wrong border-[#EF4444]'
        }`}
        role="status"
        aria-live="polite"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            {isCorrect ? (
              <CheckCircle2 className="w-7 h-7 text-[#22C55E] shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <AlertTriangle className="w-7 h-7 text-[#EF4444] shrink-0 mt-0.5" aria-hidden="true" />
            )}
            <div className="min-w-0">
              <div className="text-xs font-bold mb-1.5 flex flex-wrap items-center gap-2">
                <span className={isCorrect ? 'text-[#4ade80]' : 'text-[#f87171]'}>
                  {isCorrect ? 'Đúng rồi · Good Ending' : 'Chưa đúng · Bad Ending'}
                </span>
                <span className="text-slate-300 font-medium">
                  · {chosen.healthDelta > 0 ? `+${chosen.healthDelta}%` : `${chosen.healthDelta}%`} thân nhiệt
                </span>
              </div>
              <div
                className="flex items-start gap-2 rounded-lg px-2.5 py-1.5 mb-2 text-xs font-semibold"
                style={{
                  backgroundColor: isCorrect ? '#22C55E' : '#EF4444',
                  color: isCorrect ? '#052e16' : '#ffffff',
                }}
              >
                <span className="font-extrabold shrink-0">{shownLetter}.</span>
                <span className="leading-snug">{chosen.text}</span>
              </div>
              <h3 className="text-base sm:text-lg font-extrabold text-white leading-snug">
                {chosen.feedbackTitle}
              </h3>
              <p className="text-xs sm:text-sm text-slate-100/90 mt-1 leading-relaxed max-w-2xl">
                {chosen.feedbackDetail}
              </p>
            </div>
          </div>

          <div className="shrink-0 flex sm:flex-col items-stretch gap-2">
            {isCorrect ? (
              <button
                type="button"
                data-action="continue"
                onClick={onContinue}
                className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#22C55E] hover:bg-[#16a34a] text-slate-950 font-extrabold text-sm transition cursor-pointer whitespace-nowrap shadow-md"
              >
                <span>{isLastQuestion ? 'Xem tổng kết' : 'Tiếp tục hành trình'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                data-action="retry"
                onClick={onRetry}
                className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#EF4444] hover:bg-[#dc2626] text-white font-extrabold text-sm transition cursor-pointer whitespace-nowrap shadow-md"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Thử lại tình huống này</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
