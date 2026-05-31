import { adjacency, jumpLanding } from './board';
import { GameState, LegalMove, Move, Piece, Player } from '../types/game';

export const CAPTURES_TO_WIN = 3;

export function initialPieces(): Piece[] {
  return [
    { id: 'tiger', type: 'tiger', position: 'A', alive: true },
    { id: 'hunter-1', type: 'hunter', position: 'G', alive: true },
    { id: 'hunter-2', type: 'hunter', position: 'H', alive: true },
    { id: 'hunter-3', type: 'hunter', position: 'I', alive: true },
    { id: 'hunter-4', type: 'hunter', position: 'J', alive: true }
  ];
}

export function occupantAt(pieces: Piece[], vertexId: string): Piece | undefined {
  return pieces.find((piece) => piece.alive && piece.position === vertexId);
}

export function getTiger(pieces: Piece[]) {
  return pieces.find((piece) => piece.type === 'tiger' && piece.alive);
}

export function getLegalMoves(state: Pick<GameState, 'pieces' | 'turn'>, pieceId?: string): LegalMove[] {
  const activePieces = state.pieces.filter((piece) => piece.alive && (state.turn === 'tiger' ? piece.type === 'tiger' : piece.type === 'hunter'));
  const scopedPieces = pieceId ? activePieces.filter((piece) => piece.id === pieceId) : activePieces;

  return scopedPieces.flatMap((piece) => (piece.type === 'tiger' ? tigerMoves(state.pieces, piece) : hunterMoves(state.pieces, piece)));
}

function hunterMoves(pieces: Piece[], piece: Piece): LegalMove[] {
  return (adjacency[piece.position] ?? [])
    .filter((target) => !occupantAt(pieces, target))
    .map((target) => ({
      pieceId: piece.id,
      from: piece.position,
      to: target,
      capturedIds: [],
      path: [piece.position, target],
      isCapture: false
    }));
}

function tigerMoves(pieces: Piece[], tiger: Piece): LegalMove[] {
  const steps = (adjacency[tiger.position] ?? [])
    .filter((target) => !occupantAt(pieces, target))
    .map((target) => ({
      pieceId: tiger.id,
      from: tiger.position,
      to: target,
      capturedIds: [],
      path: [tiger.position, target],
      isCapture: false
    }));

  const captures = captureChains(pieces, tiger.position, [], [tiger.position]).map((chain) => ({
    pieceId: tiger.id,
    from: tiger.position,
    to: chain.path[chain.path.length - 1],
    capturedIds: chain.capturedIds,
    path: chain.path,
    isCapture: true
  }));

  return [...captures, ...steps];
}

function captureChains(pieces: Piece[], position: string, capturedIds: string[], path: string[]): Array<{ capturedIds: string[]; path: string[] }> {
  const chains: Array<{ capturedIds: string[]; path: string[] }> = [];

  for (const neighbor of adjacency[position] ?? []) {
    const occupant = occupantAt(pieces, neighbor);
    const landing = jumpLanding(position, neighbor);
    if (!occupant || occupant.type !== 'hunter' || capturedIds.includes(occupant.id) || !landing || occupantAt(pieces, landing)) {
      continue;
    }

    const nextPieces = pieces.map((piece) => {
      if (piece.id === occupant.id) return { ...piece, alive: false };
      if (piece.type === 'tiger') return { ...piece, position: landing };
      return piece;
    });
    const nextCaptured = [...capturedIds, occupant.id];
    const nextPath = [...path, landing];
    chains.push({ capturedIds: nextCaptured, path: nextPath });
    chains.push(...captureChains(nextPieces, landing, nextCaptured, nextPath));
  }

  return chains;
}

export function applyLegalMove(state: GameState, legalMove: LegalMove): GameState {
  const move: Move = {
    id: crypto.randomUUID(),
    pieceId: legalMove.pieceId,
    player: state.turn,
    from: legalMove.from,
    to: legalMove.to,
    capturedIds: legalMove.capturedIds,
    path: legalMove.path,
    timestamp: new Date().toISOString()
  };

  const pieces = state.pieces.map((piece) => {
    if (piece.id === legalMove.pieceId) return { ...piece, position: legalMove.to };
    if (legalMove.capturedIds.includes(piece.id)) return { ...piece, alive: false };
    return piece;
  });

  const nextTurn: Player = state.turn === 'tiger' ? 'hunters' : 'tiger';
  const nextState = evaluateVictory({
    ...state,
    pieces,
    turn: nextTurn,
    selectedPieceId: undefined,
    moves: [...state.moves, move]
  });

  return nextState;
}

export function evaluateVictory(state: GameState): GameState {
  const capturedHunters = state.pieces.filter((piece) => piece.type === 'hunter' && !piece.alive).length;
  if (capturedHunters >= CAPTURES_TO_WIN) {
    return {
      ...state,
      status: 'victory',
      winner: 'tiger',
      endedAt: new Date().toISOString(),
      victoryReason: 'The Tiger broke the hunting party.'
    };
  }

  const tigerMobility = getLegalMoves({ pieces: state.pieces, turn: 'tiger' });
  if (tigerMobility.length === 0) {
    return {
      ...state,
      status: 'victory',
      winner: 'hunters',
      endedAt: new Date().toISOString(),
      victoryReason: 'The Hunters sealed every escape route.'
    };
  }

  return state;
}

export function rebuildFromMoves(base: Piece[], moves: Move[], settings: GameState['settings']): GameState {
  return moves.reduce<GameState>(
    (state, move) =>
      evaluateVictory({
        ...state,
        pieces: state.pieces.map((piece) => {
          if (piece.id === move.pieceId) return { ...piece, position: move.to };
          if (move.capturedIds.includes(piece.id)) return { ...piece, alive: false };
          return piece;
        }),
        turn: move.player === 'tiger' ? 'hunters' : 'tiger',
        moves: [...state.moves, move]
      }),
    {
      status: 'playing',
      turn: 'tiger',
      pieces: base,
      moves: [],
      settings,
      startedAt: new Date().toISOString()
    }
  );
}
