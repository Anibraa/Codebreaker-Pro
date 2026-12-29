import React, { useState, useEffect } from 'react';
import { DigitMark } from '../types/game';
import { DIGIT_COLORS } from '../utils/gameLogic';
import { ChevronDown, ChevronUp, Check, X, RotateCcw } from 'lucide-react';

interface DeductionMatrixProps {
  digitMarks: Record<number, DigitMark>;
  onToggleMark: (digit: number) => void;
  onClearMarks: () => void;
  autoExcludeZeroHits: boolean;
  onToggleAutoExclude: () => void;
  defaultOpen?: boolean;
}

export const DeductionMatrix: React.FC<DeductionMatrixProps> = ({
  digitMarks,
  onToggleMark,
  onClearMarks,
  autoExcludeZeroHits,
  onToggleAutoExclude,
  defaultOpen = true,
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  const confirmedCount = Object.values(digitMarks).filter(m => m === 'confirmed').length;
  const eliminatedCount = Object.values(digitMarks).filter(m => m === 'eliminated').length;

  return (
    <div className="w-full bg-slate-900/70 border border-slate-800 rounded-xl overflow-hidden shadow-md backdrop-blur-sm shrink-0 select-none">
      {/* Header bar / Toggle */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-3 py-0.5 sm:py-1 flex items-center justify-between text-left hover:bg-slate-800/40 transition-colors"
      >
        <div className="flex items-center gap-2">
          <span className="text-[10px] sm:text-[11px] font-bold text-slate-300 tracking-wide">
            Deduktions-Notizblock
          </span>
          <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] text-slate-400">
            <span>·</span>
            <span className="text-emerald-400 font-semibold">{confirmedCount} im Code</span>
            <span>·</span>
            <span className="text-rose-400 font-semibold">{eliminatedCount} ausgeschlossen</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[10px] text-slate-400 hidden sm:inline">
            {isOpen ? 'Kompakt' : 'Aufklappen'}
          </span>
          {isOpen ? <ChevronUp className="w-3.5 h-3.5 text-slate-400" /> : <ChevronDown className="w-3.5 h-3.5 text-slate-400" />}
        </div>
      </button>

      {/* Expandable Notizblock Panel */}
      {isOpen && (
        <div className="px-3 pb-2 pt-0.5 border-t border-slate-800/60 flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2 text-[10px] text-slate-400">
            <span className="truncate">
              Tippe Ziffer: <span className="text-emerald-400 font-medium">Bestätigt</span> / <span className="text-rose-400 font-medium">Ausgeschlossen</span>
            </span>

            <div className="flex items-center gap-2.5 shrink-0">
              <label className="flex items-center gap-1 cursor-pointer text-slate-300 hover:text-white select-none">
                <input
                  type="checkbox"
                  checked={autoExcludeZeroHits}
                  onChange={onToggleAutoExclude}
                  className="rounded border-slate-700 bg-slate-950 text-emerald-500 focus:ring-emerald-500/30 w-3 h-3"
                />
                <span className="text-[10px]">Auto-Ausschluss</span>
              </label>

              <button
                onClick={onClearMarks}
                title="Alle Notizen leeren"
                className="flex items-center gap-0.5 text-slate-400 hover:text-rose-300 transition-colors"
              >
                <RotateCcw className="w-2.5 h-2.5" />
                <span className="text-[10px]">Leeren</span>
              </button>
            </div>
          </div>

          {/* Grid of 10 digits */}
          <div className="grid grid-cols-10 gap-1 sm:gap-1.5">
            {Array.from({ length: 10 }).map((_, digit) => {
              const mark = digitMarks[digit] || 'neutral';

              return (
                <button
                  key={`matrix-digit-${digit}`}
                  onClick={() => onToggleMark(digit)}
                  className={`h-7 sm:h-8 rounded-lg flex items-center justify-center font-mono text-xs sm:text-sm font-bold border transition-all ${
                    mark === 'confirmed'
                      ? 'bg-emerald-950/80 border-emerald-500/80 text-emerald-300 shadow-sm shadow-emerald-500/20 ring-1 ring-emerald-500/30'
                      : mark === 'eliminated'
                      ? 'bg-rose-950/70 border-rose-500/70 text-rose-400 line-through opacity-60'
                      : 'bg-slate-950/90 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <span>{digit}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
