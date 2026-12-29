import express, { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Ensure data folder and file exist
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'codebreaker_store.json');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

interface LeaderboardRecord {
  id: string;
  playerName: string;
  mode: '4' | '5' | '6' | 'daily';
  codeLength: number;
  attempts: number;
  maxAttempts: number;
  timeSeconds: number;
  timestamp: number;
  dateStr: string;
  dailyDate?: string;
  won: boolean;
}

interface GlobalData {
  leaderboard: LeaderboardRecord[];
  totalGames: number;
  totalWins: number;
}

function getInitialData(): GlobalData {
  const now = Date.now();
  const todayStr = new Date().toISOString().split('T')[0];

  const defaultLeaderboard: LeaderboardRecord[] = [
    {
      id: 'init-1',
      playerName: 'Kryptos_Ace',
      mode: '4',
      codeLength: 4,
      attempts: 3,
      maxAttempts: 10,
      timeSeconds: 42,
      timestamp: now - 3600000 * 4,
      dateStr: todayStr,
      won: true
    },
    {
      id: 'init-2',
      playerName: 'Ada_L',
      mode: '4',
      codeLength: 4,
      attempts: 4,
      maxAttempts: 10,
      timeSeconds: 58,
      timestamp: now - 3600000 * 8,
      dateStr: todayStr,
      won: true
    },
    {
      id: 'init-3',
      playerName: 'DeduktionMeister',
      mode: '4',
      codeLength: 4,
      attempts: 5,
      maxAttempts: 10,
      timeSeconds: 74,
      timestamp: now - 3600000 * 12,
      dateStr: todayStr,
      won: true
    },
    {
      id: 'init-8',
      playerName: 'DailyCracker',
      mode: 'daily',
      codeLength: 4,
      attempts: 4,
      maxAttempts: 10,
      timeSeconds: 88,
      timestamp: now - 3600000 * 3,
      dateStr: todayStr,
      dailyDate: todayStr,
      won: true
    },
    {
      id: 'init-9',
      playerName: 'Zahlenfuchs',
      mode: 'daily',
      codeLength: 4,
      attempts: 6,
      maxAttempts: 10,
      timeSeconds: 134,
      timestamp: now - 3600000 * 6,
      dateStr: todayStr,
      dailyDate: todayStr,
      won: true
    }
  ];

  return {
    leaderboard: defaultLeaderboard,
    totalGames: 428,
    totalWins: 312
  };
}

function loadData(): GlobalData {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf-8');
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.leaderboard)) {
        return parsed;
      }
    }
  } catch (err) {
    console.error('Error loading data file, re-initializing:', err);
  }

  const initial = getInitialData();
  saveData(initial);
  return initial;
}

function saveData(data: GlobalData) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving data file:', err);
  }
}

// Pseudo-random generator for daily seed with all distinct digits (0-9)
function generateDailyDigits(dateStr: string, length: number = 4): number[] {
  let hash = 0;
  for (let i = 0; i < dateStr.length; i++) {
    const char = dateStr.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }

  // Seeded Linear Congruential Generator
  let seed = Math.abs(hash) + 4242;
  const pool = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  const digits: number[] = [];
  for (let i = 0; i < length; i++) {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    const poolIdx = Math.floor((seed / 4294967296) * pool.length);
    digits.push(pool.splice(poolIdx, 1)[0]);
  }
  return digits;
}

// REST Endpoints
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', name: 'Codebreaker Pro API', time: new Date().toISOString() });
});

// Daily challenge endpoint
app.get('/api/daily', (_req: Request, res: Response) => {
  const todayStr = new Date().toISOString().split('T')[0];
  const digits = generateDailyDigits(todayStr, 4);
  const data = loadData();
  const dailyLeaderboard = data.leaderboard
    .filter(item => item.mode === 'daily' && item.dailyDate === todayStr)
    .sort((a, b) => a.attempts - b.attempts || a.timeSeconds - b.timeSeconds);

  res.json({
    dateStr: todayStr,
    codeLength: 4,
    maxAttempts: 10,
    code: digits, // Server provides today's code verification
    leaderboard: dailyLeaderboard
  });
});

