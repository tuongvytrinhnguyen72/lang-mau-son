interface TitleOverlayProps {
  onStart: () => void;
}

export function TitleOverlay({ onStart }: TitleOverlayProps) {
  return (
    <div className="fixed inset-0 z-20 pointer-events-none flex flex-col justify-between p-6 md:p-10">
      {/* Subtle scrim over top-left negative space so title emblem has strong legibility */}
      <div
        className="pointer-events-none fixed inset-x-0 top-0 h-64"
        style={{
          background:
            'linear-gradient(180deg, rgba(15, 28, 46, 0.80) 0%, rgba(15, 28, 46, 0.38) 54%, transparent 100%)',
        }}
      />

      {/* Custom inline SVG crest & title lockup anchored in upper negative space */}
      <div className="relative max-w-xl pointer-events-auto">
        <div className="flex items-center gap-3.5 mb-2">
          <svg
            viewBox="0 0 48 48"
            className="w-11 h-11 shrink-0 drop-shadow-md"
            aria-hidden="true"
          >
            <path
              d="M6 34 L18 14 L26 26 L34 12 L42 34 Z"
              fill="#e2edf7"
              stroke="#1e3a5f"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path d="M18 14 L22 21 L18 19 L14 22 Z" fill="#ffffff" />
            <path d="M34 12 L38 22 L33 19 L30 22 Z" fill="#ffffff" />
            <rect x="4" y="34" width="40" height="5" rx="2.5" fill="#d97706" />
          </svg>
          <div>
            <h1
              className="text-3xl md:text-5xl font-bold tracking-tight text-white leading-tight"
              style={{
                fontFamily: 'var(--font-display)',
                textShadow: '0 2px 14px rgba(15, 23, 42, 0.55)',
              }}
            >
              Mùa Đông Mẫu Sơn
            </h1>
            <p
              className="text-sm md:text-base font-medium text-sky-100 mt-0.5"
              style={{ textShadow: '0 1px 8px rgba(15, 23, 42, 0.65)' }}
            >
              Vượt Qua Rét Hại (&lt;7°C) · Không gian 3D
            </p>
          </div>
        </div>
      </div>

      {/* Bottom primary start CTA + concise borderless control hint */}
      <div className="relative flex flex-col items-start gap-3 pointer-events-auto">
        <div
          className="pointer-events-none fixed inset-x-0 bottom-0 h-44 -z-10"
          style={{
            background:
              'linear-gradient(0deg, rgba(15, 28, 46, 0.72) 0%, rgba(15, 28, 46, 0.25) 60%, transparent 100%)',
          }}
        />
        <button
          type="button"
          data-start="true"
          onClick={onStart}
          className="px-8 py-3.5 rounded-xl bg-[#d97706] hover:bg-[#b45309] active:scale-[0.98] text-white font-bold text-base tracking-wide shadow-lg shadow-slate-950/30 transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          Bắt đầu hành trình
        </button>
        <p className="text-xs md:text-sm text-slate-100/90 font-medium">
          Kéo chuột để xoay 360° · Nhấn Enter để bắt đầu · 4 tình huống thực tế tại Lạng Sơn
        </p>
      </div>
    </div>
  );
}
