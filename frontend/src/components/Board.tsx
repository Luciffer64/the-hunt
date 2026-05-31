import { AnimatePresence, motion } from 'framer-motion';
import { edges, vertexById, vertices } from '../game/board';
import { occupantAt } from '../game/logic';
import { GameState, LegalMove } from '../types/game';

interface BoardProps {
  state: GameState;
  legalMoves: LegalMove[];
  onVertex: (vertexId: string) => void;
  onPiece: (pieceId: string) => void;
  thinking: boolean;
}

export function Board({ state, legalMoves, onVertex, onPiece, thinking }: BoardProps) {
  const legalTargets = new Map(legalMoves.map((move) => [move.to, move]));

  return (
    <section className="relative mx-auto aspect-square w-full max-w-[680px]">
      <div className="absolute inset-0 rounded-full bg-hunt-gold/5 blur-3xl" />
      <svg viewBox="0 0 100 100" className="board-shadow relative h-full w-full overflow-visible">
        <defs>
          <linearGradient id="line" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="#d6a84f" stopOpacity="0.75" />
            <stop offset="100%" stopColor="#d9dde6" stopOpacity="0.24" />
          </linearGradient>
          <filter id="softGlow">
            <feGaussianBlur stdDeviation="1.1" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {edges.map(([from, to]) => {
          const a = vertexById[from];
          const b = vertexById[to];
          return <line key={`${from}-${to}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="url(#line)" strokeWidth="0.42" />;
        })}

        {legalMoves.map((move) =>
          move.path.slice(0, -1).map((from, index) => {
            const to = move.path[index + 1];
            const a = vertexById[from];
            const b = vertexById[to];
            return (
              <motion.line
                key={`${move.pieceId}-${from}-${to}-${index}`}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke={move.isCapture ? '#9d1f23' : '#d6a84f'}
                strokeWidth="0.85"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 0.68 }}
              />
            );
          })
        )}

        {vertices.map((vertex) => {
          const piece = occupantAt(state.pieces, vertex.id);
          const legal = legalTargets.get(vertex.id);
          const selectable = Boolean(piece && piece.alive && ((state.turn === 'tiger' && piece.type === 'tiger') || (state.turn === 'hunters' && piece.type === 'hunter')));
          const selected = piece?.id === state.selectedPieceId;

          return (
            <g key={vertex.id}>
              <motion.circle
                cx={vertex.x}
                cy={vertex.y}
                r={legal ? 3.4 : selectable ? 2.7 : 2.15}
                fill={legal ? (legal.isCapture ? '#9d1f23' : '#d6a84f') : '#101014'}
                stroke={selected ? '#ffffff' : legal ? '#f8d98a' : '#d9dde6'}
                strokeWidth={selected ? 0.65 : 0.35}
                filter={legal || selectable ? 'url(#softGlow)' : undefined}
                className="cursor-pointer"
                animate={{ opacity: legal ? [0.65, 1, 0.65] : 1, scale: legal ? [1, 1.12, 1] : 1 }}
                transition={{ duration: 1.4, repeat: legal ? Infinity : 0 }}
                onClick={() => onVertex(vertex.id)}
              />
              <text x={vertex.x} y={vertex.y + 0.85} textAnchor="middle" className="pointer-events-none fill-white/45 text-[2.2px] font-bold">
                {vertex.id}
              </text>
            </g>
          );
        })}

        <AnimatePresence>
          {state.pieces
            .filter((piece) => piece.alive)
            .map((piece) => {
              const vertex = vertexById[piece.position];
              const selected = piece.id === state.selectedPieceId;
              return (
                <motion.g
                  key={piece.id}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ x: vertex.x, y: vertex.y, scale: selected ? 1.1 : 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 180, damping: 20 }}
                  className="cursor-pointer"
                  onClick={() => onPiece(piece.id)}
                >
                  <circle
                    r={piece.type === 'tiger' ? 4.5 : 3.5}
                    fill={piece.type === 'tiger' ? '#d6a84f' : '#d9dde6'}
                    stroke={piece.type === 'tiger' ? '#4e0b12' : '#050507'}
                    strokeWidth="0.85"
                    filter="url(#softGlow)"
                  />
                  <text y="1.2" textAnchor="middle" className="pointer-events-none fill-black text-[3.2px] font-black">
                    {piece.type === 'tiger' ? 'T' : 'H'}
                  </text>
                </motion.g>
              );
            })}
        </AnimatePresence>
      </svg>

      {thinking && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute left-1/2 top-4 -translate-x-1/2 rounded-full border border-hunt-gold/30 bg-black/70 px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-hunt-gold">
          AI thinking
        </motion.div>
      )}
    </section>
  );
}
