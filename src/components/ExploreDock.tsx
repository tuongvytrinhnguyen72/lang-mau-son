import { useState } from 'react';
import { ChevronDown, ChevronUp, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { CAMERA_PRESETS } from '../game/zones';
import type { EnvironmentState, ZoneId } from '../game/types';

interface ExploreDockProps {
  activeZone: ZoneId;
  env: EnvironmentState;
  muted: boolean;
  onSelectZone: (zoneId: ZoneId) => void;
  onToggleProp: (prop: 'coat' | 'vent' | 'tarp' | 'mulch') => void;
  onToggleMute: () => void;
  onReplay: () => void;
}

const ZONE_ORDER: ZoneId[] = ['overview', 'house', 'kitchen', 'courtyard', 'garden-barn'];

export function ExploreDock({
  activeZone,
  env,
  muted,
  onSelectZone,
  onToggleProp,
  onToggleMute,
  onReplay,
}: ExploreDockProps) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="fixed inset-x-0 bottom-0 z-20 p-2.5 sm:p-3.5 pointer-events-none flex flex-col items-center">
      {/* Single responsive top row preventing overlap on mobile viewports */}
      <div className="fixed inset-x-0 top-0 p-2.5 sm:p-3.5 flex items-start justify-between gap-2 pointer-events-none">
        <div className="glass-panel min-w-0 pointer-events-auto px-3 py-1.5 rounded-xl border border-white/25 shadow-lg">
          <div className="text-xs font-bold text-white truncate">
            Nhà Mẫu Sơn
          </div>
          <div className="text-[10.5px] text-sky-100 truncate hidden sm:block">
            Kéo chuột xoay 360° · Cuộn để phóng to
          </div>
          <div className="text-[10px] text-sky-100 truncate sm:hidden">
            Xoay 360° tự do
          </div>
        </div>

        <div className="glass-panel shrink-0 pointer-events-auto flex items-center gap-1 p-1 rounded-xl border border-white/25 shadow-lg">
          <button
            type="button"
            onClick={onReplay}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-white bg-[#d97706] hover:bg-[#b45309] transition cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" />
            <span>Chơi lại</span>
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            className="p-2 rounded-lg text-slate-100 hover:bg-white/15 transition cursor-pointer shrink-0"
            aria-label={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
          >
            {muted ? <VolumeX className="w-4 h-4 text-rose-300" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Collapsible bottom dock */}
      <div className="pointer-events-auto flex flex-col items-center max-w-[min(920px,95vw)] w-full">
        <button
          type="button"
          onClick={() => setCollapsed((v) => !v)}
          className="glass-panel flex items-center gap-1.5 px-3 py-1 mb-1.5 rounded-full text-[11px] font-semibold text-white border border-white/25 shadow cursor-pointer transition hover:bg-slate-800/80"
        >
          {collapsed ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          <span>{collapsed ? 'Mở bảng điều khiển' : 'Thu gọn'}</span>
        </button>

        {!collapsed && (
          <div className="glass-panel w-full rounded-2xl border border-white/25 shadow-2xl p-2.5 flex flex-col md:flex-row items-center justify-between gap-2">
            {/* Zone jump buttons */}
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {ZONE_ORDER.map((z) => (
                <button
                  key={z}
                  type="button"
                  onClick={() => onSelectZone(z)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                    activeZone === z
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-slate-800 text-slate-100 hover:bg-slate-700'
                  }`}
                >
                  {CAMERA_PRESETS[z].label}
                </button>
              ))}
            </div>

            <div className="hidden md:block h-7 w-px bg-white/15" aria-hidden="true" />

            {/* Interactive 3D prop toggles */}
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              <button
                type="button"
                onClick={() => onToggleProp('coat')}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer whitespace-nowrap ${
                  env.hasWarmCoat
                    ? 'bg-emerald-600/30 border-emerald-400 text-emerald-100'
                    : 'bg-slate-800/80 border-slate-600 text-slate-300'
                }`}
              >
                Áo ấm
              </button>
              <button
                type="button"
                onClick={() => onToggleProp('vent')}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer whitespace-nowrap ${
                  env.kitchenVentOpen
                    ? 'bg-emerald-600/30 border-emerald-400 text-emerald-100'
                    : 'bg-slate-800/80 border-slate-600 text-slate-300'
                }`}
              >
                Cửa sổ bếp
              </button>
              <button
                type="button"
                onClick={() => onToggleProp('tarp')}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer whitespace-nowrap ${
                  env.barnTarpActive
                    ? 'bg-sky-600/30 border-sky-400 text-sky-100'
                    : 'bg-slate-800/80 border-slate-600 text-slate-300'
                }`}
              >
                Bạt chuồng bò
              </button>
              <button
                type="button"
                onClick={() => onToggleProp('mulch')}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer whitespace-nowrap ${
                  env.gardenMulchActive
                    ? 'bg-amber-600/30 border-amber-400 text-amber-100'
                    : 'bg-slate-800/80 border-slate-600 text-slate-300'
                }`}
              >
                Che phủ rau
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
