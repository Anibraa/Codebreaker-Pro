import React from 'react';
import { GameMode, GameStatus, GuessAttempt } from '../types/game';
import { DIGIT_COLORS } from '../utils/gameLogic';
import { Lock, Unlock, Sparkles, Minimize2, RotateCcw } from 'lucide-react';

interface GameBoardProps {
  mode: GameMode;
  codeLength: number;
  maxAttempts: number;
  secretCode: number[];
  guesses: GuessAttempt[];
  currentGuess: (number | null)[];
  currentSlotIndex: number;
  onSelectSlot: (index: number) => void;
  status: GameStatus;
  isDaily?: boolean;
  compactLandscape?: boolean;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
  onNewGame?: () => void;
}

export const GameBoard: React.FC<GameBoardProps> = ({
  codeLength,
  maxAttempts,
  secretCode,
  guesses,
  currentGuess,
  currentSlotIndex,
  onSelectSlot,
  status,
  isDaily = false,
  compactLandscape = false,
  isFullscreen = false,
  onToggleFullscreen,
  onNewGame,
}) => {
  const isFinished = status !== 'PLAYING';

  return (
    <div className="w-full h-full flex flex-col gap-1 min-h-0 select-none overflow-hidden">
      {/* Top Vault & Status Bar - In mobile landscape ausgeblendet (dort im rechten Side-Dock) */}
      {!compactLandscape && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-lg sm:rounded-xl px-2 sm:px-3 py-0.5 sm:py-1 shadow-md backdrop-blur-sm shrink-0 grid grid-cols-[1fr_auto_1fr] items-center gap-1 sm:gap-2 overflow-hidden">
          {/* Left: Fullscreen New Game (getrennt von Vollbild-Beenden) + Mode info */}
          <div className="min-w-0 flex items-center justify-start gap-1.5 sm:gap-2 overflow-hidden">
            {isFullscreen && onNewGame && (
              <button
                onClick={onNewGame}
                title="Neues Spiel starten"
                aria-label="Neues Spiel starten"
                className="p-2 sm:p-2.5 text-slate-200 hover:text-white bg-slate-800/95 hover:bg-slate-700 border border-slate-600 rounded-lg transition-colors shrink-0 shadow-sm active:scale-95"
              >
                <RotateCcw className="w-4 h-4 sm:w-5 sm:h-5 text-amber-400" />
              </button>
            )}

            <div className="hidden md:flex items-center gap-1.5 text-xs text-slate-400 truncate">
              {isDaily ? (
                <span className="text-amber-400 font-semibold flex items-center gap-1 truncate">
                  <Sparkles className="w-3 h-3 shrink-0" />
                  Tagesmission · 4 Ziffern
                </span>
              ) : (
                <span className="text-slate-300 font-medium truncate">
                  4 Ziffern (0–9) · <span className="text-emerald-400 font-semibold">Alle verschieden</span>
                </span>
              )}
            </div>
          </div>

          {/* Center: Secret Vault Display */}
          <div className="shrink-0 flex items-center justify-center gap-1.5 sm:gap-2">
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider hidden lg:flex items-center gap-1.5">
              {isFinished ? (
                status === 'WON' ? (
                  <>
                    <Unlock className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400 font-bold">Entschlüsselt:</span>
                  </>
                ) : (
                  <>
                    <Unlock className="w-3.5 h-3.5 text-rose-400" />
                    <span className="text-rose-400 font-bold">Geheimcode:</span>
                  </>
                )
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5 text-amber-400" />
                  <span>Zielcode:</span>
                </>
              )}
            </div>

            {/* Peg slots for secret code */}
            <div className="flex items-center gap-1 sm:gap-2 bg-black/85 px-1.5 sm:px-2.5 py-0.5 rounded border border-black shadow-inner">
              {Array.from({ length: codeLength }).map((_, idx) => {
                const digit = secretCode[idx];
                const colorConfig = isFinished && digit !== undefined ? DIGIT_COLORS[digit] : null;

                return (
                  <div
                    key={`vault-${idx}`}
                    className={`w-5 h-5 sm:w-7 sm:h-7 aspect-square shrink-0 rounded-none border-2 flex items-center justify-center font-mono text-xs sm:text-base font-black leading-none transition-all shadow-sm select-none ${
                      isFinished && colorConfig
                        ? `${colorConfig.bg} ${colorConfig.text} ${colorConfig.border} shadow-md`
                        : 'bg-slate-900 border-slate-700/80 text-slate-500'
                    }`}
                  >
                    {isFinished && digit !== undefined ? (
                      <span className="inline-flex items-center justify-center leading-none">{digit}</span>
                    ) : (
                      <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-none bg-slate-700/80 border border-slate-600/50 flex items-center justify-center">
                        <div className="w-0.5 h-0.5 rounded-none bg-amber-400/60 animate-pulse" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Status bei Spielende + Fullscreen Exit Button (klar getrennt von Neustart) */}
          <div className="min-w-0 flex items-center justify-end gap-1.5 sm:gap-2 overflow-hidden">
            {isFinished && (
              <span
                className={`text-[10px] sm:text-xs font-bold px-1.5 sm:px-2 py-0.5 rounded border shrink-0 whitespace-nowrap ${
                  status === 'WON'
                    ? 'bg-emerald-950/80 border-emerald-500/60 text-emerald-300'
                    : 'bg-rose-950/70 border-rose-500/70 text-rose-300'
                }`}
              >
                <span className="sm:hidden">{status === 'WON' ? 'Sieg!' : 'Ende'}</span>
                <span className="hidden sm:inline">{status === 'WON' ? 'Geknackt!' : 'Beendet'}</span>
              </span>
            )}

            {isFullscreen && onToggleFullscreen && (
              <button
                onClick={onToggleFullscreen}
                title="Vollbild beenden"
                aria-label="Vollbild beenden"
                className="p-2 sm:p-2.5 text-emerald-300 hover:text-white bg-emerald-950/90 hover:bg-emerald-900 border border-emerald-500/60 rounded-lg transition-colors shrink-0 shadow-sm active:scale-95"
              >
                <Minimize2 className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Main Attempts Track - NICHT SCROLLBAR: Überlappungsfreies Grid für alle 10 Versuche */}
      <div className="flex-1 min-h-0 bg-slate-900/70 border border-slate-800 rounded-lg sm:rounded-xl px-1 py-0.5 sm:px-2.5 sm:py-1 shadow-lg backdrop-blur-sm flex flex-col overflow-hidden">
        {/* Table Header mit Auswertungs-Legende für E (Exakt) und Z (Zahl) */}
        <div
          className={`grid items-center text-slate-400 border-b border-black font-medium shrink-0 overflow-hidden ${
            compactLandscape
              ? 'grid-cols-[minmax(88px,1fr)_auto_minmax(88px,1fr)] gap-1 px-1.5 pb-0.5 text-[10px]'
              : 'grid-cols-[46px_1fr_68px] sm:grid-cols-[minmax(112px,1fr)_auto_minmax(112px,1fr)] md:grid-cols-[minmax(76px,1fr)_auto_minmax(232px,1fr)] lg:grid-cols-[minmax(240px,1fr)_auto_minmax(240px,1fr)] xl:grid-cols-[minmax(330px,1fr)_auto_minmax(330px,1fr)] gap-1 md:gap-1.5 lg:gap-2 px-1 sm:px-2.5 lg:px-3 pb-1 mb-0.5 sm:mb-0 text-[10px] sm:text-xs md:text-sm'
          }`}
        >
          <div className="min-w-0 flex items-center justify-start overflow-hidden">
            <span className="font-bold text-slate-200 truncate">
              Versuch
              {!compactLandscape && (
                <span className="text-slate-400 font-normal hidden lg:inline"> (1–{maxAttempts})</span>
              )}
            </span>
          </div>

          <div className="min-w-0 flex items-center justify-center px-1 sm:px-2 overflow-hidden">
            <span
              className={`font-extrabold text-white uppercase tracking-wide truncate ${
                compactLandscape ? 'text-[10px]' : 'text-[11px] sm:text-xs md:text-sm lg:text-base sm:tracking-wider'
              }`}
            >
              {compactLandscape ? (
                'Kombination'
              ) : (
                <>
                  <span className="sm:hidden">Kombination</span>
                  <span className="hidden sm:inline">Eingegebene Kombination</span>
                </>
              )}
            </span>
          </div>

          <div className="min-w-0 flex items-center justify-end gap-0.5 sm:gap-1 md:gap-1.5 lg:gap-2 overflow-hidden">
            {!compactLandscape && (
              <span className="text-slate-400 font-medium hidden xl:inline text-xs">Legende:</span>
            )}
            <span
              title="E = Exakt: Richtige Zahl an der exakt richtigen Position"
              className={`inline-flex items-center gap-0.5 md:gap-1 font-bold text-emerald-300 bg-emerald-950/90 border border-emerald-500/50 rounded shadow-sm shrink-0 leading-none ${
                compactLandscape
                  ? 'px-1.5 py-0.5 text-[10px]'
                  : 'px-1 sm:px-1.5 md:px-2 py-[2px] sm:py-0.5 text-[9px] sm:text-[10px] md:text-xs lg:text-sm'
              }`}
            >
              <span className="w-1.5 h-1.5 md:w-2 md:h-2 rounded-full bg-emerald-400 shrink-0" />
              {compactLandscape ? (
                <span>E</span>
              ) : (
                <>
                  <span className="md:hidden">E</span>
                  <span className="hidden md:inline">E = Exakt</span>
                </>
              )}
            </span>
            <span
              title="Z = Zahl: Richtige Zahl im Code, aber noch an falscher Stelle"
              className={`inline-flex items-center gap-0.5 md:gap-1 font-bold text-amber-300 bg-amber-950/90 border border-amber-500/50 rounded shadow-sm shrink-0 leading-none ${
                compactLandscape
                  ? 'px-1.5 py-0.5 text-[10px]'
                  : 'px-1 sm:px-1.5 md:px-2 py-[2px] sm:py-0.5 text-[9px] sm:text-[10px] md:text-xs lg:text-sm'
              }`}
            >
              <span className="w-1.5 h-1.5 md:w-2 md:h-2 rounded-full bg-amber-400 shrink-0" />
              {compactLandscape ? (
                <span>Z</span>
              ) : (
                <>
                  <span className="md:hidden">Z</span>
                  <span className="hidden md:inline">Z = Zahl</span>
                </>
              )}
            </span>
          </div>
        </div>

        {/* Rows of Attempts - Strikte CSS-Grid-Spalten verhindern jegliche Überlappung */}
        <div
          className={`flex-1 min-h-0 grid bg-black rounded-md sm:rounded-lg border border-black overflow-hidden shadow-inner ${
            compactLandscape ? 'gap-[3px] p-0.5' : 'gap-1 sm:gap-1.5 p-0.5 sm:p-1'
          }`}
          style={{ gridTemplateRows: `repeat(${maxAttempts}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: maxAttempts }).map((_, rowIdx) => {
            const completedAttempt = guesses[rowIdx];
            const isCurrentRow = !isFinished && rowIdx === guesses.length;
            const isPast = rowIdx < guesses.length;

            const digitTextClass = compactLandscape
              ? 'text-[clamp(1.05rem,5vh,1.65rem)]'
              : isFullscreen
              ? 'text-[clamp(1.3rem,4dvh,2.25rem)] sm:text-[clamp(1.5rem,4.4vh,2.85rem)]'
              : 'text-[clamp(1.15rem,3.5dvh,2rem)] sm:text-[clamp(1.5rem,4.4vh,2.85rem)]';

            return (
              <div
                key={`attempt-row-${rowIdx}`}
                className={`grid items-center h-full min-h-0 rounded sm:rounded-md border transition-all overflow-hidden ${
                  compactLandscape
                    ? 'grid-cols-[minmax(88px,1fr)_auto_minmax(88px,1fr)] gap-1 px-1.5'
                    : 'grid-cols-[46px_1fr_68px] sm:grid-cols-[minmax(112px,1fr)_auto_minmax(112px,1fr)] md:grid-cols-[minmax(76px,1fr)_auto_minmax(232px,1fr)] lg:grid-cols-[minmax(240px,1fr)_auto_minmax(240px,1fr)] xl:grid-cols-[minmax(330px,1fr)_auto_minmax(330px,1fr)] gap-1 md:gap-1.5 lg:gap-2 px-1 sm:px-2.5 lg:px-3.5'
                } ${
                  isCurrentRow
                    ? 'bg-slate-800/95 border-emerald-500/80 shadow-sm shadow-emerald-500/20'
                    : isPast
                    ? 'bg-slate-900/90 border-slate-800'
                    : 'bg-slate-950/80 border-slate-900'
                }`}
              >
                {/* Left Column: Row Number (01 bis 10) */}
                <div className="min-w-0 flex items-center justify-start gap-1.5 sm:gap-2.5 pl-0.5 overflow-hidden">
                  <span
                    className={`font-mono font-extrabold rounded border shadow-sm transition-all shrink-0 tabular-nums ${
                      compactLandscape
                        ? 'text-[11px] px-1.5 py-0'
                        : 'text-xs sm:text-base md:text-lg px-1.5 sm:px-2.5 py-0.5'
                    } ${
                      isCurrentRow
                        ? 'bg-emerald-950 border-emerald-400 text-emerald-300 ring-1 sm:ring-2 ring-emerald-400/50 shadow-emerald-500/30'
                        : isPast
                        ? 'bg-slate-800/90 border-slate-700 text-slate-200'
                        : 'bg-sky-950/80 border-sky-500/80 text-sky-300 font-black shadow-sm'
                    }`}
                  >
                    {String(rowIdx + 1).padStart(2, '0')}
                  </span>
                  {!compactLandscape && (
                    <span
                      className={`text-xs sm:text-sm font-semibold hidden lg:inline truncate ${
                        isCurrentRow
                          ? 'text-emerald-400 font-bold animate-pulse'
                          : isPast
                          ? 'text-slate-400'
                          : 'text-sky-400/85'
                      }`}
                    >
                      {isCurrentRow ? 'Aktiv' : isPast ? 'Erledigt' : 'Noch offen'}
                    </span>
                  )}
                </div>

                {/* Center Column: Digits Container - Exakt zentriert & groß dargestellt */}
                <div className="min-w-0 h-full min-h-0 flex items-center justify-center">
                  <div
                    className={`flex items-center justify-center h-full min-h-0 bg-black/95 rounded border border-black shadow-inner ${
                      compactLandscape
                        ? 'gap-2 px-2.5 py-[1px]'
                        : 'w-auto sm:min-w-[240px] md:min-w-[260px] lg:min-w-[400px] xl:min-w-[480px] gap-1.5 sm:gap-2.5 md:gap-2 lg:gap-4 xl:gap-6 px-1.5 sm:px-3.5 md:px-2.5 lg:px-6 xl:px-10 py-[2px] sm:py-[3px] lg:py-[2px]'
                    }`}
                  >
                    {Array.from({ length: codeLength }).map((_, slotIdx) => {
                      const slotSizeClass = compactLandscape
                        ? 'h-full max-h-[34px]'
                        : 'h-full max-h-[min(calc((100vw_-_184px)_/_4),56px)] max-w-[min(calc((100vw_-_184px)_/_4),56px)] sm:max-h-[52px] sm:max-w-none md:max-h-[56px] lg:max-h-[72px]';

                      if (isPast && completedAttempt) {
                        const val = completedAttempt.guess[slotIdx];
                        const color = DIGIT_COLORS[val];
                        return (
                          <div
                            key={`past-${rowIdx}-${slotIdx}`}
                            className={`${slotSizeClass} aspect-square shrink-0 rounded-none flex items-center justify-center font-mono ${digitTextClass} font-black leading-none shadow-md ${color.bg} ${color.text} border-2 ${color.border} select-none`}
                          >
                            <span className="inline-flex items-center justify-center leading-none">{val}</span>
                          </div>
                        );
                      }

                      if (isCurrentRow) {
                        const val = currentGuess[slotIdx];
                        const isSelected = currentSlotIndex === slotIdx;
                        const color = val !== null ? DIGIT_COLORS[val] : null;

                        return (
                          <button
                            key={`curr-${rowIdx}-${slotIdx}`}
                            onClick={() => onSelectSlot(slotIdx)}
                            className={`${slotSizeClass} aspect-square shrink-0 rounded-none flex items-center justify-center font-mono ${digitTextClass} font-black leading-none transition-all relative select-none ${
                              color
                                ? `${color.bg} ${color.text} border-2 ${isSelected ? 'border-white ring-2 ring-emerald-400' : color.border} shadow-md`
                                : isSelected
                                ? 'bg-slate-800 border-2 border-emerald-400 shadow-md text-slate-300 ring-2 ring-emerald-400/50'
                                : 'bg-slate-950 border-2 border-dashed border-slate-700 text-slate-600 hover:border-slate-500'
                            }`}
                          >
                            {val !== null ? (
                              <span className="inline-flex items-center justify-center leading-none">{val}</span>
                            ) : isSelected ? (
                              <span className="w-2 h-2 sm:w-3 sm:h-3 rounded-none bg-emerald-400 animate-ping" />
                            ) : (
                              <span className="text-slate-700 text-sm sm:text-base">·</span>
                            )}
                          </button>
                        );
                      }

                      // Future row placeholder
                      return (
                        <div
                          key={`future-${rowIdx}-${slotIdx}`}
                          className={`${slotSizeClass} aspect-square shrink-0 rounded-none bg-slate-950/40 border-2 border-slate-800/60 flex items-center justify-center text-slate-700 text-sm sm:text-base font-mono select-none`}
                        >
                          ·
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Right Column: Evaluation Feedback Section - Höhen-responsiv ohne Abschneiden auf Mobile, groß auf Tablet/Desktop */}
                <div className="min-w-0 h-full min-h-0 flex items-center justify-end overflow-hidden">
                  {isPast && completedAttempt ? (
                    <div
                      className={
                        compactLandscape
                          ? 'flex items-center justify-end gap-1.5'
                          : 'h-full min-h-0 flex flex-col md:flex-row items-end md:items-center justify-center md:justify-end gap-[1px] sm:gap-0.5 md:gap-1.5 lg:gap-2.5'
                      }
                    >
                      {/* Peg indicators */}
                      <div className={`flex items-center shrink-0 ${compactLandscape ? 'gap-0.5' : 'gap-[2px] sm:gap-1.5 md:gap-1 lg:gap-1.5'}`}>
                        {/* Exact match dots (Emerald) */}
                        {Array.from({ length: completedAttempt.evaluation.exact }).map((_, i) => (
                          <div
                            key={`exact-${rowIdx}-${i}`}
                            title="Exakt (E): Zahl & Stelle korrekt platziert"
                            className={`rounded-full bg-emerald-400 border border-emerald-200 ${
                              compactLandscape
                                ? 'w-2 h-2 shadow-sm shadow-emerald-400/50'
                                : 'w-[clamp(8px,calc(3.2dvh_-_9px),15px)] h-[clamp(8px,calc(3.2dvh_-_9px),15px)] sm:w-[clamp(14px,2.4dvh,22px)] sm:h-[clamp(14px,2.4dvh,22px)] md:w-[clamp(24px,3.2vh,34px)] md:h-[clamp(24px,3.2vh,34px)] sm:shadow-sm sm:shadow-emerald-400/50'
                            }`}
                          />
                        ))}
                        {/* Number-only dots (Amber) */}
                        {Array.from({ length: completedAttempt.evaluation.numberOnly }).map((_, i) => (
                          <div
                            key={`numonly-${rowIdx}-${i}`}
                            title="Zahl (Z): Zahl im Code, aber an falscher Stelle"
                            className={`rounded-full bg-amber-400 border border-amber-200 ${
                              compactLandscape
                                ? 'w-2 h-2 shadow-sm shadow-amber-400/50'
                                : 'w-[clamp(8px,calc(3.2dvh_-_9px),15px)] h-[clamp(8px,calc(3.2dvh_-_9px),15px)] sm:w-[clamp(14px,2.4dvh,22px)] sm:h-[clamp(14px,2.4dvh,22px)] md:w-[clamp(24px,3.2vh,34px)] md:h-[clamp(24px,3.2vh,34px)] sm:shadow-sm sm:shadow-amber-400/50'
                            }`}
                          />
                        ))}
                        {/* Miss sockets */}
                        {Array.from({
                          length: Math.max(0, codeLength - (completedAttempt.evaluation.exact + completedAttempt.evaluation.numberOnly)),
                        }).map((_, i) => (
                          <div
                            key={`miss-${rowIdx}-${i}`}
                            title="Kein Treffer: Ziffer kommt an verbleibenden Stellen nicht vor"
                            className={`rounded-full bg-slate-800 border border-slate-700/60 ${
                              compactLandscape
                                ? 'w-2 h-2'
                                : 'w-[clamp(8px,calc(3.2dvh_-_9px),15px)] h-[clamp(8px,calc(3.2dvh_-_9px),15px)] sm:w-[clamp(14px,2.4dvh,22px)] sm:h-[clamp(14px,2.4dvh,22px)] md:w-[clamp(24px,3.2vh,34px)] md:h-[clamp(24px,3.2vh,34px)]'
                            }`}
                          />
                        ))}
                      </div>

                      {/* Auswertungs-Badges mit klarer Beschriftung */}
                      <div
                        className={`flex items-center font-mono font-extrabold shrink-0 ${
                          compactLandscape
                            ? 'gap-0.5 text-[10px]'
                            : 'gap-0.5 sm:gap-1 lg:gap-1.5 text-[clamp(8px,calc(1.9dvh_-_2px),12px)] sm:text-[clamp(11px,1.7dvh,15px)] md:text-lg'
                        }`}
                      >
                        {completedAttempt.evaluation.exact > 0 && (
                          <span
                            title="Exakt (E): Zahl & Position stimmen überein"
                            className={`inline-flex items-center gap-0.5 lg:gap-1 bg-emerald-950/90 border border-emerald-500/60 text-emerald-300 rounded shadow-sm leading-none ${
                              compactLandscape ? 'px-1 py-[2px]' : 'px-1 sm:px-1.5 md:px-2 py-[1px] sm:py-[2px] md:py-1.5'
                            }`}
                          >
                            {!compactLandscape && (
                              <span className="hidden xl:inline w-2 h-2 rounded-full bg-emerald-400" />
                            )}
                            <span>{completedAttempt.evaluation.exact}E</span>
                            {!compactLandscape && (
                              <span className="hidden xl:inline font-sans text-xs font-medium text-emerald-400">Exakt</span>
                            )}
                          </span>
                        )}
                        {completedAttempt.evaluation.numberOnly > 0 && (
                          <span
                            title="Zahl (Z): Zahl ist im Code, Position ist aber falsch"
                            className={`inline-flex items-center gap-0.5 lg:gap-1 bg-amber-950/90 border border-amber-500/60 text-amber-300 rounded shadow-sm leading-none ${
                              compactLandscape ? 'px-1 py-[2px]' : 'px-1 sm:px-1.5 md:px-2 py-[1px] sm:py-[2px] md:py-1.5'
                            }`}
                          >
                            {!compactLandscape && (
                              <span className="hidden xl:inline w-2 h-2 rounded-full bg-amber-400" />
                            )}
                            <span>{completedAttempt.evaluation.numberOnly}Z</span>
                            {!compactLandscape && (
                              <span className="hidden xl:inline font-sans text-xs font-medium text-amber-400">Zahl</span>
                            )}
                          </span>
                        )}
                        {completedAttempt.evaluation.exact === 0 && completedAttempt.evaluation.numberOnly === 0 && (
                          <span
                            className={`text-slate-400 font-sans font-semibold rounded bg-slate-950 border border-slate-800 leading-none ${
                              compactLandscape
                                ? 'text-[10px] px-1 py-[2px]'
                                : 'text-[clamp(8px,calc(1.9dvh_-_2px),12px)] sm:text-sm md:text-base px-1.5 sm:px-2 py-[1px] sm:py-[2px] md:py-1.5'
                            }`}
                          >
                            0
                            {!compactLandscape && <span className="hidden md:inline"> Treffer</span>}
                          </span>
                        )}
                      </div>
                    </div>
                  ) : isCurrentRow ? (
                    <span
                      className={`inline-flex items-center gap-1 sm:gap-1.5 font-bold text-emerald-400 bg-emerald-950/70 border border-emerald-500/40 rounded shadow-sm shrink-0 whitespace-nowrap ${
                        compactLandscape ? 'text-[10px] px-1.5 py-0' : 'text-[10px] sm:text-xs md:text-sm px-1.5 md:px-2.5 py-0.5'
                      }`}
                    >
                      <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-emerald-400 animate-ping" />
                      {compactLandscape ? (
                        <span>Aktiv</span>
                      ) : (
                        <>
                          <span className="hidden md:inline">Eingabe aktiv</span>
                          <span className="md:hidden">Aktiv</span>
                        </>
                      )}
                    </span>
                  ) : (
                    <span
                      className={`text-sky-400/75 font-mono font-medium rounded bg-slate-950/50 border border-slate-900 shrink-0 whitespace-nowrap ${
                        compactLandscape ? 'text-[10px] px-1.5 py-0' : 'text-[10px] sm:text-xs md:text-sm px-1.5 md:px-2.5 py-0.5'
                      }`}
                    >
                      Bereit
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
