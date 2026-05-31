import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { Difficulty, GameSettings, ThemeMode } from '../types/game';
import { Button } from './Button';

interface SettingsModalProps {
  settings: GameSettings;
  onClose: () => void;
  onChange: (settings: Partial<GameSettings>) => void;
}

export function SettingsModal({ settings, onClose, onChange }: SettingsModalProps) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 px-4">
      <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="glass w-full max-w-lg rounded-lg p-5 text-hunt-silver">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="font-display text-2xl text-white">Settings</h2>
          <button onClick={onClose} className="rounded-md p-2 text-hunt-iron transition hover:bg-white/10 hover:text-white" aria-label="Close settings">
            <X size={18} />
          </button>
        </div>

        <div className="space-y-5">
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-hunt-gold">AI Difficulty</span>
            <select
              value={settings.difficulty}
              onChange={(event) => onChange({ difficulty: event.target.value as Difficulty })}
              className="h-11 w-full rounded-md border border-white/10 bg-black/40 px-3 text-white"
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </label>

          <div>
            <span className="mb-2 block text-sm font-semibold text-hunt-gold">Control</span>
            <div className="grid grid-cols-2 gap-2">
              <Toggle active={settings.tigerAI} label="Tiger AI" onClick={() => onChange({ tigerAI: !settings.tigerAI })} />
              <Toggle active={settings.huntersAI} label="Hunters AI" onClick={() => onChange({ huntersAI: !settings.huntersAI })} />
            </div>
          </div>

          <div>
            <span className="mb-2 block text-sm font-semibold text-hunt-gold">Theme</span>
            <div className="grid grid-cols-2 gap-2">
              {(['dark', 'light'] as ThemeMode[]).map((theme) => (
                <Toggle key={theme} active={settings.theme === theme} label={theme} onClick={() => onChange({ theme })} />
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <Button variant="primary" onClick={onClose}>
            Done
          </Button>
        </div>
      </motion.div>
    </div>
  );
}

function Toggle({ active, label, onClick }: { active: boolean; label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`h-11 rounded-md border px-3 text-sm font-semibold capitalize transition ${
        active ? 'border-hunt-gold bg-hunt-gold text-black' : 'border-white/10 bg-white/[0.04] text-hunt-silver hover:border-hunt-gold/40'
      }`}
    >
      {label}
    </button>
  );
}
