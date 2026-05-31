import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu } from 'lucide-react';
import { Atmosphere } from './components/Atmosphere';
import { Board } from './components/Board';
import { Button } from './components/Button';
import { ControlPanel } from './components/ControlPanel';
import { MainMenu } from './components/MainMenu';
import { SettingsModal } from './components/SettingsModal';
import { VictoryScreen } from './components/VictoryScreen';
import { restartMatch, saveMove, startMatch } from './api/client';
import { chooseAIMove } from './game/ai';
import { getLegalMoves, occupantAt } from './game/logic';
import { gameReducer, initialState, isAITurn } from './game/state';
import { GameSettings, Move } from './types/game';
import { useAudio } from './hooks/useAudio';
import { useShortcuts } from './hooks/useShortcuts';

const modeLabels: Record<GameSettings['mode'], string> = {
  'player-vs-ai': 'Play as Tiger',
  'player-as-hunters': 'Play as Hunters',
  local: 'Local Multiplayer',
  'ai-vs-ai': 'AI Demo'
};

export default function App() {
  const [state, dispatch] = useReducer(gameReducer, initialState);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [thinking, setThinking] = useState(false);
  const [replayMoves, setReplayMoves] = useState<Move[]>([]);
  const persistedMoveIds = useRef(new Set<string>());
  const sounds = useAudio(state.settings.sound);

  const legalMoves = useMemo(() => getLegalMoves(state, state.selectedPieceId), [state]);
  const aiTurn = isAITurn(state);

  useEffect(() => {
    document.documentElement.classList.toggle('light', state.settings.theme === 'light');
  }, [state.settings.theme]);

  const handleStart = async (settings: GameSettings) => {
    const result = await startMatch(settings);
    dispatch({ type: 'START', settings, matchId: result.matchId });
  };

  const handleRestart = useCallback(async () => {
    const result = await restartMatch(state.matchId, state.settings);
    dispatch({ type: 'RESTART', matchId: result.matchId });
  }, [state.matchId, state.settings]);

  const handleUndo = useCallback(() => dispatch({ type: 'UNDO' }), []);

  const toggleSound = useCallback(() => dispatch({ type: 'SET_SETTINGS', settings: { sound: !state.settings.sound } }), [state.settings.sound]);

  useShortcuts({
    undo: handleUndo,
    restart: handleRestart,
    toggleSound,
    escape: () => {
      setSettingsOpen(false);
      dispatch({ type: 'SELECT', pieceId: undefined });
    }
  });

  useEffect(() => {
    if (!aiTurn) return;
    setThinking(true);
    const timeout = window.setTimeout(() => {
      const move = chooseAIMove(state);
      if (move) {
        dispatch({ type: 'MOVE', move });
        move.capturedIds.length ? sounds.capture() : sounds.move();
      }
      setThinking(false);
    }, state.settings.mode === 'ai-vs-ai' ? 720 : 520);

    return () => window.clearTimeout(timeout);
  }, [aiTurn, state, sounds]);

  useEffect(() => {
    const latest = state.moves[state.moves.length - 1];
    if (!latest || state.status === 'replay' || persistedMoveIds.current.has(latest.id)) return;
    persistedMoveIds.current.add(latest.id);
    const duration = state.startedAt ? Date.now() - new Date(state.startedAt).getTime() : undefined;
    saveMove(state.matchId, latest, state.winner, duration);
  }, [state.matchId, state.moves, state.startedAt, state.status, state.winner]);

  useEffect(() => {
    if (state.status === 'victory') {
      state.winner === 'tiger' ? sounds.victory() : sounds.defeat();
    }
  }, [state.status, state.winner, sounds]);

  const onPiece = (pieceId: string) => {
    if (aiTurn || state.status !== 'playing') return;
    const piece = state.pieces.find((item) => item.id === pieceId);
    if (!piece || (state.turn === 'tiger' && piece.type !== 'tiger') || (state.turn === 'hunters' && piece.type !== 'hunter')) return;
    dispatch({ type: 'SELECT', pieceId });
  };

  const onVertex = (vertexId: string) => {
    if (aiTurn || state.status !== 'playing') return;
    const piece = occupantAt(state.pieces, vertexId);
    if (piece) {
      const capture = legalMoves.find((item) => item.isCapture && item.capturedIds.includes(piece.id));
      if (capture) {
        dispatch({ type: 'MOVE', move: capture });
        sounds.capture();
        return;
      }
      onPiece(piece.id);
      return;
    }
    const move = legalMoves.find((item) => item.to === vertexId);
    if (!move) return;
    dispatch({ type: 'MOVE', move });
    move.capturedIds.length ? sounds.capture() : sounds.move();
  };

  const startReplay = () => {
    if (state.moves.length === 0) return;
    const moves = [...state.moves];
    setReplayMoves(moves);
    let index = 0;
    const interval = window.setInterval(() => {
      index += 1;
      dispatch({ type: 'SET_REPLAY', moves, index });
      if (index >= moves.length) {
        window.clearInterval(interval);
        setTimeout(() => {
          setReplayMoves([]);
          dispatch({ type: 'RESTORE_MOVES', moves });
        }, 500);
      }
    }, 620);
  };

  if (state.status === 'menu') {
    return (
      <div className="tactical-bg min-h-screen">
        <Atmosphere />
        <MainMenu settings={state.settings} onStart={handleStart} />
      </div>
    );
  }

  return (
    <div className="tactical-bg min-h-screen text-hunt-silver">
      <Atmosphere />
      <motion.header initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
        <button onClick={() => dispatch({ type: 'OPEN_MENU' })} className="group flex items-center gap-3 text-left">
          <span className="grid h-11 w-11 place-items-center rounded-md border border-hunt-gold/35 bg-black/35 text-hunt-gold shadow-glow transition group-hover:border-hunt-gold/70">
            <Menu size={18} />
          </span>
          <span>
            <span className="block font-display text-2xl font-semibold text-white">The Hunt</span>
            <span className="text-xs font-bold uppercase tracking-[0.24em] text-hunt-gold/80">{modeLabels[state.settings.mode]}</span>
          </span>
        </button>
        <Button onClick={() => setSettingsOpen(true)}>Settings</Button>
      </motion.header>

      <main className="relative z-10 mx-auto grid max-w-7xl gap-5 px-4 pb-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <motion.div
          initial={{ opacity: 0, scale: 0.985, y: 14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="glass premium-panel rounded-lg p-3 sm:p-6"
        >
          <Board state={state} legalMoves={legalMoves} onPiece={onPiece} onVertex={onVertex} thinking={thinking} />
        </motion.div>
        <ControlPanel
          state={state}
          history={state.status === 'replay' ? replayMoves : state.moves}
          onUndo={handleUndo}
          onRestart={handleRestart}
          onReplay={startReplay}
          onSettings={() => setSettingsOpen(true)}
          onToggleSound={toggleSound}
        />
      </main>

      <AnimatePresence>
        {settingsOpen && <SettingsModal settings={state.settings} onClose={() => setSettingsOpen(false)} onChange={(settings) => dispatch({ type: 'SET_SETTINGS', settings })} />}
      </AnimatePresence>
      <VictoryScreen state={state} onRestart={handleRestart} onMenu={() => dispatch({ type: 'OPEN_MENU' })} />
    </div>
  );
}
