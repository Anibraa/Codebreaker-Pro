import React from 'react';
import { GameHistoryItem } from '../types/game';
import { DIGIT_COLORS, formatTime, formatDate } from '../utils/gameLogic';
import { X, CheckCircle2, XCircle, Clock, Calendar, ArrowLeft } from 'lucide-react';

interface PastGameViewerModalProps {
  item: GameHistoryItem | null;
  onClose: () => void;
}

export const PastGameViewerModal: React.FC<PastGameViewerModalProps> = ({ item, onClose }) => {
  if (!item) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/85 backdrop-blur-md">
      <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl flex flex-col max-h-[92dvh] overflow-hidden">
        {/* Header */}
        <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <button
              onClick={onClose}
              className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors mr-1 shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <h2 className="text-sm sm:text-base font-bold text-white tracking-tight truncate">
              Spielablauf-Analyse: {item.mode === 'daily' ? 'Tagesmission' : `${item.codeLength} Ziffern`}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-6 overflow-y-auto flex flex-col gap-3 sm:gap-4">
          {/* Metadata banner */}
          <div className="p-3 bg-slate-950/70 border border-slate-800 rounded-xl flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              {item.won ? (
                <span className="flex items-center gap-1 text-emerald-400 font-bold">
                  <CheckCircle2 className="w-4 h-4" />
                  Erfolgreich geknackt
                </span>
              ) : (
                <span className="flex items-center gap-1 text-rose-400 font-semibold">
                  <XCircle className="w-4 h-4" />
                  Nicht gelöst
                </span>
              )}
              <span className="text-slate-600">·</span>
              <span className="text-slate-400 flex items-center gap-1 font-mono">
                <Calendar className="w-3.5 h-3.5" />
                {formatDate(item.date)}
              </span>
            </div>

            <div className="flex items-center gap-3 font-mono text-slate-300">
              <span>{item.attemptsCount} / {item.maxAttempts} Versuche</span>
              <span className="text-slate-600">·</span>
              <span className="text-slate-400 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-cyan-400" />
                {formatTime(item.timeSeconds)}
              </span>
            </div>
          </div>

          {/* Secret Code Revealed */}
          <div className="p-3 bg-slate-950/80 border border-slate-800 rounded-xl flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Geheimer Zielcode
            </span>
            <div className="flex items-center gap-2">
              {item.secretCode.map((d, i) => {
                const color = DIGIT_COLORS[d];
                return (
                  <div
                    key={`replay-secret-${i}`}
                    className={`w-9 sm:w-11 h-8 sm:h-9 rounded-none flex items-center justify-center font-mono text-sm sm:text-base font-black leading-none shadow ${color.bg} ${color.text} border-2 ${color.border}`}
                  >
                    <span className="inline-flex items-center justify-center leading-none">{d}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* List of guesses */}
          <div className="flex flex-col gap-1.5 border border-slate-800/80 rounded-xl p-3 bg-slate-950/40">
            <div className="flex items-center justify-between text-[11px] text-slate-400 pb-1.5 border-b border-slate-800 font-medium">
              <span>#</span>
              <span>Kombination</span>
              <span className="text-right">Auswertung</span>
            </div>

            {item.guesses.map((g, idx) => (
              <div
                key={`replay-guess-${idx}`}
                className="flex items-center justify-between p-2 rounded-lg bg-slate-900/60 border border-slate-800/60 text-xs"
              >
                <span className="w-6 font-mono text-slate-500 font-semibold">
                  #{String(idx + 1).padStart(2, '0')}
                </span>

                <div className="flex items-center gap-2 sm:gap-2.5 bg-black/85 px-1.5 py-0.5 rounded border border-black shadow-inner">
                  {g.guess.map((val, sIdx) => {
                    const color = DIGIT_COLORS[val];
                    return (
                      <div
                        key={`replay-slot-${idx}-${sIdx}`}
                        className={`w-8 sm:w-10 h-7 sm:h-8 rounded-none flex items-center justify-center font-mono text-xs sm:text-sm font-black leading-none shadow-sm ${color.bg} ${color.text} border-2 ${color.border}`}
                      >
                        <span className="inline-flex items-center justify-center leading-none">{val}</span>
                      </div>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: g.evaluation.exact }).map((_, i) => (
                      <div
                        key={`replay-ex-${idx}-${i}`}
                        className="w-2.5 h-2.5 rounded-full bg-emerald-400 border border-emerald-200"
                        title="Exakt"
                      />
                    ))}
                    {Array.from({ length: g.evaluation.numberOnly }).map((_, i) => (
                      <div
                        key={`replay-no-${idx}-${i}`}
                        className="w-2.5 h-2.5 rounded-full bg-amber-400 border border-amber-200"
                        title="Zahl richtig"
                      />
                    ))}
                    {Array.from({
                      length: Math.max(0, item.codeLength - (g.evaluation.exact + g.evaluation.numberOnly)),
                    }).map((_, i) => (
                      <div
                        key={`replay-ms-${idx}-${i}`}
                        className="w-2.5 h-2.5 rounded-full bg-slate-800"
                      />
                    ))}
                  </div>

                  <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold">
                    {g.evaluation.exact > 0 && (
                      <span className="text-emerald-400 bg-emerald-950/70 border border-emerald-500/40 px-1 py-0.5 rounded">
                        {g.evaluation.exact}E <span className="font-sans text-[9px] font-medium text-emerald-300">Exakt</span>
                      </span>
                    )}
                    {g.evaluation.numberOnly > 0 && (
                      <span className="text-amber-400 bg-amber-950/70 border border-amber-500/40 px-1 py-0.5 rounded">
                        {g.evaluation.numberOnly}Z <span className="font-sans text-[9px] font-medium text-amber-300">Zahl</span>
                      </span>
                    )}
                    {g.evaluation.exact === 0 && g.evaluation.numberOnly === 0 && (
                      <span className="text-slate-500 text-[10px]">0 Treffer</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
