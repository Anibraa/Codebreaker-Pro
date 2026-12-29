import { GameHistoryItem, GameMode, PlayerStats, LeaderboardItem, DailyChallengeInfo } from '../types/game';

const STATS_KEY = 'codebreaker_player_stats_v2';
const HISTORY_KEY = 'codebreaker_history_v2';
const NICKNAME_KEY = 'codebreaker_player_nickname';
const DAILY_RECORD_KEY = 'codebreaker_daily_done_';

function getDefaultStats(): PlayerStats {
  const emptyModeStats = () => ({
    played: 0,
    won: 0,
    currentStreak: 0,
    maxStreak: 0,
    bestAttempts: 0,
    bestTimeSeconds: 0,
    totalAttempts: 0,
    distribution: {}
  });

  return {
    totalPlayed: 0,
    totalWon: 0,
    overallStreak: 0,
    maxOverallStreak: 0,
    modes: {
      '4': emptyModeStats(),
      '5': emptyModeStats(),
      '6': emptyModeStats(),
      'daily': emptyModeStats()
    }
  };
}

export function loadPlayerNickname(): string {
  try {
    const name = localStorage.getItem(NICKNAME_KEY);
    if (name && name.trim()) return name.trim();
  } catch {
    // Ignore storage error
  }
  return 'Codebreaker_' + Math.floor(100 + Math.random() * 900);
}

export function savePlayerNickname(name: string): void {
  try {
    localStorage.setItem(NICKNAME_KEY, name.trim().slice(0, 24));
  } catch {
    // Ignore storage error
  }
}

export function loadPlayerStats(): PlayerStats {
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.modes) {
        return parsed;
      }
    }
  } catch (err) {
    console.error('Error reading stats from storage:', err);
  }
  return getDefaultStats();
}

export function savePlayerStats(stats: PlayerStats): void {
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  } catch (err) {
    console.error('Error saving stats to storage:', err);
  }
}

export function loadGameHistory(): GameHistoryItem[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch (err) {
    console.error('Error reading history from storage:', err);
  }
  return [];
}

export function saveGameHistory(history: GameHistoryItem[]): void {
  try {
    // Keep last 100 games
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, 100)));
  } catch (err) {
    console.error('Error saving history to storage:', err);
  }
}

export function recordGameResult(
  item: GameHistoryItem
): { updatedStats: PlayerStats; updatedHistory: GameHistoryItem[] } {
  const currentStats = loadPlayerStats();
  const currentHistory = loadGameHistory();

  // Add to history
  const updatedHistory = [item, ...currentHistory].slice(0, 100);
  saveGameHistory(updatedHistory);

  // Update stats
  currentStats.totalPlayed += 1;
  const modeStats = currentStats.modes[item.mode];
  modeStats.played += 1;

  if (item.won) {
    currentStats.totalWon += 1;
    currentStats.overallStreak += 1;
    if (currentStats.overallStreak > currentStats.maxOverallStreak) {
      currentStats.maxOverallStreak = currentStats.overallStreak;
    }

    modeStats.won += 1;
    modeStats.currentStreak += 1;
    if (modeStats.currentStreak > modeStats.maxStreak) {
      modeStats.maxStreak = modeStats.currentStreak;
    }

    modeStats.totalAttempts += item.attemptsCount;
    if (modeStats.bestAttempts === 0 || item.attemptsCount < modeStats.bestAttempts) {
      modeStats.bestAttempts = item.attemptsCount;
    }
    if (modeStats.bestTimeSeconds === 0 || item.timeSeconds < modeStats.bestTimeSeconds) {
      modeStats.bestTimeSeconds = item.timeSeconds;
    }

    // Distribution
    modeStats.distribution[item.attemptsCount] = (modeStats.distribution[item.attemptsCount] || 0) + 1;
  } else {
    currentStats.overallStreak = 0;
    modeStats.currentStreak = 0;
  }

  savePlayerStats(currentStats);

  // If daily challenge, mark completed for date
  if (item.mode === 'daily' && item.dailyDate) {
    try {
      localStorage.setItem(DAILY_RECORD_KEY + item.dailyDate, JSON.stringify({
        won: item.won,
        attempts: item.attemptsCount,
        timeSeconds: item.timeSeconds
      }));
    } catch {
      // Ignore storage error
    }
  }

  return { updatedStats: currentStats, updatedHistory };
}

export function getDailyChallengeStatus(dateStr: string): { completed: boolean; won?: boolean; attempts?: number; timeSeconds?: number } {
  try {
    const raw = localStorage.getItem(DAILY_RECORD_KEY + dateStr);
    if (raw) {
      const data = JSON.parse(raw);
      return { completed: true, ...data };
    }
  } catch {
    // Ignore error
  }
  return { completed: false };
}

// Remote API methods with fallback
export async function fetchDailyChallenge(): Promise<DailyChallengeInfo | null> {
  try {
    const res = await fetch('/api/daily');
    if (res.ok) {
      return await res.json();
    }
  } catch (err) {
    console.warn('API daily fetch failed, using fallback:', err);
  }
  return null;
}

export async function fetchLeaderboard(mode?: GameMode | 'all'): Promise<LeaderboardItem[]> {
  try {
    const url = mode && mode !== 'all' ? `/api/leaderboard?mode=${mode}` : '/api/leaderboard';
    const res = await fetch(url);
    if (res.ok) {
      const data = await res.json();
      return data.leaderboard || [];
    }
  } catch (err) {
    console.warn('API leaderboard fetch failed:', err);
  }
  return [];
}

export async function submitScoreToLeaderboard(payload: {
  playerName: string;
  mode: GameMode;
  codeLength: number;
  attempts: number;
  maxAttempts: number;
  timeSeconds: number;
  won: boolean;
  dailyDate?: string;
}): Promise<{ success: boolean; rank?: number }> {
  try {
    const res = await fetch('/api/leaderboard', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (res.ok) {
      return await res.json();
    }
  } catch (err) {
    console.warn('API leaderboard submit failed:', err);
  }
  return { success: false };
}

export async function fetchGlobalStats(): Promise<any> {
  try {
    const res = await fetch('/api/stats');
    if (res.ok) {
      return await res.json();
    }
  } catch (err) {
    console.warn('API stats fetch failed:', err);
  }
  return null;
}
