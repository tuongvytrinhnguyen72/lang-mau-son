import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  HelpCircle,
  Loader2,
  RotateCcw,
  Send,
  Sparkles,
} from 'lucide-react';
import {
  MINH_DIALOGUE,
  MINH_FULL_SOLUTION,
  MINH_HINT,
  MINH_PROGRESSIVE_HINTS,
} from '../game/npcEssay';
import type { EssayGradeResult } from '../game/types';

interface NpcDialoguePanelProps {
  attempts: number;
  hintCount: number;
  loading: boolean;
  result: EssayGradeResult | null;
  draft: string;
  onDraftChange: (value: string) => void;
  onSubmit: (answer: string) => void;
  onRetry: () => void;
  onContinue: () => void;
}

export function NpcDialoguePanel({
  attempts,
  hintCount,
  loading,
  result,
  draft,
  onDraftChange,
  onSubmit,
  onRetry,
  onContinue,
}: NpcDialoguePanelProps) {
  const [showHint, setShowHint] = useState(false);
  const [showFullSolution, setShowFullSolution] = useState(false);

  const isHintMode = result?.trang_thai === 'can_goi_y';
  const hasWrongPoints = Boolean(result && !isHintMode && result.wrongPoints.length > 0);
  const isPartialOnly = Boolean(result && !result.passed && !isHintMode && !hasWrongPoints);
  const canRevealSolution = attempts >= 2 && result && !result.passed && !isHintMode;
  const activeHint =
    hintCount >= 2 ? MINH_PROGRESSIVE_HINTS.level2 : MINH_PROGRESSIVE_HINTS.level1;

  const visibleCardCount = result
    ? [
        result.correctPoints.length,
        hasWrongPoints ? result.wrongPoints.length : 0,
        result.missingPoints.length,
      ].filter((n) => n > 0).length
    : 0;
  const resultWidthClass = isHintMode
    ? 'max-w-2xl'
    : visibleCardCount <= 1
      ? 'max-w-xl'
      : visibleCardCount === 2
        ? 'max-w-2xl'
        : 'max-w-3xl';
  const resultGridClass =
    visibleCardCount <= 1
      ? 'grid-cols-1'
      : visibleCardCount === 2
        ? 'grid-cols-1 md:grid-cols-2'
        : 'grid-cols-1 md:grid-cols-3';

  const handleSubmit = () => {
    if (!loading && draft.trim().length > 0) {
      onSubmit(draft.trim());
    }
  };

  return (
    <div className="fixed inset-0 z-20 pointer-events-none flex flex-col justify-between px-3 pb-3 pt-16 sm:px-4 sm:pb-4 sm:pt-[72px]">
      {/* Compact frosted speech bubble from NPC Minh anchored in upper-left/top, keeping both 3D friends clear */}
      <div className="w-full max-w-xl mx-auto sm:mx-0 sm:ml-4 pointer-events-auto panel-enter">
        <div className="glass-speech relative rounded-2xl border border-sky-300/70 shadow-xl px-3.5 py-2.5 text-slate-900">
          <div className="flex items-center justify-between gap-2 mb-0.5">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-sky-900">
              <span className="w-2 h-2 rounded-full bg-blue-600" aria-hidden="true" />
              Bạn Minh · Bên cột nhiệt kế 4°C
            </span>
            <span className="text-[10px] font-semibold text-slate-600">
              Thử thách tự luận
            </span>
          </div>
          <p className="text-xs sm:text-[13px] font-medium leading-snug text-slate-900">
            “{MINH_DIALOGUE}”
          </p>
        </div>
      </div>

      {/* Bottom compact frosted translucent essay input OR color-coded grading cards */}
      <div className={`w-full ${result ? resultWidthClass : 'max-w-3xl'} mx-auto pointer-events-auto panel-enter`}>
        {!result ? (
          <div className="glass-panel rounded-2xl border border-white/25 shadow-2xl p-3 sm:p-3.5">
            {showHint && (
              <div className="mb-2 rounded-xl border border-[#F59E0B]/70 bg-[#F59E0B]/20 px-3 py-1.5 text-[11px] sm:text-xs text-amber-100 leading-snug">
                {MINH_HINT}
              </div>
            )}

            <label htmlFor="minh-essay-input" className="sr-only">
              Nhập câu trả lời giải thích cho bạn Minh
            </label>
            <textarea
              id="minh-essay-input"
              data-testid="minh-essay-input"
              rows={2}
              value={draft}
              onChange={(e) => onDraftChange(e.target.value)}
              onKeyDown={(e) => {
                if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                  e.preventDefault();
                  handleSubmit();
                }
              }}
              placeholder="Gõ lời giải thích của bạn (vì sao Lạng Sơn lạnh có băng giá, còn miền Nam vẫn nắng ấm)..."
              className="w-full resize-none rounded-xl border border-white/20 bg-slate-950/55 px-3 py-2 text-xs sm:text-sm text-white placeholder:text-slate-300/80 focus:outline-none focus:ring-2 focus:ring-sky-400"
            />

            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                data-action="npc-hint"
                onClick={() => setShowHint((v) => !v)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-amber-300/45 bg-amber-500/20 hover:bg-amber-500/30 text-amber-100 text-xs font-semibold transition cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>{showHint ? 'Ẩn gợi ý' : 'Gợi ý'}</span>
              </button>

              <div className="flex items-center gap-2">
                {attempts > 0 && (
                  <span className="text-[11px] text-slate-200/85">
                    Lần thử: {attempts + 1}
                  </span>
                )}
                <button
                  type="button"
                  data-action="npc-submit"
                  disabled={loading || draft.trim().length === 0}
                  onClick={handleSubmit}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-60 disabled:cursor-not-allowed text-slate-950 font-extrabold text-xs sm:text-sm transition cursor-pointer shadow-md"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Đang chấm...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>Gửi câu trả lời cho Minh</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        ) : isHintMode ? (
          <div
            data-testid="npc-hint-panel"
            className="rounded-2xl border-2 border-[#3B82F6] bg-[#EFF6FF]/96 backdrop-blur-md shadow-2xl p-3.5 sm:p-4 text-[#1E40AF] max-h-[46vh] overflow-y-auto"
            role="status"
            aria-live="polite"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <div className="text-sm sm:text-[15px] font-extrabold text-[#1E40AF] leading-tight">
                💡 Gợi ý từ bạn Minh
              </div>
              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 border border-[#3B82F6]/35 text-[#1E40AF]">
                {hintCount >= 2 ? 'Gợi ý sát hơn · Lần 2' : 'Gợi ý nhẹ · Lần 1'}
              </span>
            </div>

            <p className="text-xs sm:text-[13px] leading-relaxed text-[#1E40AF] font-medium mb-2.5">
              “{activeHint.message}”
            </p>

            <div className="flex flex-wrap items-center gap-1.5 mb-3">
              <span className="text-[11px] font-bold text-[#1E40AF]/80">Từ khóa gợi mở:</span>
              {activeHint.keywords.map((kw) => (
                <span
                  key={kw}
                  className="inline-flex items-center rounded-md border border-[#3B82F6]/45 bg-white/85 px-2 py-0.5 text-[11px] font-bold text-[#1E40AF]"
                >
                  {kw}
                </span>
              ))}
            </div>

            {showFullSolution && (
              <div className="mb-3 rounded-xl border border-[#3B82F6]/50 bg-white/90 px-3 py-2 text-xs text-[#1E3A8A] leading-relaxed">
                <strong className="text-[#1E40AF]">Minh giải thích trọn vẹn: </strong>
                {MINH_FULL_SOLUTION}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                data-action="npc-retry"
                onClick={() => {
                  setShowFullSolution(false);
                  onRetry();
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                  hintCount >= 2
                    ? 'border border-[#3B82F6] bg-white hover:bg-blue-50 text-[#1E40AF]'
                    : 'bg-[#3B82F6] hover:bg-[#2563EB] text-white shadow-md'
                }`}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Thử trả lời lại</span>
              </button>

              {hintCount >= 2 && !showFullSolution && (
                <button
                  type="button"
                  data-action="npc-reveal-solution"
                  onClick={() => setShowFullSolution(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#3B82F6] hover:bg-[#2563EB] text-white font-extrabold text-xs transition cursor-pointer shadow-md"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Nghe Minh giải thích trọn vẹn &amp; Tiếp tục</span>
                </button>
              )}

              {hintCount >= 2 && showFullSolution && (
                <button
                  type="button"
                  data-action="npc-continue"
                  onClick={onContinue}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#22C55E] hover:bg-[#16a34a] text-slate-950 font-extrabold text-xs sm:text-sm transition cursor-pointer shadow-md"
                >
                  <span>Tiếp tục sang Câu hỏi 2</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        ) : (
          <div
            data-testid="npc-result-panel"
            className={`${
              result.passed
                ? 'glass-panel-correct border-[#22C55E]/80'
                : isPartialOnly
                  ? 'glass-panel border-[#F59E0B]/85'
                  : 'glass-panel-wrong border-[#EF4444]/80'
            } rounded-2xl border-2 shadow-2xl p-3 sm:p-3.5 max-h-[44vh] overflow-y-auto`}
            role="status"
            aria-live="polite"
          >
            {/* Compact header summary */}
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-2 min-w-0">
                {result.passed ? (
                  <CheckCircle2 className="w-5 h-5 text-[#22C55E] shrink-0" />
                ) : isPartialOnly ? (
                  <HelpCircle className="w-5 h-5 text-[#F59E0B] shrink-0" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-[#EF4444] shrink-0" />
                )}
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-extrabold text-white leading-tight">
                    {result.passed
                      ? 'Đạt yêu cầu! (+15 điểm kiến thức)'
                      : isPartialOnly
                        ? 'Gần đúng rồi — Bạn bổ sung thêm ý nhé!'
                        : 'Chưa chính xác — Cùng chỉnh lại chút nhé!'}
                  </div>
                  <div className="text-[11px] text-slate-100/90 leading-snug">
                    {result.summary}
                  </div>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-md bg-white/12 text-slate-100 shrink-0">
                <Sparkles className="w-3 h-3 text-amber-300" />
                {result.source === 'gemini' ? 'Chấm thông minh' : 'Chấm nhanh'}
              </span>
            </div>

            {/* Color-coded cards: Green (Right) · Red (STRICTLY scientific misconceptions) · Amber (Missing/vague) */}
            <div className={`grid ${resultGridClass} gap-2 mb-2.5`}>
              {result.correctPoints.length > 0 && (
                <div className="rounded-xl border border-[#22C55E]/80 bg-[#22C55E]/22 p-2.5">
                  <div className="text-[11px] font-extrabold text-[#4ade80] mb-1">
                    Ý ĐÚNG ({result.correctPoints.length})
                  </div>
                  <ul className="space-y-1 text-[11px] text-emerald-50 leading-snug">
                    {result.correctPoints.map((pt, i) => (
                      <li key={i}>• {pt}</li>
                    ))}
                  </ul>
                </div>
              )}

              {hasWrongPoints && (
                <div className="rounded-xl border border-[#EF4444]/80 bg-[#EF4444]/24 p-2.5">
                  <div className="text-[11px] font-extrabold text-[#fca5a5] mb-1">
                    CHƯA ĐÚNG / HIỂU NHẦM
                  </div>
                  <ul className="space-y-1 text-[11px] text-rose-50 leading-snug">
                    {result.wrongPoints.map((pt, i) => (
                      <li key={i}>• {pt}</li>
                    ))}
                  </ul>
                </div>
              )}

              {result.missingPoints.length > 0 && (
                <div className="rounded-xl border border-[#F59E0B]/80 bg-[#F59E0B]/22 p-2.5">
                  <div className="text-[11px] font-extrabold text-[#fcd34d] mb-1">
                    Ý CÒN THIẾU ({result.missingPoints.length})
                  </div>
                  <ul className="space-y-1 text-[11px] text-amber-50 leading-snug">
                    {result.missingPoints.map((pt, i) => (
                      <li key={i}>• {pt}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {showFullSolution && (
              <div className="mb-2.5 rounded-xl border border-sky-300/60 bg-sky-950/60 px-3 py-2 text-[11px] sm:text-xs text-sky-50 leading-relaxed">
                <strong className="text-sky-300">Lời giải đầy đủ: </strong>
                {MINH_FULL_SOLUTION}
              </div>
            )}

            {/* Action buttons */}
            <div className="flex flex-wrap items-center justify-end gap-2">
              {result.passed ? (
                <button
                  type="button"
                  data-action="npc-continue"
                  onClick={onContinue}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#22C55E] hover:bg-[#16a34a] text-slate-950 font-extrabold text-xs sm:text-sm transition cursor-pointer shadow-md"
                >
                  <span>Tiếp tục sang Câu hỏi 2</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    data-action="npc-retry"
                    onClick={() => {
                      setShowFullSolution(false);
                      onRetry();
                    }}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-bold text-xs transition cursor-pointer shadow-md ${
                      isPartialOnly
                        ? 'bg-[#F59E0B] hover:bg-[#D97706] text-slate-950'
                        : 'bg-[#EF4444] hover:bg-[#dc2626] text-white'
                    }`}
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{isPartialOnly ? 'Bổ sung câu trả lời' : 'Sửa lại câu trả lời'}</span>
                  </button>
                  {canRevealSolution && !showFullSolution && (
                    <button
                      type="button"
                      data-action="npc-reveal-solution"
                      onClick={() => setShowFullSolution(true)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs transition cursor-pointer shadow-md"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Xem lời giải đầy đủ &amp; Đi tiếp</span>
                    </button>
                  )}
                  {canRevealSolution && showFullSolution && (
                    <button
                      type="button"
                      data-action="npc-continue"
                      onClick={onContinue}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-extrabold text-xs transition cursor-pointer shadow-md"
                    >
                      <span>Tiếp tục sang Câu hỏi 2</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
