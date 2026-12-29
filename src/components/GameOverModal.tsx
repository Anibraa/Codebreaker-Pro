import React, { useState, useEffect } from 'react';
import { GameStatus } from '../types/game';
import { DIGIT_COLORS, formatTime } from '../utils/gameLogic';
import { CheckCircle2, RotateCcw, X, XCircle, Clock, Target, Share2 } from 'lucide-react';

interface GameOverModalProps {
  isOpen: boolean;
  onClose: () => void;
  status: GameStatus;
  codeLength: number;
  secretCode: number[];
  attempts: number;
  maxAttempts: number;
  elapsedSeconds: number;
  onNewGame: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  isOpen,
  onClose,
  status,
  codeLength,
  secretCode,
  attempts,
  maxAttempts,
  elapsedSeconds,
  onNewGame,
}) => {
  const [copied, setCopied] = useState(false);
  const [isShortViewport, setIsShortViewport] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(max-height: 560px)').matches;
  });

  useEffect(() => {
    const mq = window.matchMedia('(max-height: 560px)');
    const handleChange = (e: MediaQueryListEvent) => setIsShortViewport(e.matches);
    setIsShortViewport(mq.matches);
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    if (isOpen) {
      setCopied(false);
    }
  }, [isOpen]);

  if (!isOpen || status === 'PLAYING') return null;

  const isWon = status === 'WON';

  const handleShare = () => {
    const text = isWon
      ? `🔐 Codebreaker Pro: Code geknackt in ${attempts}/${maxAttempts} Versuchen (${formatTime(elapsedSeconds)})!`
      : `🔐 Codebreaker Pro: Knappe Niederlage nach ${maxAttempts} Versuchen!`;
    navigator.clipboard.writeText(text).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  if (isShortViewport) {
    /* Kompaktes Querformat-Modal: 2 Spalten nebeneinander, passt komplett ohne Abschneiden auf 360px+ Höhe */
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-2 bg-slate-950/85 backdrop-blur-md">
        <div className="w-full max-w-xl max-h-[94dvh] overflow-y-auto bg-slate-900 border border-slate-700 rounded-xl shadow-2xl p-3.5 relative">
          {/* Close Button */}
          <button
            onClick={onClose}
            aria-label="Schließen"
            className="absolute top-2.5 right-2.5 p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors z-10"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="grid grid-cols-2 gap-4 items-center">
            {/* Linke Spalte: Titel + Geheimcode */}
            <div className="flex flex-col items-center text-center gap-2.5">
              <div className="flex items-center gap-2">
                {isWon ? (
                  <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  </div>
                ) : (
                  <div className="w-9 h-9 rounded-xl bg-rose-500/15 border border-rose-500/40 flex items-center justify-center shrink-0">
                    <XCircle className="w-5 h-5 text-rose-400" />
                  </div>
                )}
                <div className="text-left">
                  <h2 className="text-sm font-extrabold text-white leading-tight">
                    {isWon ? 'Code geknackt!' : 'Versuche aufgebraucht'}
                  </h2>
                  <p className="text-[11px] text-slate-400 leading-tight mt-0.5">
                    {isWon ? `${codeLength}-stellige Lösung gefunden` : 'Gesuchte Kombination:'}
                  </p>
                </div>
              </div>

              {/* Secret Code Display */}
              <div className="w-full flex flex-col items-center gap-1 py-2 px-2.5 bg-slate-950/85 border border-slate-800 rounded-lg">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Geheimer Zielcode
                </span>
                <div className="flex items-center gap-2 bg-black/90 p-1 rounded border border-black">
                  {secretCode.map((digit, idx) => {
                    const color = DIGIT_COLORS[digit];
                    return (
                      <div
                        key={`reveal-land-${idx}`}
                        className={`w-9 h-9 aspect-square rounded-none flex items-center justify-center font-mono text-lg font-black leading-none shadow-md ${color.bg} ${color.text} border-2 ${color.border}`}
                      >
                        <span className="inline-flex items-center justify-center leading-none">{digit}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Rechte Spalte: Ergebnis-Werte + Aktionen */}
            <div className="flex flex-col justify-center gap-2.5 pr-4">
              <div className="w-full grid grid-cols-2 gap-2 text-xs">
                <div className="bg-slate-950/70 border border-slate-800 rounded-lg px-2 py-2 flex flex-col items-center gap-0.5">
                  <span className="text-[10px] text-slate-400 flex items-center gap-1">
                    <Target className="w-3 h-3 text-emerald-400 shrink-0" />
                    Versuche
                  </span>
                  <span className="font-mono font-bold text-white tabular-nums">
                    {isWon ? `${attempts}/${maxAttempts}` : `${maxAttempts} Max`}
                  </span>
                </div>
                <div className="bg-slate-950/70 border border-slate-800 rounded-lg px-2 py-2 flex flex-col items-center gap-0.5">
                  <span className="text-[10px] text-slate-400 flex items-center gap-1">
                    <Clock className="w-3 h-3 text-cyan-400 shrink-0" />
                    Zeit
                  </span>
                  <span className="font-mono font-bold text-white tabular-nums">
                    {formatTime(elapsedSeconds)}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <button
                  onClick={() => {
                    onClose();
                    onNewGame();
                  }}
                  className="w-full py-2.5 px-3 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-bold text-xs hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-1.5 shadow-md shadow-emerald-500/20"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Neues Spiel starten</span>
                </button>

                <button
                  onClick={handleShare}
                  className="w-full py-2 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold transition-all flex items-center justify-center gap-1.5"
                >
                  <Share2 className="w-3.5 h-3.5 text-cyan-400" />
                  <span>{copied ? 'Kopiert!' : 'Ergebnis teilen'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* Hochformat & Desktop Modal */
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md">
      <div className="w-full max-w-md max-h-[92dvh] overflow-y-auto bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-4 sm:p-6 flex flex-col gap-4 sm:gap-5 text-center relative">
        {/* Subtle decorative glow */}
        <div
          className={`absolute -top-24 left-1/2 -translate-x-1/2 w-48 h-48 rounded-full blur-3xl pointer-events-none opacity-20 ${
            isWon ? 'bg-emerald-400' : 'bg-rose-500'
          }`}
        />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 sm:top-4 sm:right-4 p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Status Icon & Title */}
        <div className="flex flex-col items-center gap-1.5 sm:gap-2 pt-1">
          {isWon ? (
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center shadow-lg shadow-emerald-500/10">
              <CheckCircle2 className="w-7 h-7 sm:w-8 sm:h-8 text-emerald-400" />
            </div>
          ) : (
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center shadow-lg shadow-rose-500/10">
              <XCircle className="w-7 h-7 sm:w-8 sm:h-8 text-rose-400" />
            </div>
          )}

          <h2 className="text-lg sm:text-xl font-extrabold text-white tracking-tight">
            {isWon ? 'Code erfolgreich geknackt!' : 'Maximale Versuche erreicht'}
          </h2>
          <p className="text-xs text-slate-400">
            {isWon
              ? `Hervorragende Deduktion! Du hast die ${codeLength}-stellige Kombination entschlüsselt.`
              : `Keine Versuche mehr übrig. Hier ist die gesuchte Zahlenkombination:`}
          </p>
        </div>

        {/* Secret Code Display */}
        <div className="flex flex-col items-center gap-2 py-2.5 sm:py-3 px-3 sm:px-4 bg-slate-950/80 border border-slate-800 rounded-xl">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            Geheimer Zielcode
          </span>
          <div className="flex items-center gap-2 sm:gap-3 bg-black/90 p-1.5 rounded-lg border border-black shadow-inner">
            {secretCode.map((digit, idx) => {
              const color = DIGIT_COLORS[digit];
              return (
                <div
                  key={`reveal-${idx}`}
                  className={`w-11 h-11 sm:w-12 sm:h-12 aspect-square rounded-none flex items-center justify-center font-mono text-xl sm:text-2xl font-black leading-none shadow-md ${color.bg} ${color.text} border-2 ${color.border}`}
                >
                  <span className="inline-flex items-center justify-center leading-none">{digit}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Result Summary Grid */}
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3 text-xs">
          <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-2.5 sm:p-3 flex flex-col items-center">
            <span className="text-slate-400 flex items-center gap-1 font-medium">
              <Target className="w-3.5 h-3.5 text-emerald-400" />
              Versuche
            </span>
            <span className="font-mono text-base font-bold text-white mt-1 tabular-nums">
              {isWon ? `${attempts} von ${maxAttempts}` : `${maxAttempts} (Limit)`}
            </span>
          </div>

          <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-2.5 sm:p-3 flex flex-col items-center">
            <span className="text-slate-400 flex items-center gap-1 font-medium">
              <Clock className="w-3.5 h-3.5 text-cyan-400" />
              Benötigte Zeit
            </span>
            <span className="font-mono text-base font-bold text-white mt-1 tabular-nums">
              {formatTime(elapsedSeconds)}
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 pt-0.5">
          <button
            onClick={handleShare}
            className="flex-1 py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold transition-all flex items-center justify-center gap-1.5"
          >
            <Share2 className="w-3.5 h-3.5 text-cyan-400" />
            <span>{copied ? 'Kopiert!' : 'Teilen'}</span>
          </button>

          <button
            onClick={() => {
              onClose();
              onNewGame();
            }}
            className="flex-[2] py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-bold text-xs sm:text-sm hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-1.5 shadow-md shadow-emerald-500/20"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Neues Spiel starten</span>
          </button>
        </div>
      </div>
    </div>
  );
};
