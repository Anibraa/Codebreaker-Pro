import React from 'react';
import { X, HelpCircle, CheckCircle2, AlertCircle, Sparkles, BookOpen } from 'lucide-react';

interface RulesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const RulesModal: React.FC<RulesModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl flex flex-col max-h-[92dvh] overflow-hidden">
        {/* Header */}
        <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <BookOpen className="w-5 h-5 text-emerald-400 shrink-0" />
            <h2 className="text-base sm:text-lg font-bold text-white tracking-tight truncate">
              Spielanleitung & Deduktionsregeln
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
        <div className="p-4 sm:p-6 overflow-y-auto flex flex-col gap-4 sm:gap-5 text-xs text-slate-300 leading-relaxed">
          {/* Mission */}
          <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 flex flex-col gap-1.5">
            <span className="text-emerald-400 font-bold uppercase tracking-wider text-[11px]">
              Ziel des Spiels
            </span>
            <p className="text-slate-200">
              In <strong>Codebreaker Pro</strong> ist es deine Aufgabe, einen geheimen numerischen
              Sicherheitscode aus den Ziffern <strong>0 bis 9</strong> in möglichst wenigen
              Versuchen logisch zu entschlüsseln. Nach jedem abgegebenen Tipp erhältst du präzise
              Hinweispins.
            </p>
          </div>

          {/* Spielmodus */}
          <div className="flex flex-col gap-2">
            <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
              Spielmodus
            </h3>
            <div className="p-3 bg-slate-950/40 border border-slate-800 rounded-xl">
              <span className="font-bold text-white">4 Ziffern (0 bis 9)</span>
              <p className="text-slate-400 text-[11px] mt-0.5">
                Du hast maximal 10 Versuche, um den geheimen 4-stelligen Code aus den Ziffern 0 bis 9 zu knacken.
              </p>
            </div>
          </div>

          {/* Wichtig: Alle Ziffern verschieden */}
          <div className="p-4 bg-emerald-950/30 border border-emerald-500/40 rounded-xl flex flex-col gap-2">
            <div className="flex items-center gap-2 text-emerald-400 font-bold">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>Wichtig: Alle Ziffern im Code sind verschieden!</span>
            </div>
            <p className="text-slate-300">
              Im Geheimcode sowie in jedem abgegebenen Tipp kommt <strong>jede Ziffer nur genau einmal vor</strong> (keine Ziffer doppelt, dreifach oder mehrfach).
              Bereits in deinen Tipp eingefügte Ziffern können nicht nochmals gewählt werden.
            </p>
          </div>

          {/* Hinweispins erklärt */}
          <div className="flex flex-col gap-2">
            <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
              Das Auswertungssystem (Hinweispins)
            </h3>
            <div className="flex flex-col gap-2">
              <div className="flex items-start gap-3 p-3 bg-slate-950/50 border border-slate-800 rounded-xl">
                <div className="w-4 h-4 rounded-full bg-emerald-400 border border-emerald-200 shadow-sm shadow-emerald-400/50 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-emerald-300">Exakter Treffer (Grün / E):</span>
                  <p className="text-slate-400 text-[11px]">
                    Eine Ziffer ist <strong>sowohl von der Zahl als auch von der Position</strong> absolut korrekt platziert.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 bg-slate-950/50 border border-slate-800 rounded-xl">
                <div className="w-4 h-4 rounded-full bg-amber-400 border border-amber-200 shadow-sm shadow-amber-400/50 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-amber-300">Zahl richtig, falsche Position (Gelb / Z):</span>
                  <p className="text-slate-400 text-[11px]">
                    Die Ziffer kommt im Geheimcode vor, befindet sich in deinem Tipp jedoch an einer anderen Position.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 bg-slate-950/50 border border-slate-800 rounded-xl">
                <div className="w-4 h-4 rounded-full bg-slate-800 border border-slate-700 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-slate-400">Kein Treffer:</span>
                  <p className="text-slate-400 text-[11px]">
                    Die Ziffer kommt an den verbleibenden Stellen des Geheimcodes nicht vor.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Beispiel zur Auswertung */}
          <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-xl flex flex-col gap-2 font-mono">
            <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
              Beispiel zur Auswertung
            </span>
            <div className="text-slate-400 text-[11px] flex flex-col gap-1.5">
              <div>
                Geheimcode: <span className="text-emerald-400 font-bold">2 4 5 7</span>
              </div>
              <div>
                Dein Tipp: <span className="text-amber-300 font-bold">2 7 1 8</span>
              </div>
              <div className="text-slate-300 bg-slate-900/80 p-2 rounded border border-slate-800">
                Ergebnis: <span className="text-emerald-400 font-bold">1 Exakt</span> (die 2 an Stelle 1),{' '}
                <span className="text-amber-400 font-bold">1 Zahl</span> (die 7 an anderer Position).<br />
                <span className="text-[10px] text-slate-400 font-sans">
                  Die Ziffern 1 und 8 kommen im Geheimcode nicht vor.
                </span>
              </div>
            </div>
          </div>

          {/* Deduktions-Notizblock Tipp */}
          <div className="p-3 bg-slate-950/40 border border-slate-800/80 rounded-xl flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <p className="text-[11px] text-slate-400">
              <strong>Tipp:</strong> Nutze den integrierten <em>Deduktions-Notizblock</em> unterhalb des Spielbretts,
              um Ziffern als bestätigt oder ausgeschlossen zu markieren, und aktiviere bei Bedarf die Auto-Ausschluss-Funktion für 0-Treffer-Zeilen!
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-4 sm:px-6 py-2.5 sm:py-3 border-t border-slate-800 flex justify-end shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors"
          >
            Verstanden & Schließen
          </button>
        </div>
      </div>
    </div>
  );
};
