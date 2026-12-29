import React, { useState, useEffect } from 'react';
import { GameMode, LeaderboardItem } from '../types/game';
import { fetchLeaderboard, savePlayerNickname, loadPlayerNickname, fetchGlobalStats } from '../utils/storage';
import { formatTime, formatDate } from '../utils/gameLogic';
import { X, Trophy, Medal, User, RefreshCw, Globe, Sparkles, Check } from 'lucide-react';

interface LeaderboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: GameMode;
}

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({
  isOpen,
  onClose,
  initialMode = '4',
}) => {
  const [mode, setMode] = useState<GameMode>(initialMode);
  const [entries, setEntries] = useState<LeaderboardItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [nickname, setNickname] = useState('');
  const [isEditingNick, setIsEditingNick] = useState(false);
  const [globalStats, setGlobalStats] = useState<any>(null);

  useEffect(() => {
    if (isOpen) {
      setNickname(loadPlayerNickname());
      loadData(mode);
      fetchGlobalStats().then(s => setGlobalStats(s));
    }
  }, [isOpen, mode]);

  const loadData = async (m: GameMode) => {
    setLoading(true);
    const data = await fetchLeaderboard(m);
    setEntries(data);
    setLoading(false);
  };

  const handleSaveNickname = () => {
    if (nickname.trim()) {
      savePlayerNickname(nickname.trim());
      setIsEditingNick(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="w-full max-w-3xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl flex flex-col max-h-[92dvh] overflow-hidden">
        {/* Header */}
        <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <Trophy className="w-5 h-5 text-amber-400 shrink-0" />
            <h2 className="text-base sm:text-lg font-bold text-white tracking-tight truncate">
              Globale Bestenlisten & Synchronisation
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Player Profile & Global Stats Bar */}
        <div className="px-4 sm:px-6 py-2.5 sm:py-3 bg-slate-950/60 border-b border-slate-800/60 flex flex-wrap items-center justify-between gap-2 text-xs shrink-0">
          {/* Nickname setting */}
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="text-slate-400">Dein Spielername:</span>
            {isEditingNick ? (
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  maxLength={20}
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  className="bg-slate-900 border border-emerald-500 rounded px-2 py-0.5 text-xs text-white focus:outline-none"
                  placeholder="Name eingeben..."
                />
                <button
                  onClick={handleSaveNickname}
                  className="p-1 bg-emerald-500 text-slate-950 rounded hover:bg-emerald-400 font-bold"
                >
                  <Check className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <span className="font-semibold text-slate-200">{nickname}</span>
                <button
                  onClick={() => setIsEditingNick(true)}
                  className="text-emerald-400 hover:underline text-[11px]"
                >
                  Ändern
                </button>
              </div>
            )}
          </div>

          {/* Community Sync Stats */}
          {globalStats && (
            <div className="flex items-center gap-3 text-slate-400">
              <span className="flex items-center gap-1">
                <Globe className="w-3.5 h-3.5 text-cyan-400" />
                {globalStats.totalGames} Spiele weltweit
              </span>
              <span>·</span>
              <span className="text-emerald-400 font-medium">
                {globalStats.winRate}% Siegquote
              </span>
            </div>
          )}
        </div>

        {/* Mode Selector Tabs & Refresh */}
        <div className="px-4 sm:px-6 pt-2.5 pb-2 flex items-center justify-between gap-2 border-b border-slate-800/60 shrink-0">
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {(['4', 'daily'] as const).map(tab => {
              const labels: Record<string, string> = {
                '4': '4 Ziffern (0–9)',
                daily: 'Tagesmission'
              };
              const isActive = mode === tab;
              return (
                <button
                  key={`lb-tab-${tab}`}
                  onClick={() => setMode(tab)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap ${
                    isActive
                      ? 'bg-amber-400 text-slate-950 shadow-sm font-bold'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                  }`}
                >
                  {labels[tab]}
                </button>
              );
            })}
          </div>

          <button
            onClick={() => loadData(mode)}
            title="Aktualisieren"
            disabled={loading}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors shrink-0"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-amber-400' : ''}`} />
          </button>
        </div>

        {/* Leaderboard Table Content */}
        <div className="p-4 sm:p-6 overflow-y-auto">
          {loading ? (
            <div className="py-12 flex flex-col items-center justify-center gap-2 text-slate-400 text-xs">
              <RefreshCw className="w-5 h-5 animate-spin text-amber-400" />
              <span>Lade aktuelle Bestenliste...</span>
            </div>
          ) : entries.length === 0 ? (
            <div className="py-12 text-center bg-slate-950/40 border border-slate-800/50 rounded-xl text-slate-500 text-xs">
              Noch keine Einträge für diesen Modus. Sei der Erste auf dem Podium!
            </div>
          ) : (
            <div className="border border-slate-800/80 rounded-xl overflow-hidden bg-slate-950/40">
              <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-900/90 text-slate-400 border-b border-slate-800 font-medium">
                    <th className="py-2.5 px-3 w-16 text-center">Rang</th>
                    <th className="py-2.5 px-3">Spieler</th>
                    <th className="py-2.5 px-3 font-mono">Versuche</th>
                    <th className="py-2.5 px-3 font-mono">Zeit</th>
                    <th className="py-2.5 px-3 text-right">Datum</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {entries.map((item, idx) => {
                    const rank = idx + 1;
                    const isUser = item.playerName === nickname;

                    return (
                      <tr
                        key={item.id}
                        className={`transition-colors ${
                          isUser
                            ? 'bg-emerald-950/40 hover:bg-emerald-950/60 text-emerald-200'
                            : 'hover:bg-slate-900/40'
                        }`}
                      >
                        <td className="py-2.5 px-3 text-center">
                          {rank === 1 ? (
                            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-amber-400/20 text-amber-400 font-bold border border-amber-400/40">
                              🥇
                            </span>
                          ) : rank === 2 ? (
                            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-slate-300/20 text-slate-300 font-bold border border-slate-300/40">
                              🥈
                            </span>
                          ) : rank === 3 ? (
                            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-amber-700/20 text-amber-600 font-bold border border-amber-600/40">
                              🥉
                            </span>
                          ) : (
                            <span className="font-mono text-slate-500 font-semibold">#{rank}</span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 font-semibold text-slate-200 flex items-center gap-1.5">
                          {item.playerName}
                          {isUser && (
                            <span className="text-[10px] bg-emerald-500 text-slate-950 font-bold px-1.5 py-0.2 rounded">
                              Du
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 font-mono tabular-nums text-slate-300">
                          <span className="text-emerald-400 font-bold">{item.attempts}</span>
                          <span className="text-slate-500"> / {item.maxAttempts}</span>
                        </td>
                        <td className="py-2.5 px-3 font-mono tabular-nums text-slate-400">
                          {formatTime(item.timeSeconds)}
                        </td>
                        <td className="py-2.5 px-3 text-right text-slate-500 font-mono">
                          {formatDate(item.dateStr)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
