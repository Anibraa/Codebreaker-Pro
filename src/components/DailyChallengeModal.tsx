import React, { useState, useEffect } from 'react';
import { DailyChallengeInfo, LeaderboardItem } from '../types/game';
import { getDailyChallengeStatus, fetchDailyChallenge } from '../utils/storage';
import { formatTime, formatDate } from '../utils/gameLogic';
import { X, Calendar, Clock, Trophy, Sparkles, CheckCircle2, Play } from 'lucide-react';

interface DailyChallengeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStartDaily: () => void;
}

export const DailyChallengeModal: React.FC<DailyChallengeModalProps> = ({
  isOpen,
  onClose,
  onStartDaily,
}) => {
  const [dailyInfo, setDailyInfo] = useState<DailyChallengeInfo | null>(null);
  const [timeLeft, setTimeLeft] = useState('');
  const [userStatus, setUserStatus] = useState<{ completed: boolean; won?: boolean; attempts?: number; timeSeconds?: number }>({ completed: false });

  useEffect(() => {
    if (!isOpen) return;

    fetchDailyChallenge().then(info => {
      if (info) {
        setDailyInfo(info);
        setUserStatus(getDailyChallengeStatus(info.dateStr));
      }
    });

    // Countdown to midnight UTC
    const updateCountdown = () => {
      const now = new Date();
      const tomorrow = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1));
      const diff = Math.max(0, Math.floor((tomorrow.getTime() - now.getTime()) / 1000));
      const hours = Math.floor(diff / 3600);
      const minutes = Math.floor((diff % 3600) / 60);
      const seconds = diff % 60;
      setTimeLeft(
        `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
      );
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="w-full max-w-xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl flex flex-col max-h-[92dvh] overflow-hidden">
        {/* Header */}
        <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <Calendar className="w-5 h-5 text-amber-400 shrink-0" />
            <h2 className="text-base sm:text-lg font-bold text-white tracking-tight truncate">
              Tägliche Herausforderung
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
        <div className="p-4 sm:p-6 overflow-y-auto flex flex-col gap-4 sm:gap-5">
          {/* Hero Banner */}
          <div className="bg-gradient-to-br from-amber-950/50 via-slate-900 to-slate-950 border border-amber-500/30 rounded-2xl p-4 sm:p-5 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-amber-400 tracking-wider uppercase flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                Mission des Tages · {dailyInfo ? formatDate(dailyInfo.dateStr) : 'Heute'}
              </span>
              <div className="flex items-center gap-1.5 text-xs text-slate-400 font-mono">
                <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>Nächste Mission in {timeLeft}</span>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-200">
              Jeden Tag um 00:00 UTC wird ein weltweit identischer 4-stelliger Geheimcode (Ziffern 0–9, 10 Versuche)
              generiert. Alle Codebreaker weltweit treten unter exakt denselben Bedingungen gegeneinander an!
            </p>

            {/* Status indicator */}
            <div className="pt-2 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
              {userStatus.completed ? (
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="text-xs text-emerald-300 font-medium">
                    Heute bereits absolviert ({userStatus.won ? `Erfolg in ${userStatus.attempts} Versuchen` : 'Nicht gelöst'})
                  </span>
                </div>
              ) : (
                <span className="text-xs text-amber-300 font-medium">
                  Du hast diese Mission heute noch nicht gespielt!
                </span>
              )}

              {!userStatus.completed && (
                <button
                  onClick={() => {
                    onClose();
                    onStartDaily();
                  }}
                  className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold shadow-md shadow-amber-400/20 transition-all flex items-center gap-1.5 shrink-0"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Jetzt antreten
                </button>
              )}
            </div>
          </div>

          {/* Today's Leaderboard preview */}
          {dailyInfo && dailyInfo.leaderboard && (
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Trophy className="w-3.5 h-3.5 text-amber-400" />
                  Tages-Rangliste ({dailyInfo.leaderboard.length})
                </h3>
              </div>

              {dailyInfo.leaderboard.length === 0 ? (
                <div className="py-6 text-center bg-slate-950/40 border border-slate-800/50 rounded-xl text-slate-500 text-xs">
                  Noch keine Einträge für den heutigen Tag. Hol dir jetzt Platz 1!
                </div>
              ) : (
                <div className="border border-slate-800/80 rounded-xl overflow-hidden bg-slate-950/40">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-slate-900/90 text-slate-400 border-b border-slate-800 font-medium">
                        <th className="py-2 px-3 w-12 text-center">#</th>
                        <th className="py-2 px-3">Spieler</th>
                        <th className="py-2 px-3 font-mono">Versuche</th>
                        <th className="py-2 px-3 font-mono text-right">Zeit</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {dailyInfo.leaderboard.slice(0, 10).map((entry, idx) => (
                        <tr key={entry.id} className="hover:bg-slate-900/40">
                          <td className="py-2 px-3 text-center font-mono font-bold text-slate-400">
                            {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : idx + 1}
                          </td>
                          <td className="py-2 px-3 font-medium text-slate-200">
                            {entry.playerName}
                          </td>
                          <td className="py-2 px-3 font-mono tabular-nums text-emerald-400 font-bold">
                            {entry.attempts} / {entry.maxAttempts}
                          </td>
                          <td className="py-2 px-3 font-mono tabular-nums text-slate-400 text-right">
                            {formatTime(entry.timeSeconds)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
