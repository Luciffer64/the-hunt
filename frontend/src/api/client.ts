import { GameSettings, Move, Player } from '../types/game';

const jsonHeaders = { 'Content-Type': 'application/json' };

export interface MatchRecord {
  _id: string;
  winner?: Player;
  moves: Move[];
  durationMs?: number;
  startedAt: string;
  endedAt?: string;
  settings?: Partial<GameSettings>;
}

export async function startMatch(settings: GameSettings): Promise<{ matchId?: string }> {
  return safeJson('/game/start', {
    method: 'POST',
    headers: jsonHeaders,
    body: JSON.stringify({ settings })
  });
}

export async function saveMove(matchId: string | undefined, move: Move, winner?: Player, durationMs?: number) {
  if (!matchId) return;
  await safeJson('/game/move', {
    method: 'POST',
    headers: jsonHeaders,
    body: JSON.stringify({ matchId, move, winner, durationMs })
  });
}

export async function restartMatch(matchId: string | undefined, settings: GameSettings): Promise<{ matchId?: string }> {
  return safeJson('/game/restart', {
    method: 'POST',
    headers: jsonHeaders,
    body: JSON.stringify({ matchId, settings })
  });
}

export async function fetchHistory(): Promise<MatchRecord[]> {
  const result = await safeJson('/game/history');
  return result.matches ?? [];
}

async function safeJson(url: string, options?: RequestInit) {
  try {
    const response = await fetch(url, options);
    if (!response.ok) throw new Error(`Request failed: ${response.status}`);
    return await response.json();
  } catch (error) {
    console.warn(error);
    return {};
  }
}
