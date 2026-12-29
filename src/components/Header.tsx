import React from 'react';
import { Volume2, VolumeX, HelpCircle, RotateCcw, Maximize2, Minimize2 } from 'lucide-react';

interface HeaderProps {
  onOpenRules: () => void;
  onNewGame: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenRules,
  onNewGame,
  soundEnabled,
  onToggleSound,
  isFullscreen,
  onToggleFullscreen,
}) => {
  return (
    <header className="border-b border-slate-800/80 bg-slate-950/95 backdrop-blur-md shrink-0 z-40 select-none">
      <div className="max-w-7xl mx-auto px-2 sm:px-4 py-1 sm:py-1.5 flex items-center justify-between gap-1.5 sm:gap-4">
        {/* Brand Zone */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-cyan-600 flex items-center justify-center shadow-lg shadow-emerald-500/20 border border-emerald-400/40">
            <span className="font-mono font-black text-slate-950 text-xs sm:text-sm tracking-tighter">CP</span>
          </div>
          <span className="text-sm sm:text-lg font-bold tracking-tight text-white whitespace-nowrap">
            CODEBREAKER <span className="text-emerald-400 font-extrabold">PRO</span>
          </span>
        </div>

        {/* Actions Cluster */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <button
            onClick={onToggleSound}
            title={soundEnabled ? 'Ton ausschalten' : 'Ton einschalten'}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
          </button>

          <button
            onClick={onOpenRules}
            title="Spielregeln & Anleitung"
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <HelpCircle className="w-4 h-4" />
          </button>

          {/* Fullscreen Mode Button */}
          <button
            onClick={onToggleFullscreen}
            title={isFullscreen ? 'Vollbild beenden (Esc)' : 'Vollbild aktivieren'}
            className={`p-1.5 sm:px-2 sm:py-1.5 rounded-lg transition-colors flex items-center gap-1 border ${
              isFullscreen
                ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                : 'bg-slate-900 border-slate-700/80 text-slate-200 hover:text-white hover:bg-slate-800'
            }`}
          >
            {isFullscreen ? (
              <Minimize2 className="w-4 h-4 text-emerald-400" />
            ) : (
              <Maximize2 className="w-4 h-4 text-emerald-400" />
            )}
            <span className="hidden xl:inline text-xs font-semibold">
              {isFullscreen ? 'Normal' : 'Vollbild'}
            </span>
          </button>

          <button
            onClick={onNewGame}
            title="Neues Spiel starten"
            className="flex items-center gap-1 px-2 sm:px-3 py-1 sm:py-1.5 text-xs font-semibold text-slate-100 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-all whitespace-nowrap shadow-sm"
          >
            <RotateCcw className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden sm:inline">Neustart</span>
          </button>
        </div>
      </div>
    </header>
  );
};
