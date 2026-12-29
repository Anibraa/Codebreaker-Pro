import React, { useState } from 'react';
import { GameHistoryItem, GameMode, PlayerStats } from '../types/game';
import { formatTime, formatDate } from '../utils/gameLogic';
import { X, Trophy, Flame, Target, Clock, ArrowRight, Eye, CheckCircle2, XCircle } from 'lucide-react';

interface StatsModalProps {
  isOpen: boolean;
  onClose: () => void;
  stats: PlayerStats;
  history: GameHistoryItem[];
  onViewReplay: (item: GameHistoryItem) => void;
}

export const StatsModal: React.FC<StatsModalProps> = ({
  isOpen,
  onClose,
  stats,
  history,
  onViewReplay,
}) => {
  const [selectedTab, setSelectedTab] = useState<GameMode | 'all'>('all');

  if (!isOpen) return null;

  // Filter history
  const filteredHistory = selectedTab === 'all'
    ? history
    : history.filter(h => h.mode === selectedTab);

  // Compute stats for current tab
  let played = 0;
  let won = 0;
  let currentStreak = 0;
  let maxStreak = 0;
  let bestAttempts = 0;
  let bestTime = 0;
  let totalAttempts = 0;
  const distribution: Record<number, number> = {};

  if (selectedTab === 'all') {
    played = stats.totalPlayed;
    won = stats.totalWon;
    currentStreak = stats.overallStreak;
    maxStreak = stats.maxOverallStreak;

    // Aggregate distribution
    Object.values(stats.modes).forEach(m => {
      totalAttempts += m.totalAttempts;
      if (m.bestAttempts > 0 && (bestAttempts === 0 || m.bestAttempts < bestAttempts)) {
        bestAttempts = m.bestAttempts;
      }
      if (m.bestTimeSeconds > 0 && (bestTime === 0 || m.bestTimeSeconds < bestTime)) {
        bestTime = m.bestTimeSeconds;
      }
      Object.entries(m.distribution).forEach(([att, count]) => {
        const a = parseInt(att, 10);
        distribution[a] = (distribution[a] || 0) + count;
      });
    });
  } else {
    const m = stats.modes[selectedTab];
    played = m.played;
    won = m.won;
    currentStreak = m.currentStreak;
    maxStreak = m.maxStreak;
    bestAttempts = m.bestAttempts;
    bestTime = m.bestTimeSeconds;
    totalAttempts = m.totalAttempts;
    Object.assign(distribution, m.distribution);
  }

  const winRate = played > 0 ? Math.round((won / played) * 100) : 0;
  const avgAttempts = won > 0 ? (totalAttempts / won).toFixed(1) : '-';

  // Find max distribution count for bar chart scaling
  const maxDistCount = Math.max(1, ...Object.values(distribution));
  const maxAttemptsForTab = 10;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="w-full max-w-3xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl flex flex-col max-h-[92dvh] overflow-hidden">
        {/* Header */}
        <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <Trophy className="w-5 h-5 text-amber-400 shrink-0" />
            <h2 className="text-base sm:text-lg font-bold text-white tracking-tight truncate">
              Fortschritt & Historische Statistiken
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Filter Tabs */}
        <div className="px-4 sm:px-6 pt-3 pb-2 flex items-center gap-1.5 border-b border-slate-800/60 overflow-x-auto shrink-0">
          {(['all', '4', 'daily'] as const).map(tab => {
            const labels: Record<string, string> = {
              all: 'Gesamt',
              '4': '4 Ziffern (0–9)',
              daily: 'Tagesmission'
            };
            const isActive = selectedTab === tab;
            return (
              <button
                key={`stat-tab-${tab}`}
                onClick={() => setSelectedTab(tab)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-emerald-500 text-slate-950 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                {labels[tab]}
              </button>
            );
          })}
        </div>

        {/* Scrollable Content */}
        <div className="p-4 sm:p-6 overflow-y-auto flex flex-col gap-4 sm:gap-6">
          {/* KPI Stat Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-3 flex flex-col">
              <span className="text-xs text-slate-400 font-medium">Gespielt / Siege</span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="font-mono text-xl font-bold text-white tabular-nums">{played}</span>
                <span className="text-xs text-emerald-400 font-medium">({won} Siege)</span>
              </div>
            </div>

            <div className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-3 flex flex-col">
              <span className="text-xs text-slate-400 font-medium">Siegquote</span>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="font-mono text-xl font-bold text-white tabular-nums">{winRate}%</span>
              </div>
            </div>

            <div className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-3 flex flex-col">
              <span className="text-xs text-slate-400 font-medium flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 text-amber-400" />
                Serie (Aktuell / Rekord)
              </span>
              <div className="flex items-baseline gap-1.5 mt-1">
                <span className="font-mono text-xl font-bold text-white tabular-nums">{currentStreak}</span>
                <span className="text-xs text-slate-500 font-mono">/ {maxStreak}</span>
              </div>
            </div>

            <div className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-3 flex flex-col">
              <span className="text-xs text-slate-400 font-medium flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-cyan-400" />
                Ø Versuche / Rekordzeit
              </span>
              <div className="flex items-baseline gap-1.5 mt-1">
                <span className="font-mono text-xl font-bold text-white tabular-nums">{avgAttempts}</span>
                <span className="text-xs text-cyan-400 font-mono">
                  {bestTime > 0 ? formatTime(bestTime) : '-'}
                </span>
              </div>
            </div>
          </div>

          {/* Versuchsverteilung (Guess Distribution Bar Chart) */}
          <div className="bg-slate-950/50 border border-slate-800/70 rounded-xl p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-emerald-400" />
                Verteilung der Lösungs-Versuche
              </h3>
              <span className="text-[11px] text-slate-500">
                Erfolgreich gelöste Spiele
              </span>
            </div>

            <div className="flex flex-col gap-1.5 pt-1">
              {Array.from({ length: maxAttemptsForTab }).map((_, i) => {
                const attemptNum = i + 1;
                const count = distribution[attemptNum] || 0;
                const pct = (count / maxDistCount) * 100;

                return (
                  <div key={`dist-${attemptNum}`} className="flex items-center gap-3 text-xs">
                    <span className="w-5 text-right font-mono text-slate-400 font-semibold tabular-nums">
                      {attemptNum}
                    </span>
                    <div className="flex-1 bg-slate-900/80 rounded-md h-5 flex items-center overflow-hidden border border-slate-800/50">
                      <div
                        style={{ width: `${Math.max(count > 0 ? 8 : 0, pct)}%` }}
                        className={`h-full flex items-center justify-end px-2 transition-all duration-500 ${
                          count > 0
                            ? 'bg-gradient-to-r from-emerald-600 to-teal-500 text-slate-950 font-bold'
                            : 'bg-transparent text-slate-600'
                        }`}
                      >
                        {count > 0 && <span className="font-mono text-[11px]">{count}</span>}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Historische Spiele (Match History) */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                Historische Spielübersicht ({filteredHistory.length})
              </h3>
              <span className="text-[11px] text-slate-500">
                Klicke auf &quot;Ansehen&quot; für den Spielablauf
              </span>
            </div>

            {filteredHistory.length === 0 ? (
              <div className="py-8 text-center bg-slate-950/40 border border-slate-800/50 rounded-xl text-slate-500 text-xs">
                Noch keine Spiele in diesem Modus absolviert. Knacke jetzt deinen ersten Code!
              </div>
            ) : (
              <div className="border border-slate-800/80 rounded-xl overflow-hidden bg-slate-950/40">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-slate-900/90 text-slate-400 border-b border-slate-800 font-medium">
                        <th className="py-2.5 px-3">Datum</th>
                        <th className="py-2.5 px-3">Modus</th>
                        <th className="py-2.5 px-3">Ergebnis</th>
                        <th className="py-2.5 px-3 font-mono">Versuche</th>
                        <th className="py-2.5 px-3 font-mono">Zeit</th>
                        <th className="py-2.5 px-3 text-right">Aktion</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {filteredHistory.map((item) => (
                        <tr key={item.id} className="hover:bg-slate-900/40 transition-colors">
                          <td className="py-2.5 px-3 text-slate-400 font-mono">
                            {formatDate(item.date)}
                          </td>
                          <td className="py-2.5 px-3">
                            <span className="font-semibold text-slate-200">
                              {item.mode === 'daily' ? 'Tagesmission' : `${item.codeLength} Ziffern`}
                            </span>
                          </td>
                          <td className="py-2.5 px-3">
                            {item.won ? (
                              <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Geknackt
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-rose-400 font-medium">
                                <XCircle className="w-3.5 h-3.5" />
                                Verfehlt
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 px-3 font-mono tabular-nums text-slate-300">
                            {item.won ? `${item.attemptsCount} / ${item.maxAttempts}` : `X / ${item.maxAttempts}`}
                          </td>
                          <td className="py-2.5 px-3 font-mono tabular-nums text-slate-400">
                            {formatTime(item.timeSeconds)}
                          </td>
                          <td className="py-2.5 px-3 text-right">
                            <button
                              onClick={() => onViewReplay(item)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-medium transition-colors"
                            >
                              <Eye className="w-3 h-3 text-cyan-400" />
                              <span>Ansehen</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
