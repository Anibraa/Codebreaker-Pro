/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GameStatus, GuessAttempt, DigitMark } from './types/game';
import { generateSecretCode, evaluateGuess, getModeConfig, DIGIT_COLORS, formatTime } from './utils/gameLogic';
import {
  Volume2,
  VolumeX,
  HelpCircle,
  RotateCcw,
  Maximize2,
  Minimize2,
  Clock,
  Lock,
  Unlock,
  X,
} from 'lucide-react';
import {
  playDigitTone,
  playDeleteTone,
  playEvaluationTone,
  playWinFanfare,
  playLoseTone,
  isAudioEnabled,
  setAudioEnabled,
  playClickTone,
} from './utils/audio';
import { Header } from './components/Header';
import { GameBoard } from './components/GameBoard';
import { DigitKeyboard } from './components/DigitKeyboard';
import { DeductionMatrix } from './components/DeductionMatrix';
import { GameOverModal } from './components/GameOverModal';
import { RulesModal } from './components/RulesModal';

export default function App() {
  // Game Setup State (Einzelspieler: 4 verschiedene Ziffern 0-9, 10 Versuche)
  const modeConfig = getModeConfig('4');

  const [secretCode, setSecretCode] = useState<number[]>(() => generateSecretCode(4));
  const [guesses, setGuesses] = useState<GuessAttempt[]>([]);
  const [currentGuess, setCurrentGuess] = useState<(number | null)[]>([null, null, null, null]);
  const [currentSlotIndex, setCurrentSlotIndex] = useState<number>(0);
  const [status, setStatus] = useState<GameStatus>('PLAYING');
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);

  // Scratchpad & Deduction Marks
  const [digitMarks, setDigitMarks] = useState<Record<number, DigitMark>>({});
  const [autoExcludeZeroHits, setAutoExcludeZeroHits] = useState<boolean>(true);

  // Sound preference
  const [soundOn, setSoundOn] = useState<boolean>(isAudioEnabled());

  // Fullscreen & Mobile Landscape State
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [isMobileLandscape, setIsMobileLandscape] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(orientation: landscape) and (max-height: 560px)').matches;
  });

  // Modals & Hints
  const [showRulesModal, setShowRulesModal] = useState<boolean>(false);
  const [showGameOverModal, setShowGameOverModal] = useState<boolean>(false);
  const [showFullscreenHint, setShowFullscreenHint] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      const isStandalone =
        window.matchMedia('(display-mode: standalone)').matches ||
        window.matchMedia('(display-mode: fullscreen)').matches ||
        Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone);
      if (isStandalone) return false;
      return sessionStorage.getItem('codebreaker_fs_hint_dismissed') !== '1';
    } catch {
      return true;
    }
  });

  const dismissFullscreenHint = useCallback(() => {
    setShowFullscreenHint(false);
    try {
      sessionStorage.setItem('codebreaker_fs_hint_dismissed', '1');
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Timer Ref
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Reactive mobile landscape orientation listener
  useEffect(() => {
    const mq = window.matchMedia('(orientation: landscape) and (max-height: 560px)');
    const handleChange = (e: MediaQueryListEvent) => setIsMobileLandscape(e.matches);
    setIsMobileLandscape(mq.matches);
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  // Hide fullscreen hint automatically once fullscreen is active
  useEffect(() => {
    if (isFullscreen && showFullscreenHint) {
      dismissFullscreenHint();
    }
  }, [isFullscreen, showFullscreenHint, dismissFullscreenHint]);

  // Fullscreen toggle handler (supports native Fullscreen API + Safari webkit + in-app fullscreen fallback on iOS)
  const toggleFullscreen = useCallback(() => {
    const doc = document as Document & {
      webkitFullscreenElement?: Element | null;
      webkitExitFullscreen?: () => Promise<void> | void;
    };
    const rootEl = document.documentElement as HTMLElement & {
      webkitRequestFullscreen?: () => Promise<void> | void;
    };

    const hasNativeFullscreen = Boolean(doc.fullscreenElement || doc.webkitFullscreenElement);

    if (!isFullscreen) {
      setIsFullscreen(true);
      try {
        if (!hasNativeFullscreen) {
          if (rootEl.requestFullscreen) {
            rootEl.requestFullscreen().catch(() => {});
          } else if (rootEl.webkitRequestFullscreen) {
            rootEl.webkitRequestFullscreen();
          }
        }
      } catch {
        // Keep in-app fullscreen active even if browser blocks native API (e.g. iOS Safari)
      }
    } else {
      setIsFullscreen(false);
      try {
        if (doc.fullscreenElement && doc.exitFullscreen) {
          doc.exitFullscreen().catch(() => {});
        } else if (doc.webkitFullscreenElement && doc.webkitExitFullscreen) {
          doc.webkitExitFullscreen();
        }
      } catch {
        // Ignore
      }
    }
  }, [isFullscreen]);

  // Listen for native fullscreen exit & keyboard shortcuts
  useEffect(() => {
    const doc = document as Document & { webkitFullscreenElement?: Element | null };

    const handleFullscreenChange = () => {
      const nativeActive = Boolean(doc.fullscreenElement || doc.webkitFullscreenElement);
      setIsFullscreen(nativeActive);
    };

    const handleKey = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return;
      if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        toggleFullscreen();
      } else if (e.key === 'Escape' && isFullscreen) {
        setIsFullscreen(false);
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
      window.removeEventListener('keydown', handleKey);
    };
  }, [toggleFullscreen, isFullscreen]);

  // Initialize a new single-player game
  const initGame = useCallback(() => {
    setGuesses([]);
    setCurrentGuess(new Array(4).fill(null));
    setCurrentSlotIndex(0);
    setStatus('PLAYING');
    setElapsedSeconds(0);
    setDigitMarks({});
    setSecretCode(generateSecretCode(4));
  }, []);

  // Sound Toggle
  const handleToggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    setAudioEnabled(next);
    if (next) playDigitTone(5);
  };

  // Timer effect
  useEffect(() => {
    if (status === 'PLAYING') {
      timerRef.current = setInterval(() => {
        setElapsedSeconds((prev) => prev + 1);
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [status]);

  // Digit Input Handler - Enforces distinct digits (no number may appear twice in the guess)
  const handleDigitInput = useCallback((digit: number) => {
    if (status !== 'PLAYING') return;

    // Check if digit is already in current guess at another slot
    const existingIndex = currentGuess.indexOf(digit);
    if (existingIndex !== -1 && existingIndex !== currentSlotIndex) {
      playDeleteTone();
      return;
    }

    playDigitTone(digit);

    setCurrentGuess((prev) => {
      const next = [...prev];
      next[currentSlotIndex] = digit;
      return next;
    });

    // Advance to next slot
    setCurrentSlotIndex((prev) => {
      if (prev < modeConfig.codeLength - 1) {
        return prev + 1;
      }
      return prev;
    });
  }, [status, currentSlotIndex, currentGuess, modeConfig.codeLength]);

  // Delete Slot Handler
  const handleDelete = useCallback(() => {
    if (status !== 'PLAYING') return;

    playDeleteTone();

    setCurrentGuess((prev) => {
      const next = [...prev];
      if (next[currentSlotIndex] !== null) {
        next[currentSlotIndex] = null;
        return next;
      } else if (currentSlotIndex > 0) {
        next[currentSlotIndex - 1] = null;
        setCurrentSlotIndex((idx) => Math.max(0, idx - 1));
        return next;
      }
      return next;
    });
  }, [status, currentSlotIndex]);

  // Clear Row Handler
  const handleClear = useCallback(() => {
    if (status !== 'PLAYING') return;
    playDeleteTone();
    setCurrentGuess(new Array(modeConfig.codeLength).fill(null));
    setCurrentSlotIndex(0);
  }, [status, modeConfig.codeLength]);

  // Slot Navigation
  const handleNavigateSlot = useCallback((direction: 'left' | 'right') => {
    setCurrentSlotIndex((prev) => {
      if (direction === 'left') return Math.max(0, prev - 1);
      return Math.min(modeConfig.codeLength - 1, prev + 1);
    });
  }, [modeConfig.codeLength]);

  // Submit Guess Handler
  const handleSubmit = useCallback(async () => {
    if (status !== 'PLAYING') return;
    if (currentGuess.some((v) => v === null)) return;

    const fullGuess = currentGuess as number[];
    const evalResult = evaluateGuess(secretCode, fullGuess);
    const newAttempt: GuessAttempt = {
      guess: fullGuess,
      evaluation: evalResult,
      timestamp: Date.now(),
    };

    const nextGuesses = [...guesses, newAttempt];
    setGuesses(nextGuesses);

    playEvaluationTone(evalResult.exact, evalResult.numberOnly);

    // Auto-exclude zero hits if active
    if (autoExcludeZeroHits && evalResult.exact === 0 && evalResult.numberOnly === 0) {
      setDigitMarks((prev) => {
        const updated = { ...prev };
        fullGuess.forEach((d) => {
          if (updated[d] !== 'confirmed') {
            updated[d] = 'eliminated';
          }
        });
        return updated;
      });
    }

    // Check Win
    if (evalResult.exact === modeConfig.codeLength) {
      setStatus('WON');
      playWinFanfare();
      setTimeout(() => setShowGameOverModal(true), 800);
      return;
    }

    // Check Loss (Exceeded max attempts)
    if (nextGuesses.length >= modeConfig.maxAttempts) {
      setStatus('LOST');
      playLoseTone();
      setTimeout(() => setShowGameOverModal(true), 800);
      return;
    }

    // Reset current row for next attempt
    setCurrentGuess(new Array(modeConfig.codeLength).fill(null));
    setCurrentSlotIndex(0);
  }, [
    status,
    currentGuess,
    secretCode,
    guesses,
    modeConfig,
    autoExcludeZeroHits,
  ]);

  // Scratchpad Toggle Mark
  const handleToggleMark = (digit: number) => {
    playClickTone();
    setDigitMarks((prev) => {
      const current = prev[digit] || 'neutral';
      let next: DigitMark = 'confirmed';
      if (current === 'confirmed') next = 'eliminated';
      else if (current === 'eliminated') next = 'neutral';
      return { ...prev, [digit]: next };
    });
  };

  const isReadyToSubmit = currentGuess.every((v) => v !== null);

  const isFinished = status !== 'PLAYING';
  const remainingAttempts = Math.max(0, modeConfig.maxAttempts - guesses.length);

  return (
    <div className="fixed inset-0 h-[100dvh] w-[100dvw] safe-fullscreen overflow-hidden bg-[#090d16] text-slate-100 flex flex-col selection:bg-emerald-500/30 selection:text-emerald-200">
      {/* Top Navigation - Im Vollbild & im mobilen Querformat ausgeblendet (keine Balken oben) */}
      {!isFullscreen && !isMobileLandscape && (
        <Header
          onOpenRules={() => setShowRulesModal(true)}
          onNewGame={initGame}
          soundEnabled={soundOn}
          onToggleSound={handleToggleSound}
          isFullscreen={isFullscreen}
          onToggleFullscreen={toggleFullscreen}
        />
      )}

      {isMobileLandscape ? (
        /* Mobiles Querformat: Vollbild ohne Balken oben und unten (links 10 Versuche über 100% Höhe, rechts Side-Dock) */
        <main className="flex-1 min-h-0 w-full flex flex-row p-1 gap-1.5 overflow-hidden">
          {/* Links: Versuchsverlauf über volle Bildschirmhöhe */}
          <div className="flex-1 min-w-0 h-full flex flex-col">
            <GameBoard
              mode="4"
              codeLength={modeConfig.codeLength}
              maxAttempts={modeConfig.maxAttempts}
              secretCode={secretCode}
              guesses={guesses}
              currentGuess={currentGuess}
              currentSlotIndex={currentSlotIndex}
              onSelectSlot={(idx) => setCurrentSlotIndex(idx)}
              status={status}
              elapsedSeconds={elapsedSeconds}
              isDaily={false}
              compactLandscape={true}
            />
          </div>

          {/* Rechts: Kompaktes Side-Dock (Steuerung, Zielcode, 2x5 Ziffernblock - 0 Überlappung) */}
          <aside className="w-[244px] shrink-0 h-full bg-slate-900/85 border border-slate-800 rounded-lg p-1.5 flex flex-col justify-between gap-1 overflow-hidden">
            {/* Oberer Steuerblock: Zeile 1 Timer & Versuche, Zeile 2 Gleichmäßige Icon-Leiste */}
            <div className="flex flex-col gap-1 shrink-0">
              <div className="flex items-center justify-between gap-1 px-0.5">
                <span className="flex items-center gap-1 font-mono font-bold text-xs text-slate-200 tabular-nums">
                  <Clock className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  {formatTime(elapsedSeconds)}
                </span>
                <span
                  className={`font-mono font-bold px-2 py-0.5 rounded border text-[11px] shrink-0 ${
                    remainingAttempts <= 3 && !isFinished
                      ? 'bg-rose-950/70 border-rose-500/80 text-rose-300'
                      : 'bg-slate-950 border-slate-700 text-slate-300'
                  }`}
                >
                  {isFinished ? (status === 'WON' ? 'Sieg!' : 'Ende') : `${remainingAttempts}/${modeConfig.maxAttempts} übrig`}
                </span>
              </div>

              <div className="grid grid-cols-4 gap-1">
                <button
                  onClick={handleToggleSound}
                  title={soundOn ? 'Ton aus' : 'Ton an'}
                  className="h-7 flex items-center justify-center text-slate-300 hover:text-white rounded bg-slate-950/80 border border-slate-800 hover:bg-slate-800"
                >
                  {soundOn ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
                </button>
                <button
                  onClick={() => setShowRulesModal(true)}
                  title="Spielregeln"
                  className="h-7 flex items-center justify-center text-slate-300 hover:text-white rounded bg-slate-950/80 border border-slate-800 hover:bg-slate-800"
                >
                  <HelpCircle className="w-4 h-4" />
                </button>
                <button
                  onClick={toggleFullscreen}
                  title={isFullscreen ? 'Vollbild beenden' : 'Vollbild aktivieren'}
                  className="h-7 flex items-center justify-center text-emerald-400 hover:text-white rounded bg-slate-800/90 border border-slate-700"
                >
                  {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>
                <button
                  onClick={initGame}
                  title="Neustart"
                  className="h-7 flex items-center justify-center text-emerald-400 hover:text-white rounded bg-slate-800/90 border border-slate-700"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Kompakter Zielcode */}
            <div className="bg-slate-950/80 border border-slate-800 rounded-md px-2 py-1 flex items-center justify-between gap-1.5 shrink-0">
              <span className="text-[10px] font-semibold text-slate-400 uppercase flex items-center gap-1 shrink-0">
                {isFinished ? (
                  <Unlock className={`w-3 h-3 ${status === 'WON' ? 'text-emerald-400' : 'text-rose-400'}`} />
                ) : (
                  <Lock className="w-3 h-3 text-amber-400" />
                )}
                Zielcode
              </span>
              <div className="flex items-center gap-1.5 bg-black/90 px-1.5 py-0.5 rounded border border-black shrink-0">
                {Array.from({ length: modeConfig.codeLength }).map((_, idx) => {
                  const digit = secretCode[idx];
                  const colorConfig = isFinished && digit !== undefined ? DIGIT_COLORS[digit] : null;
                  return (
                    <div
                      key={`dock-vault-${idx}`}
                      className={`w-5 h-5 aspect-square rounded-none border flex items-center justify-center font-mono text-xs font-black leading-none ${
                        isFinished && colorConfig
                          ? `${colorConfig.bg} ${colorConfig.text} ${colorConfig.border}`
                          : 'bg-slate-900 border-slate-700 text-slate-500'
                      }`}
                    >
                      {isFinished && digit !== undefined ? digit : '·'}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Ziffernblock 2x5 + Aktionen */}
            <DigitKeyboard
              onDigitInput={handleDigitInput}
              onDelete={handleDelete}
              onClear={handleClear}
              onSubmit={handleSubmit}
              onNavigateSlot={handleNavigateSlot}
              isReadyToSubmit={isReadyToSubmit}
              digitMarks={digitMarks}
              disabled={status !== 'PLAYING'}
              currentGuess={currentGuess}
              layout="side-dock"
            />
          </aside>
        </main>
      ) : (
        /* Hochformat & Desktop: Vollflächiges Spielfeld ohne überflüssige Balken oben/unten */
        <main className="flex-1 min-h-0 w-full max-w-6xl xl:max-w-[1440px] mx-auto px-1 sm:px-4 py-0.5 sm:py-1 flex flex-col justify-between gap-1 overflow-hidden">
          {/* Oben: Geheimcode-Tresor & Versuchsverlauf (nicht scrollbar, alle 10 Versuche groß & zentriert) */}
          <div className="flex-1 min-h-0 flex flex-col">
            <GameBoard
              mode="4"
              codeLength={modeConfig.codeLength}
              maxAttempts={modeConfig.maxAttempts}
              secretCode={secretCode}
              guesses={guesses}
              currentGuess={currentGuess}
              currentSlotIndex={currentSlotIndex}
              onSelectSlot={(idx) => setCurrentSlotIndex(idx)}
              status={status}
              elapsedSeconds={elapsedSeconds}
              isDaily={false}
              isFullscreen={isFullscreen}
              onToggleFullscreen={toggleFullscreen}
              onNewGame={initGame}
            />
          </div>

          {/* Unten: Kompakter Eingabebereich (auf Mobilgeräten & im Vollbild kein zusätzlicher Notizblock-Balken unten) */}
          <div className="shrink-0 flex flex-col gap-1">
            <div className="bg-slate-900/70 border border-slate-800 rounded-lg sm:rounded-xl p-1 shadow-lg">
              <DigitKeyboard
                onDigitInput={handleDigitInput}
                onDelete={handleDelete}
                onClear={handleClear}
                onSubmit={handleSubmit}
                onNavigateSlot={handleNavigateSlot}
                isReadyToSubmit={isReadyToSubmit}
                digitMarks={digitMarks}
                disabled={status !== 'PLAYING'}
                currentGuess={currentGuess}
              />
            </div>

            {/* Deduktions-Notizblock nur auf Desktop außerhalb des Vollbilds (kein unterer Balken auf Mobilgeräten) */}
            {!isFullscreen && (
              <div className="hidden sm:block">
                <DeductionMatrix
                  digitMarks={digitMarks}
                  onToggleMark={handleToggleMark}
                  onClearMarks={() => setDigitMarks({})}
                  autoExcludeZeroHits={autoExcludeZeroHits}
                  onToggleAutoExclude={() => setAutoExcludeZeroHits(!autoExcludeZeroHits)}
                  defaultOpen={false}
                />
              </div>
            )}
          </div>
        </main>
      )}

      {/* Kompakter Vollbild-Hinweis beim Öffnen im Browser */}
      {showFullscreenHint && !isFullscreen && (
        <div
          role="dialog"
          aria-label="Hinweis zum Vollbildmodus"
          className={`fixed z-50 w-[min(calc(100vw-16px),310px)] bg-slate-900/95 border border-emerald-500/60 rounded-xl shadow-2xl shadow-black/70 backdrop-blur-md p-3 flex flex-col gap-2.5 text-left ${
            isMobileLandscape ? 'top-2 right-2' : 'top-12 right-2 sm:right-4'
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-7 h-7 rounded-lg bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center shrink-0">
                <Maximize2 className="w-4 h-4 text-emerald-400" />
              </div>
              <span className="text-xs sm:text-sm font-bold text-white leading-tight">
                Tipp: Vollbildmodus nutzen
              </span>
            </div>
            <button
              onClick={dismissFullscreenHint}
              aria-label="Hinweis schließen"
              className="p-1 text-slate-400 hover:text-white rounded-md hover:bg-slate-800 transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-[11px] sm:text-xs text-slate-300 leading-relaxed">
            Für eine noch größere Ansicht – besonders praktisch auf dem Smartphone – kannst du das Spiel jederzeit über das{' '}
            <span className="inline-flex items-center align-middle px-1 py-0.5 mx-0.5 rounded bg-slate-800 border border-slate-700">
              <Maximize2 className="w-3 h-3 text-emerald-400" />
            </span>
            -Symbol oben im Vollbild starten.
          </p>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                dismissFullscreenHint();
                toggleFullscreen();
              }}
              className="flex-1 py-1.5 px-3 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-bold text-xs hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-1.5 shadow-sm"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>Vollbild aktivieren</span>
            </button>
            <button
              onClick={dismissFullscreenHint}
              className="py-1.5 px-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 font-semibold text-xs transition-colors"
            >
              Später
            </button>
          </div>
        </div>
      )}

      {/* Modals */}
      <RulesModal
        isOpen={showRulesModal}
        onClose={() => setShowRulesModal(false)}
      />

      <GameOverModal
        isOpen={showGameOverModal}
        onClose={() => setShowGameOverModal(false)}
        status={status}
        codeLength={modeConfig.codeLength}
        secretCode={secretCode}
        attempts={guesses.length}
        maxAttempts={modeConfig.maxAttempts}
        elapsedSeconds={elapsedSeconds}
        onNewGame={initGame}
      />
    </div>
  );
}
