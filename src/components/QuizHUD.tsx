import { RotateCcw, ThermometerSnowflake, Volume2, VolumeX } from 'lucide-react';
import type { OptionLetter, QuizQuestion } from '../game/types';
import { getDisplayedOptions, getHealthStatusLabel } from '../game/rules';

interface QuizHUDProps {
  question: QuizQuestion;
  questionNumber: number;
  totalQuestions: number;
  health: number;
  outdoorTempC: number;
  knowledgeScore?: number;
  selectedLetter: OptionLetter | null;
  lockedWrongLetters: OptionLetter[];
  optionOrder?: OptionLetter[];
  phase: 'playing' | 'feedback-correct' | 'feedback-wrong' | 'npc-dialogue';
  muted: boolean;
  freeOrbit: boolean;
  onSelectOption: (letter: OptionLetter) => void;
  onToggleMute: () => void;
  onToggleOrbit: () => void;
  onResetCamera: () => void;
}

export function QuizHUD({
  question,
  questionNumber,
  totalQuestions,
  health,
  outdoorTempC,
  knowledgeScore = 0,
  selectedLetter,
  lockedWrongLetters,
  optionOrder,
  phase,
  muted,
  freeOrbit,
  onSelectOption,
  onToggleMute,
  onToggleOrbit,
  onResetCamera,
}: QuizHUDProps) {
  const displayedOptions = getDisplayedOptions(question, optionOrder);
  const healthBarColor =
    health >= 70 ? '#22c55e' : health >= 45 ? '#f59e0b' : '#ef4444';

  return (
    <div className="fixed inset-0 z-20 pointer-events-none flex flex-col justify-between p-2.5 sm:p-3.5">
      {/* TOP STATUS BAR: compact frosted perimeter HUD */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="glass-panel pointer-events-auto flex flex-wrap items-center gap-2.5 sm:gap-3.5 px-3 py-1.5 rounded-xl border border-white/25 shadow-lg">
          {/* Outdoor Temperature */}
          <div className="flex items-center gap-1.5">
            <ThermometerSnowflake className="w-4 h-4 text-sky-300 shrink-0" aria-hidden="true" />
            <div>
              <div className="text-[10px] font-medium text-sky-100/90 leading-none">
                Rét hại
              </div>
              <div className="text-base font-extrabold text-white tabular-nums leading-tight">
                {outdoorTempC}°C
              </div>
            </div>
          </div>

          <div className="h-7 w-px bg-white/20 hidden sm:block" aria-hidden="true" />

          {/* Health / Warmth Bar */}
          <div className="min-w-[120px] sm:min-w-[148px]">
            <div className="flex items-baseline justify-between gap-2 mb-0.5">
              <span className="text-[10px] font-medium text-slate-100">Thân nhiệt</span>
              <span
                data-testid="health-value"
                className="text-[11px] font-bold tabular-nums text-white"
              >
                {health}%
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-900/65 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${health}%`,
                  backgroundColor: healthBarColor,
                }}
              />
            </div>
            <div className="text-[9.5px] text-slate-200/90 mt-0.5 leading-none">
              {getHealthStatusLabel(health)}
            </div>
          </div>

          <div className="h-7 w-px bg-white/20 hidden md:block" aria-hidden="true" />

          {/* Question Progress */}
          <div className="text-right sm:text-left">
            <div className="text-[10px] font-medium text-amber-200 leading-none">
              Tiến độ
            </div>
            <div
              data-testid="question-progress"
              className="text-base font-extrabold text-white tabular-nums leading-tight"
            >
              {questionNumber}/{totalQuestions}
            </div>
          </div>

          {knowledgeScore > 0 && (
            <>
              <div className="h-7 w-px bg-white/20 hidden sm:block" aria-hidden="true" />
              <div>
                <div className="text-[10px] font-medium text-emerald-200 leading-none">
                  Kiến thức
                </div>
                <div
                  data-testid="knowledge-score"
                  className="text-base font-extrabold text-[#4ade80] tabular-nums leading-tight"
                >
                  +{knowledgeScore}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Right utility buttons */}
        <div className="glass-panel pointer-events-auto flex items-center gap-1 p-1 rounded-xl border border-white/25 shadow-lg">
          <button
            type="button"
            onClick={onToggleOrbit}
            tabIndex={-1}
            className={`px-3 py-2 rounded-lg text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
              freeOrbit
                ? 'bg-sky-600 text-white'
                : 'text-slate-100 hover:bg-white/12'
            }`}
            aria-label={freeOrbit ? 'Quay về góc câu hỏi' : 'Xoay tự do 360 độ'}
          >
            {freeOrbit ? 'Góc 360°' : 'Xoay 360°'}
          </button>
          <button
            type="button"
            onClick={onResetCamera}
            tabIndex={-1}
            className="p-2 rounded-lg text-slate-100 hover:bg-white/12 transition cursor-pointer"
            aria-label="Đưa camera về vị trí khu vực câu hỏi"
            title="Căn lại góc nhìn"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            tabIndex={-1}
            className="p-2 rounded-lg text-slate-100 hover:bg-white/12 transition cursor-pointer"
            aria-label={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
            title={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
          >
            {muted ? <VolumeX className="w-4 h-4 text-rose-300" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* BOTTOM QUESTION PANEL: compact frosted translucent card */}
      {phase === 'playing' && (
        <div className="w-full max-w-3xl mx-auto pointer-events-auto panel-enter">
          <div className="glass-panel rounded-2xl border border-white/25 shadow-2xl p-3 sm:p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
              <div className="text-[11px] font-semibold text-amber-300">
                Câu {questionNumber}: {question.zoneLabel}
              </div>
              <div className="text-[10.5px] text-slate-200/90 hidden sm:block">
                {question.scenarioHint}
              </div>
            </div>
            <h2 className="text-xs sm:text-sm md:text-[15px] font-bold text-white leading-snug mb-2">
              {question.prompt}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5">
              {displayedOptions.map(({ displayLetter, option: opt }) => {
                const isSelected = selectedLetter === opt.letter;
                const wasWrong = lockedWrongLetters.includes(opt.letter);

                let btnStyle =
                  'bg-slate-900/50 hover:bg-slate-800/75 text-slate-50 border-white/20';
                if (wasWrong) {
                  btnStyle =
                    'bg-[#EF4444]/30 text-rose-50 border-[#EF4444] opacity-90 hover:bg-[#EF4444]/40';
                } else if (isSelected && opt.isCorrect) {
                  btnStyle = 'bg-[#22C55E] text-slate-950 border-[#22C55E]';
                }

                return (
                  <button
                    key={opt.letter}
                    type="button"
                    data-option={opt.letter}
                    data-display-letter={displayLetter}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      onSelectOption(opt.letter);
                    }}
                    className={`group flex items-start gap-2 text-left px-2.5 py-2 rounded-xl border transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 ${btnStyle}`}
                  >
                    <span
                      className={`w-5 h-5 rounded-md shrink-0 flex items-center justify-center text-[11px] font-extrabold ${
                        wasWrong
                          ? 'bg-[#EF4444] text-white'
                          : 'bg-white/15 text-amber-200 group-hover:bg-amber-400 group-hover:text-slate-950 transition'
                      }`}
                    >
                      {displayLetter}
                    </span>
                    <span className="text-[11.5px] sm:text-xs leading-snug font-medium">
                      {opt.text}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
