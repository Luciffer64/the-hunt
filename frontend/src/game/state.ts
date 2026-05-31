import { GameMode, GameSettings, GameState, LegalMove, Move, Player } from '../types/game';
import { applyLegalMove, initialPieces, rebuildFromMoves } from './logic';

export const defaultSettings: GameSettings = {
  mode: 'player-vs-ai',
  tigerAI: false,
  huntersAI: true,
  difficulty: 'medium',
  sound: true,
  theme: 'dark'
};

export type GameAction =
  | { type: 'START'; settings: GameSettings; matchId?: string }
  | { type: 'SELECT'; pieceId?: string }
  | { type: 'MOVE'; move: LegalMove }
  | { type: 'UNDO' }
  | { type: 'RESTART'; matchId?: string }
  | { type: 'OPEN_MENU' }
  | { type: 'SET_SETTINGS'; settings: Partial<GameSettings> }
  | { type: 'SET_REPLAY'; moves: Move[]; index: number }
  | { type: 'RESTORE_MOVES'; moves: Move[] };

export const initialState: GameState = {
  status: 'menu',
  turn: 'tiger',
  pieces: initialPieces(),
  moves: [],
  settings: defaultSettings
};

export function modeToSettings(mode: GameMode, previous = defaultSettings): GameSettings {
  return {
    ...previous,
    mode,
    tigerAI: mode === 'ai-vs-ai' || mode === 'player-as-hunters',
    huntersAI: mode === 'ai-vs-ai' || mode === 'player-vs-ai'
  };
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'START':
      return {
        ...state,
        matchId: action.matchId,
        status: 'playing',
        turn: 'tiger',
        pieces: initialPieces(),
        moves: [],
        winner: undefined,
        victoryReason: undefined,
        selectedPieceId: undefined,
        startedAt: new Date().toISOString(),
        endedAt: undefined,
        settings: action.settings
      };
    case 'SELECT':
      return { ...state, selectedPieceId: action.pieceId };
    case 'MOVE':
      return applyLegalMove(state, action.move);
    case 'UNDO': {
      if (state.moves.length === 0) return state;
      const replayed = rebuildFromMoves(initialPieces(), state.moves.slice(0, -1), state.settings);
      return {
        ...replayed,
        matchId: state.matchId,
        status: 'playing',
        winner: undefined,
        victoryReason: undefined,
        selectedPieceId: undefined,
        startedAt: state.startedAt
      };
    }
    case 'RESTART':
      return {
        ...state,
        matchId: action.matchId,
        status: 'playing',
        turn: 'tiger',
        pieces: initialPieces(),
        moves: [],
        winner: undefined,
        victoryReason: undefined,
        selectedPieceId: undefined,
        startedAt: new Date().toISOString(),
        endedAt: undefined
      };
    case 'OPEN_MENU':
      return { ...initialState, settings: state.settings };
    case 'SET_SETTINGS':
      return { ...state, settings: { ...state.settings, ...action.settings } };
    case 'SET_REPLAY': {
      const replayed = rebuildFromMoves(initialPieces(), action.moves.slice(0, action.index), state.settings);
      return { ...replayed, status: 'replay', matchId: state.matchId };
    }
    case 'RESTORE_MOVES': {
      const restored = rebuildFromMoves(initialPieces(), action.moves, state.settings);
      return { ...restored, matchId: state.matchId, startedAt: state.startedAt };
    }
    default:
      return state;
  }
}

export function isAITurn(state: GameState): boolean {
  if (state.status !== 'playing') return false;
  return (state.turn === 'tiger' && state.settings.tigerAI) || (state.turn === 'hunters' && state.settings.huntersAI);
}

export function nextPlayer(player: Player): Player {
  return player === 'tiger' ? 'hunters' : 'tiger';
}
