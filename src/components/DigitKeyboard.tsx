import React, { useEffect } from 'react';
import { DIGIT_COLORS } from '../utils/gameLogic';
import { DigitMark } from '../types/game';
import { Delete, Check, RotateCcw } from 'lucide-react';

interface DigitKeyboardProps {
  onDigitInput: (digit: number) => void;
  onDelete: () => void;
  onClear: () => void;
  onSubmit: () => void;
  onNavigateSlot: (direction: 'left' | 'right') => void;
  isReadyToSubmit: boolean;
  digitMarks: Record<number, DigitMark>;
  disabled: boolean;
  currentGuess: (number | null)[];
  layout?: 'horizontal' | 'side-dock';
  compactMobile?: boolean;
}

export const DigitKeyboard: React.FC<DigitKeyboardProps> = ({
  onDigitInput,
  onDelete,
  onClear,
  onSubmit,
  onNavigateSlot,
  isReadyToSubmit,
  digitMarks,
  disabled,
  currentGuess,
  layout = 'horizontal',
  compactMobile = false,
}) => {
  // Global physical keyboard support
  useEffect(() => {
    if (disabled) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't intercept if an input or textarea is active
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) {
        return;
      }

      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        onDigitInput(parseInt(e.key, 10));
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        onDelete();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (isReadyToSubmit) {
          onSubmit();
        }
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        onNavigateSlot('left');
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        onNavigateSlot('right');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [disabled, onDigitInput, onDelete, onSubmit, onNavigateSlot, isReadyToSubmit]);

  // Set of digits already used in current active guess
  const usedDigitsInGuess = new Set(currentGuess.filter((d): d is number => d !== null));

  const isSideDock = layout === 'side-dock';

  return (
    <div
      className={
        isSideDock
          ? 'w-full flex flex-col gap-2 shrink-0 select-none'
          : `w-full max-w-4xl mx-auto flex flex-col ${compactMobile ? 'gap-1 sm:gap-2' : 'gap-1.5 sm:gap-2'} shrink-0 select-none`
      }
    >
      {/* 10 Digit Buttons (0 - 9): Auf Smartphone 2x5, im Mobil-Vollbild etwas kompakter zugunsten größerer Kombinations-Kästchen */}
      <div
        className={
          isSideDock
            ? 'grid grid-cols-5 gap-1.5'
            : `grid grid-cols-5 sm:grid-cols-10 ${compactMobile ? 'gap-1 sm:gap-1.5 md:gap-2' : 'gap-1.5 sm:gap-1.5 md:gap-2'}`
        }
      >
        {Array.from({ length: 10 }).map((_, digit) => {
          const color = DIGIT_COLORS[digit];
          const mark = digitMarks[digit] || 'neutral';
          const isEliminated = mark === 'eliminated';
          const isConfirmed = mark === 'confirmed';
          const isUsedInCurrentGuess = usedDigitsInGuess.has(digit);

          return (
            <button
              key={`numpad-${digit}`}
              disabled={disabled || isUsedInCurrentGuess}
              onClick={() => onDigitInput(digit)}
              title={
                isUsedInCurrentGuess
                  ? `Ziffer ${digit} ist bereits im aktuellen Tipp enthalten`
                  : `Ziffer ${digit} wählen`
              }
              className={`${
                isSideDock
                  ? 'h-10 rounded-lg text-base font-extrabold'
                  : compactMobile
                  ? 'h-9 sm:h-12 md:h-13 lg:h-11 rounded-lg sm:rounded-xl text-base sm:text-lg md:text-xl lg:text-lg font-extrabold'
                  : 'h-11 sm:h-12 md:h-13 lg:h-11 rounded-lg sm:rounded-xl text-lg sm:text-lg md:text-xl lg:text-lg font-extrabold'
              } flex items-center justify-center font-mono transition-all relative select-none shadow-sm ${
                disabled
                  ? 'opacity-40 cursor-not-allowed bg-slate-900 border border-slate-800 text-slate-600'
                  : isUsedInCurrentGuess
                  ? 'bg-slate-900/90 border border-slate-700/80 text-slate-500 opacity-40 cursor-not-allowed scale-95'
                  : isEliminated
                  ? 'bg-slate-900/90 border border-slate-800 text-slate-500 opacity-60 hover:opacity-90 hover:border-slate-700'
                  : `${color.bg} ${color.text} border-2 ${color.border} hover:brightness-110 active:scale-95 shadow-sm`
              }`}
            >
              <span>{digit}</span>

              {/* Status Mark Dot / Indicator */}
              <div className="absolute top-0.5 right-0.5 flex items-center gap-0.5 pointer-events-none">
                {isConfirmed && (
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 ring-1 ring-slate-900" title="Im Code bestätigt" />
                )}
                {isEliminated && (
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 ring-1 ring-slate-900" title="Ausgeschlossen" />
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Control Actions Row - Groß und gut bedienbar auf Smartphone, Tablet & Desktop */}
      {isSideDock ? (
        <div className="flex flex-col gap-1.5">
          <div className="flex items-stretch gap-1.5">
            <button
              onClick={onClear}
              disabled={disabled}
              title="Gesamte Zeile leeren"
              className="flex-1 min-h-[38px] py-2 px-2 rounded-lg bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-slate-100 font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-1.5 disabled:opacity-40 active:scale-95"
            >
              <RotateCcw className="w-4 h-4 text-slate-300 shrink-0" />
              <span>Leeren</span>
            </button>

            <button
              onClick={onDelete}
              disabled={disabled}
              title="Zuletzt eingegebene Ziffer löschen (Backspace)"
              className="flex-1 min-h-[38px] py-2 px-2 rounded-lg bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-slate-100 font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-1.5 disabled:opacity-40 active:scale-95"
            >
              <Delete className="w-4 h-4 text-rose-400 shrink-0" />
              <span>Löschen</span>
            </button>
          </div>

          <button
            onClick={onSubmit}
            disabled={disabled || !isReadyToSubmit}
            className={`w-full min-h-[44px] py-2.5 px-3 rounded-lg font-extrabold text-sm sm:text-base tracking-wide transition-all flex items-center justify-center gap-2 shadow-md ${
              isReadyToSubmit && !disabled
                ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 hover:brightness-110 active:scale-95 shadow-emerald-500/25 ring-1 ring-emerald-400/60'
                : 'bg-slate-900 border border-slate-800 text-slate-500 cursor-not-allowed opacity-50'
            }`}
          >
            <Check className="w-5 h-5 stroke-[2.5] shrink-0" />
            <span>Code prüfen</span>
          </button>
        </div>
      ) : (
        <div className={`flex items-stretch ${compactMobile ? 'gap-1 sm:gap-2.5' : 'gap-1.5 sm:gap-2.5'}`}>
          <button
            onClick={onClear}
            disabled={disabled}
            title="Gesamte Zeile leeren"
            className={`flex-1 ${
              compactMobile
                ? 'min-h-[36px] sm:min-h-[46px] md:min-h-[50px] py-1.5 sm:py-2.5'
                : 'min-h-[42px] sm:min-h-[46px] md:min-h-[50px] py-2 sm:py-2.5'
            } px-2 sm:px-4 rounded-lg sm:rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-slate-100 font-bold text-xs sm:text-sm md:text-base transition-all flex items-center justify-center gap-1.5 sm:gap-2 disabled:opacity-40 active:scale-95 whitespace-nowrap`}
          >
            <RotateCcw className="w-3.5 h-3.5 sm:w-5 sm:h-5 text-slate-300 shrink-0" />
            <span>
              <span className="hidden sm:inline">Alles </span>
              <span className="sm:hidden">Leeren</span>
              <span className="hidden sm:inline">leeren</span>
            </span>
          </button>

          <button
            onClick={onDelete}
            disabled={disabled}
            title="Zuletzt eingegebene Ziffer löschen (Backspace)"
            className={`flex-1 ${
              compactMobile
                ? 'min-h-[36px] sm:min-h-[46px] md:min-h-[50px] py-1.5 sm:py-2.5'
                : 'min-h-[42px] sm:min-h-[46px] md:min-h-[50px] py-2 sm:py-2.5'
            } px-2 sm:px-4 rounded-lg sm:rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-slate-100 font-bold text-xs sm:text-sm md:text-base transition-all flex items-center justify-center gap-1.5 sm:gap-2 disabled:opacity-40 active:scale-95 whitespace-nowrap`}
          >
            <Delete className="w-3.5 h-3.5 sm:w-5 sm:h-5 text-rose-400 shrink-0" />
            <span>Löschen</span>
          </button>

          <button
            onClick={onSubmit}
            disabled={disabled || !isReadyToSubmit}
            className={`flex-[1.7] sm:flex-[2] ${
              compactMobile
                ? 'min-h-[36px] sm:min-h-[46px] md:min-h-[50px] py-1.5 sm:py-2.5'
                : 'min-h-[42px] sm:min-h-[46px] md:min-h-[50px] py-2 sm:py-2.5'
            } px-2.5 sm:px-5 rounded-lg sm:rounded-xl font-extrabold text-xs sm:text-base md:text-lg tracking-wide transition-all flex items-center justify-center gap-1.5 sm:gap-2 shadow-md whitespace-nowrap ${
              isReadyToSubmit && !disabled
                ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 hover:brightness-110 active:scale-95 shadow-emerald-500/25 ring-1 ring-emerald-400/60'
                : 'bg-slate-900 border border-slate-800 text-slate-500 cursor-not-allowed opacity-50'
            }`}
          >
            <Check className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5] shrink-0" />
            <span>Code prüfen</span>
          </button>
        </div>
      )}
    </div>
  );
};
