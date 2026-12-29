import { GameMode, GuessEvaluation } from '../types/game';

export const DIGIT_COLORS: Record<number, { bg: string; text: string; border: string; glow: string; name: string }> = {
  0: { bg: 'bg-slate-700', text: 'text-slate-100', border: 'border-slate-500', glow: 'shadow-slate-500/30', name: 'Silbergrau' },
  1: { bg: 'bg-rose-600', text: 'text-white', border: 'border-rose-400', glow: 'shadow-rose-500/40', name: 'Karminrot' },
  2: { bg: 'bg-amber-600', text: 'text-white', border: 'border-amber-400', glow: 'shadow-amber-500/40', name: 'Bernsteingold' },
  3: { bg: 'bg-emerald-600', text: 'text-white', border: 'border-emerald-400', glow: 'shadow-emerald-500/40', name: 'Smaragdgrün' },
  4: { bg: 'bg-cyan-600', text: 'text-white', border: 'border-cyan-400', glow: 'shadow-cyan-500/40', name: 'Aquablau' },
  5: { bg: 'bg-blue-600', text: 'text-white', border: 'border-blue-400', glow: 'shadow-blue-500/40', name: 'Königsblau' },
  6: { bg: 'bg-purple-600', text: 'text-white', border: 'border-purple-400', glow: 'shadow-purple-500/40', name: 'Amethystviolett' },
  7: { bg: 'bg-pink-600', text: 'text-white', border: 'border-pink-400', glow: 'shadow-pink-500/40', name: 'Magentarosa' },
  8: { bg: 'bg-lime-600', text: 'text-white', border: 'border-lime-400', glow: 'shadow-lime-500/40', name: 'Limonengrün' },
  9: { bg: 'bg-orange-600', text: 'text-white', border: 'border-orange-400', glow: 'shadow-orange-500/40', name: 'Sonnengold' },
};

export function getModeConfig(mode: GameMode): { codeLength: number; maxAttempts: number; title: string; subtitle: string } {
  if (mode === 'daily') {
    return {
      codeLength: 4,
      maxAttempts: 10,
      title: 'Tagesmission',
      subtitle: '10 Versuche · 4 verschiedene Ziffern (0–9)'
    };
  }
  return {
    codeLength: 4,
    maxAttempts: 10,
    title: '4 Ziffern',
    subtitle: '10 Versuche · 4 verschiedene Ziffern (0–9)'
  };
}

/**
 * Generates a random secret code of given length from 0-9.
 * All digits in the code are strictly distinct (no duplicates).
 */
export function generateSecretCode(length: number): number[] {
  const pool = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  const code: number[] = [];
  for (let i = 0; i < length; i++) {
    const idx = Math.floor(Math.random() * pool.length);
    code.push(pool.splice(idx, 1)[0]);
  }
  return code;
}

/**
 * Strict multi-set evaluation of a guess against a secret code.
 * 1. Counts exact matches (same digit, same position).
 * 2. Unmatched digits in guess are checked against unmatched digits in secret (same digit, different position).
 * No digit can be counted more than its total frequency in the secret code.
 */
export function evaluateGuess(secret: number[], guess: number[]): GuessEvaluation {
  const len = secret.length;
  let exact = 0;
  let numberOnly = 0;

  const unmatchedSecret: number[] = [];
  const unmatchedGuess: number[] = [];

  for (let i = 0; i < len; i++) {
    if (guess[i] === secret[i]) {
      exact++;
    } else {
      unmatchedSecret.push(secret[i]);
      unmatchedGuess.push(guess[i]);
    }
  }

  // Count occurrences of each digit in unmatched secret
  const secretFreq: Record<number, number> = {};
  for (const digit of unmatchedSecret) {
    secretFreq[digit] = (secretFreq[digit] || 0) + 1;
  }

  // Check how many of the unmatched guess digits appear in the unmatched secret
  for (const digit of unmatchedGuess) {
    if (secretFreq[digit] && secretFreq[digit] > 0) {
      numberOnly++;
      secretFreq[digit]--;
    }
  }

  return { exact, numberOnly };
}

export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

export function formatDate(dateStr: string): string {
  try {
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      return `${parts[2]}.${parts[1]}.${parts[0]}`;
    }
    return dateStr;
  } catch {
    return dateStr;
  }
}
