import { motion } from 'framer-motion';
import { Crown } from 'lucide-react';
import { GameState } from '../types/game';
import { Button } from './Button';

interface VictoryScreenProps {
  state: GameState;
  onRestart: () => void;
  onMenu: () => void;
}

export function VictoryScreen({ state, onRestart, onMenu }: VictoryScreenProps) {
  if (state.status !== 'victory') return null;

  return (
    <div className="fixed inset-0 z-40 grid place-items-center bg-black/75 px-4">
      <motion.div initial={{ opacity: 0, y: 20, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} className="glass max-w-md rounded-lg p-7 text-center">
        <Crown className="mx-auto mb-4 h-12 w-12 text-hunt-gold" />
        <p className="text-xs uppercase tracking-[0.3em] text-hunt-gold">Victory</p>
        <h2 className="mt-2 font-display text-4xl text-white">{state.winner === 'tiger' ? 'Tiger Prevails' : 'Hunters Prevail'}</h2>
        <p className="mt-4 text-hunt-iron">{state.victoryReason}</p>
        <div className="mt-6 flex justify-center gap-3">
          <Button onClick={onMenu}>Main Menu</Button>
          <Button variant="primary" onClick={onRestart}>
            Hunt Again
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
