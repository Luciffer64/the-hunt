export type Player = 'tiger' | 'hunters';
export type PieceType = 'tiger' | 'hunter';
export type Difficulty = 'easy' | 'medium' | 'hard';
export type GameMode = 'player-vs-ai' | 'player-as-hunters' | 'local' | 'ai-vs-ai';
export type ThemeMode = 'dark' | 'light';

export interface Vertex {
  id: string;
  x: number;
  y: number;
}

export interface Piece {
  id: string;
  type: PieceType;
  position: string;
  alive: boolean;
}

export interface Move {
  id: string;
  pieceId: string;
  player: Player;
  from: string;
  to: string;
  capturedIds: string[];
  path: string[];
  timestamp: string;
}

export interface LegalMove {
  pieceId: string;
  from: string;
  to: string;
  capturedIds: string[];
  path: string[];
  isCapture: boolean;
}

export interface GameSettings {
  mode: GameMode;
  tigerAI: boolean;
  huntersAI: boolean;
  difficulty: Difficulty;
  sound: boolean;
  theme: ThemeMode;
}

export interface GameState {
  matchId?: string;
  status: 'menu' | 'playing' | 'victory' | 'replay';
  turn: Player;
  pieces: Piece[];
  moves: Move[];
  selectedPieceId?: string;
  winner?: Player;
  victoryReason?: string;
  startedAt?: string;
  endedAt?: string;
  settings: GameSettings;
}
