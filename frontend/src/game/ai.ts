import { adjacency } from './board';
import { applyLegalMove, getLegalMoves, getTiger } from './logic';
import { Difficulty, GameState, LegalMove, Player } from '../types/game';

const depthByDifficulty: Record<Difficulty, number> = {
  easy: 1,
  medium: 3,
  hard: 5
};

export function chooseAIMove(state: GameState): LegalMove | undefined {
  const moves = getLegalMoves(state);
  if (moves.length === 0) return undefined;

  if (state.settings.difficulty === 'easy') {
    const capture = moves.find((move) => move.isCapture);
    return capture ?? moves[Math.floor(Math.random() * moves.length)];
  }

  const depth = depthByDifficulty[state.settings.difficulty];
  const maximizing = state.turn === 'tiger';
  let bestScore = maximizing ? -Infinity : Infinity;
  let bestMoves: LegalMove[] = [];

  for (const move of orderMoves(moves)) {
    const next = applyLegalMove(state, move);
    const score = minimax(next, depth - 1, -Infinity, Infinity);
    if ((maximizing && score > bestScore) || (!maximizing && score < bestScore)) {
      bestScore = score;
      bestMoves = [move];
    } else if (score === bestScore) {
      bestMoves.push(move);
    }
  }

  return bestMoves[Math.floor(Math.random() * bestMoves.length)] ?? moves[0];
}

function minimax(state: GameState, depth: number, alpha: number, beta: number): number {
  if (state.status === 'victory' || depth === 0) return evaluate(state);

  const moves = orderMoves(getLegalMoves(state));
  if (moves.length === 0) return evaluate(state);

  if (state.turn === 'tiger') {
    let value = -Infinity;
    for (const move of moves) {
      value = Math.max(value, minimax(applyLegalMove(state, move), depth - 1, alpha, beta));
      alpha = Math.max(alpha, value);
      if (alpha >= beta) break;
    }
    return value;
  }

  let value = Infinity;
  for (const move of moves) {
    value = Math.min(value, minimax(applyLegalMove(state, move), depth - 1, alpha, beta));
    beta = Math.min(beta, value);
    if (alpha >= beta) break;
  }
  return value;
}

function evaluate(state: GameState): number {
  if (state.winner === 'tiger') return 10000;
  if (state.winner === 'hunters') return -10000;

  const tiger = getTiger(state.pieces);
  if (!tiger) return -10000;

  const captured = state.pieces.filter((piece) => piece.type === 'hunter' && !piece.alive).length;
  const tigerMoves = getLegalMoves({ pieces: state.pieces, turn: 'tiger' });
  const captureOptions = tigerMoves.filter((move) => move.isCapture).length;
  const liveHunters = state.pieces.filter((piece) => piece.type === 'hunter' && piece.alive);
  const hunterPressure = liveHunters.reduce((score, hunter) => {
    const distance = graphDistance(hunter.position, tiger.position);
    return score + Math.max(0, 6 - distance);
  }, 0);

  return captured * 900 + tigerMoves.length * 90 + captureOptions * 500 - hunterPressure * 80 - liveHunters.length * 15;
}

function orderMoves(moves: LegalMove[]) {
  return [...moves].sort((a, b) => b.capturedIds.length - a.capturedIds.length);
}

function graphDistance(from: string, to: string): number {
  const queue: Array<[string, number]> = [[from, 0]];
  const seen = new Set([from]);

  while (queue.length) {
    const [current, distance] = queue.shift()!;
    if (current === to) return distance;
    for (const next of adjacency[current] ?? []) {
      if (!seen.has(next)) {
        seen.add(next);
        queue.push([next, distance + 1]);
      }
    }
  }

  return 9;
}