// Global leaderboard endpoint
app.get('/api/leaderboard', (req: Request, res: Response) => {
  const mode = req.query.mode as string | undefined;
  const data = loadData();

  let list = data.leaderboard;
  if (mode && mode !== 'all') {
    list = list.filter(item => item.mode === mode);
  }

  // Sort by fewest attempts, then fastest time, then newest
  list.sort((a, b) => {
    if (a.attempts !== b.attempts) return a.attempts - b.attempts;
    if (a.timeSeconds !== b.timeSeconds) return a.timeSeconds - b.timeSeconds;
    return b.timestamp - a.timestamp;
  });

  res.json({
    total: list.length,
    leaderboard: list.slice(0, 100)
  });
});

// Submit score endpoint
app.post('/api/leaderboard', (req: Request, res: Response) => {
  const { playerName, mode, codeLength, attempts, maxAttempts, timeSeconds, won, dailyDate } = req.body;

  if (!playerName || !mode || typeof attempts !== 'number') {
    res.status(400).json({ error: 'Ungültige Daten übermittelt.' });
    return;
  }

  const safeName = String(playerName).trim().slice(0, 24) || 'Codebreaker';
  const data = loadData();

  const newEntry: LeaderboardRecord = {
    id: 'entry-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7),
    playerName: safeName,
    mode: mode as any,
    codeLength: Number(codeLength) || 4,
    attempts: Math.max(1, Math.min(attempts, maxAttempts || 20)),
    maxAttempts: Number(maxAttempts) || 10,
    timeSeconds: Math.max(1, Number(timeSeconds) || 60),
    timestamp: Date.now(),
    dateStr: new Date().toISOString().split('T')[0],
    dailyDate: dailyDate || undefined,
    won: Boolean(won)
  };

  data.leaderboard.push(newEntry);
  data.totalGames += 1;
  if (won) {
    data.totalWins += 1;
  }

  saveData(data);

  // Calculate rank for this entry in its mode
  const modeEntries = data.leaderboard
    .filter(item => item.mode === mode)
    .sort((a, b) => a.attempts - b.attempts || a.timeSeconds - b.timeSeconds);
  const rank = modeEntries.findIndex(item => item.id === newEntry.id) + 1;

  res.json({
    success: true,
    entry: newEntry,
    rank
  });
});

// Global stats endpoint
app.get('/api/stats', (_req: Request, res: Response) => {
  const data = loadData();

  const modeBreakdown: Record<string, { count: number, avgAttempts: number }> = {};
  for (const item of data.leaderboard) {
    if (!modeBreakdown[item.mode]) {
      modeBreakdown[item.mode] = { count: 0, avgAttempts: 0 };
    }
    modeBreakdown[item.mode].count += 1;
    modeBreakdown[item.mode].avgAttempts += item.attempts;
  }

  for (const k in modeBreakdown) {
    if (modeBreakdown[k].count > 0) {
      modeBreakdown[k].avgAttempts = Math.round((modeBreakdown[k].avgAttempts / modeBreakdown[k].count) * 10) / 10;
    }
  }

  res.json({
    totalGames: data.totalGames,
    totalWins: data.totalWins,
    winRate: data.totalGames > 0 ? Math.round((data.totalWins / data.totalGames) * 100) : 0,
    modeBreakdown,
    recentEntries: data.leaderboard.slice(-5).reverse()
  });
});

// Vite or Static file serving
async function setupViteOrStatic() {
  const isProduction = process.env.NODE_ENV === 'production';

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, () => {
    console.log(`Codebreaker Pro Server running on port ${PORT}`);
  });
}

setupViteOrStatic().catch(err => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
