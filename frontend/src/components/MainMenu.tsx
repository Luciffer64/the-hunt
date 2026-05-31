import { motion } from 'framer-motion';
import { Bot, Shield, Swords, Users } from 'lucide-react';
import { GameMode, GameSettings } from '../types/game';
import { modeToSettings } from '../game/state';
import { Button } from './Button';

interface MainMenuProps {
  settings: GameSettings;
  onStart: (settings: GameSettings) => void;
}

const modes: Array<{ id: GameMode; title: string; text: string; icon: typeof Swords }> = [
  { id: 'player-vs-ai', title: 'Play as Tiger', text: 'You play as the Tiger. The Hunters close in.', icon: Swords },
  { id: 'player-as-hunters', title: 'Play as Hunters', text: 'Coordinate the Hunters while the Tiger calculates its escape.', icon: Shield },
  { id: 'local', title: 'Local Multiplayer', text: 'Pass the board between two human tacticians.', icon: Users },
  { id: 'ai-vs-ai', title: 'AI Demo', text: 'Watch both sides calculate the hunt.', icon: Bot }
];

export function MainMenu({ settings, onStart }: MainMenuProps) {
  return (
    <main className="grid min-h-screen place-items-center px-5 py-10 text-hunt-silver">
      <motion.section initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-5xl">
        <div className="mb-8">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.32em] text-hunt-gold">Asymmetric strategy</p>
          <h1 className="font-display text-5xl font-bold text-white sm:text-7xl">The Hunt</h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-hunt-iron">
            One Tiger. Four Hunters. A triangular field of pressure, sacrifice, and escape.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {modes.map(({ id, title, text, icon: Icon }) => (
            <motion.button
              key={id}
              whileHover={{ y: -4 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onStart(modeToSettings(id, settings))}
              className="glass group min-h-56 rounded-lg p-5 text-left transition hover:border-hunt-gold/50"
            >
              <Icon className="mb-6 h-9 w-9 text-hunt-gold transition group-hover:scale-110" />
              <h2 className="font-display text-2xl text-white">{title}</h2>
              <p className="mt-3 text-sm leading-6 text-hunt-iron">{text}</p>
              <span className="mt-6 inline-flex text-sm font-semibold text-hunt-gold">Enter the board</span>
            </motion.button>
          ))}
        </div>

        <div className="mt-6 flex items-center gap-3">
          <Button onClick={() => onStart(settings)} variant="primary">
            Resume Standard Hunt
          </Button>
        </div>
      </motion.section>
    </main>
  );
}
