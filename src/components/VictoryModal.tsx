import { Compass, RotateCcw } from 'lucide-react';
import { getRankBadge } from '../game/rules';

interface VictoryModalProps {
  health: number;
  wrongAttempts: number;
  completedCount: number;
  knowledgeScore?: number;
  onReplay: () => void;
  onExplore: () => void;
}

export function VictoryModal({
  health,
  wrongAttempts,
  completedCount,
  knowledgeScore = 0,
  onReplay,
  onExplore,
}: VictoryModalProps) {
  const rank = getRankBadge(health, wrongAttempts);

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4 pointer-events-auto">
      <div
        className="glass-panel w-full max-w-lg rounded-3xl border border-amber-300/45 shadow-2xl p-5 sm:p-6 text-center panel-enter"
        role="dialog"
        aria-modal="true"
        aria-labelledby="victory-title"
      >
        {/* Custom SVG emblem badge */}
        <svg viewBox="0 0 96 96" className="w-20 h-20 mx-auto mb-3" aria-hidden="true">
          <circle cx="48" cy="48" r="42" fill="#1e3a5f" stroke="#fbbf24" strokeWidth="4" />
          <path
            d="M20 62 L38 30 L50 48 L62 28 L76 62 Z"
            fill="#e0f2fe"
            stroke="#0f172a"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path d="M38 30 L44 41 L38 38 L32 42 Z" fill="#ffffff" />
          <path d="M62 28 L68 42 L61 38 L56 42 Z" fill="#ffffff" />
          <rect x="18" y="62" width="60" height="8" rx="4" fill="#d97706" />
          <circle cx="48" cy="20" r="6" fill="#fbbf24" />
        </svg>

        <p className="text-xs font-bold text-amber-300 mb-1">
          Hoàn thành thử thách mùa đông
        </p>
        <h2
          id="victory-title"
          className="text-2xl sm:text-3xl font-bold text-white leading-tight"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {rank.title}
        </h2>
        <p className="text-sm text-slate-200 mt-2 leading-relaxed max-w-md mx-auto">
          {rank.subtitle}
        </p>

        {/* Mastery metrics */}
        <div className={`grid ${knowledgeScore > 0 ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-3'} gap-2 my-4`}>
          <div className="rounded-xl bg-slate-900/50 border border-white/15 p-2.5">
            <div className="text-[11px] text-slate-200">Thân nhiệt</div>
            <div className="text-lg font-extrabold text-[#4ade80] tabular-nums">{health}%</div>
          </div>
          <div className="rounded-xl bg-slate-900/50 border border-white/15 p-2.5">
            <div className="text-[11px] text-slate-200">Tình huống</div>
            <div className="text-lg font-extrabold text-white tabular-nums">{completedCount}/4</div>
          </div>
          <div className="rounded-xl bg-slate-900/50 border border-white/15 p-2.5">
            <div className="text-[11px] text-slate-200">Chọn lại</div>
            <div className="text-lg font-extrabold text-amber-300 tabular-nums">{wrongAttempts}</div>
          </div>
          {knowledgeScore > 0 && (
            <div className="rounded-xl bg-slate-900/50 border border-emerald-400/35 p-2.5">
              <div className="text-[11px] text-emerald-200">Tự luận Minh</div>
              <div className="text-lg font-extrabold text-[#4ade80] tabular-nums">+{knowledgeScore}</div>
            </div>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5 justify-center">
          <button
            type="button"
            data-start="true"
            onClick={onReplay}
            className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#d97706] hover:bg-[#b45309] text-white font-bold text-sm transition cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-4 h-4 shrink-0" />
            <span>Chơi lại</span>
          </button>
          <button
            type="button"
            data-action="explore"
            onClick={onExplore}
            className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-sm transition cursor-pointer whitespace-nowrap shrink-0"
          >
            <Compass className="w-4 h-4 shrink-0" />
            <span>Tự do khám phá nhà Mẫu Sơn</span>
          </button>
        </div>
      </div>
    </div>
  );
}
