import { Vertex } from '../types/game';

export const vertices: Vertex[] = [
  { id: 'A', x: 50, y: 8 },
  { id: 'B', x: 35, y: 30 },
  { id: 'C', x: 65, y: 30 },
  { id: 'D', x: 20, y: 52 },
  { id: 'E', x: 50, y: 52 },
  { id: 'F', x: 80, y: 52 },
  { id: 'G', x: 5, y: 76 },
  { id: 'H', x: 35, y: 76 },
  { id: 'I', x: 65, y: 76 },
  { id: 'J', x: 95, y: 76 }
];

export const edges: [string, string][] = [
  ['A', 'B'],
  ['A', 'C'],
  ['B', 'C'],
  ['B', 'D'],
  ['B', 'E'],
  ['C', 'E'],
  ['C', 'F'],
  ['D', 'E'],
  ['E', 'F'],
  ['D', 'G'],
  ['D', 'H'],
  ['E', 'H'],
  ['E', 'I'],
  ['F', 'I'],
  ['F', 'J'],
  ['G', 'H'],
  ['H', 'I'],
  ['I', 'J'],
  ['B', 'H'],
  ['C', 'I']
];

export const adjacency = edges.reduce<Record<string, string[]>>((map, [a, b]) => {
  map[a] = [...(map[a] ?? []), b];
  map[b] = [...(map[b] ?? []), a];
  return map;
}, {});

export const vertexById = Object.fromEntries(vertices.map((vertex) => [vertex.id, vertex]));

const jumpPairs: Array<[string, string, string]> = [
  ['A', 'B', 'D'],
  ['A', 'C', 'F'],
  ['B', 'E', 'F'],
  ['C', 'E', 'D'],
  ['D', 'E', 'F'],
  ['G', 'H', 'I'],
  ['H', 'I', 'J'],
  ['B', 'D', 'G'],
  ['C', 'F', 'J'],
  ['B', 'H', 'I'],
  ['C', 'I', 'H'],
  ['A', 'B', 'H'],
  ['A', 'C', 'I']
];

const jumpMap = jumpPairs.reduce<Record<string, string>>((map, [a, b, c]) => {
  map[`${a}:${b}`] = c;
  map[`${c}:${b}`] = a;
  return map;
}, {});

export function jumpLanding(from: string, over: string): string | undefined {
  return jumpMap[`${from}:${over}`];
}
