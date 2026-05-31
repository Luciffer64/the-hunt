import { History, Moon, RotateCcw, Settings, StepBack, Volume2, VolumeX } from 'lucide-react';
import { GameState, Move } from '../types/game';
import { Button } from './Button';

interface ControlPanelProps {
  state: GameState;
  history: Move[];
  onUndo: () => void;
  onRestart: () => void;
  onReplay: () => void;
  onSettings: () => void;
  onToggleSound: () => void;
}

export function ControlPanel({ state, history, onUndo, onRestart, onReplay, onSettings, onToggleSound }: ControlPanelProps) {
  const captured = state.pieces.filter((piece) => piece.type === 'hunter' && !piece.alive).length;

  return (
    <aside className="glass rounded-lg p-4">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-hunt-gold">Turn</p>
          <h2 className="font-display text-2xl text-white">{state.turn === 'tiger' ? 'Tiger' : 'Hunters'}</h2>
        </div>
        <div className="rounded-md border border-white/10 px-3 py-2 text-right">
          <p className="text-xs text-hunt-iron">Captured</p>
          <p className="text-lg font-bold text-hunt-gold">{captured}/3</p>
        </div>
      </div>

      <div className="mb-4 grid grid-cols-2 gap-2">
        <Button icon={<StepBack size={16} />} onClick={onUndo} disabled={!history.length}>
          Undo
        </Button>
        <Button icon={<RotateCcw size={16} />} onClick={onRestart}>
          Restart
        </Button>
        <Button icon={<History size={16} />} onClick={onReplay} disabled={!history.length}>
          Replay
        </Button>
        <Button icon={state.settings.sound ? <Volume2 size={16} /> : <VolumeX size={16} />} onClick={onToggleSound}>
          Sound
        </Button>
        <Button icon={<Moon size={16} />} onClick={onSettings} className="col-span-2">
          <Settings size={16} />
          Settings
        </Button>
      </div>

      <div>
        <p className="mb-3 text-xs uppercase tracking-[0.25em] text-hunt-gold">Move History</p>
        <div className="max-h-64 space-y-2 overflow-auto pr-1">
          {history.length === 0 && <p className="text-sm text-hunt-iron">The board is waiting.</p>}
          {history.map((move, index) => (
            <div key={move.id} className="rounded-md border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-hunt-silver">
              <span className="mr-2 text-hunt-gold">{index + 1}.</span>
              <span className="font-semibold">{move.player === 'tiger' ? 'Tiger' : 'Hunter'}</span>
              <span className="text-hunt-iron"> {move.path.join(' -> ')}</span>
              {move.capturedIds.length > 0 && <span className="ml-2 text-red-300">x{move.capturedIds.length}</span>}
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}
