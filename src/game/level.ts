import { awards, education, profile } from '../data/resume';

export const TILE = 16;
export const ROWS = 15;
export const COLS = 184;
export const GROUND_ROW = 13;
export const WORLD_HEIGHT = ROWS * TILE;

export const Tile = { Empty: 0, Ground: 1, Brick: 2, Question: 3, Used: 4, Hard: 5, Pipe: 6 } as const;
type TileType = (typeof Tile)[keyof typeof Tile];

export type RoomId = 'lexisnexis' | 'abhs' | 'skills' | 'awards';
export type Pipe = { col: number; height: number; room: RoomId; label: string };
export type Billboard = { col: number; top: number; style: 'board' | 'road' | 'neon' | 'call'; title: string; lines: string[] };

export type Level = {
  tiles: Uint8Array;
  skillLabels: Map<number, string>;
  pipes: Pipe[];
  signs: { col: number; lines: string[] }[];
  portraitCol: number;
  billboards: Billboard[];
  bugCols: number[];
  stars: { col: number; row: number; label: string }[];
  gpu: { col: number; row: number };
  flagCol: number;
  houseCol: number;
  checkpoints: number[];
  worlds: { fromCol: number; label: string }[];
};

// Coin labels are skills from the resume, grouped by the world they appear in.
const skillCoins = ['RAG', 'LLMs', 'AI agents', 'MCP', 'Python', 'C#', 'Angular', 'TypeScript', '.NET 6', 'SQL Server', 'REST APIs', 'Azure', 'CI/CD', 'Docker', 'Redis', 'AWS'];

const plain = (value: string) => value.replace(/[–—]/g, '-').toUpperCase();

function wrap(text: string, max: number) {
  const lines: string[] = [];
  for (const word of text.split(' ')) {
    const last = lines[lines.length - 1];
    if (last !== undefined && `${last} ${word}`.length <= max) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines;
}

// Billboards sit high above the blocks; their text comes from the resume data.
function billboards(): Billboard[] {
  const [city, country = ''] = profile.location.split(',').map((part) => part.trim().toUpperCase());
  return [
    { col: 4, top: 86, style: 'road', title: city, lines: [country] },
    { col: 26, top: 60, style: 'neon', title: 'NOW BUILDING', lines: ['AGENTIC AI / RAG / MCP', 'AT LEXISNEXIS'] },
    { col: 105, top: 62, style: 'board', title: 'EDUCATION', lines: [plain(education.degree), ...wrap(plain(education.school), 24), plain(education.years), plain(education.grade)] },
    { col: 163, top: 60, style: 'call', title: 'LIKE WHAT YOU SAW?', lines: ["LET'S TALK!", 'CONTACT >'] },
  ];
}

export function buildLevel(): Level {
  const tiles = new Uint8Array(COLS * ROWS);
  const set = (col: number, row: number, tile: TileType) => { tiles[row * COLS + col] = tile; };
  const column = (col: number, height: number) => { for (let i = 0; i < height; i++) set(col, GROUND_ROW - 1 - i, Tile.Hard); };
  const platform = (from: number, to: number, row: number) => { for (let col = from; col <= to; col++) set(col, row, Tile.Brick); };

  for (let col = 0; col < COLS; col++) for (let row = GROUND_ROW; row < ROWS; row++) set(col, row, Tile.Ground);
  for (const [from, to] of [[37, 38], [123, 124]]) for (let col = from; col <= to; col++) for (let row = GROUND_ROW; row < ROWS; row++) set(col, row, Tile.Empty);

  for (const [col, height] of [[34, 1], [35, 2], [36, 3], [39, 3], [40, 2], [41, 1], [66, 1], [67, 2]]) column(col, height);
  for (let i = 0; i < 6; i++) column(156 + i, i + 1);
  column(162, 6);
  platform(58, 62, 10);
  platform(90, 95, 10);
  platform(138, 142, 10);
  for (const [col, row] of [[18, 9], [20, 9], [22, 9], [76, 9], [78, 9], [113, 9]]) set(col, row, Tile.Brick);

  const questions = [[14, 9], [19, 9], [21, 9], [46, 9], [48, 9], [59, 6], [61, 6], [75, 9], [77, 9], [79, 9], [92, 6], [94, 6], [101, 9], [103, 9], [112, 9], [114, 9]];
  const skillLabels = new Map<number, string>();
  questions.forEach(([col, row], index) => {
    set(col, row, Tile.Question);
    skillLabels.set(row * COLS + col, skillCoins[index]);
  });

  const pipes: Pipe[] = [
    { col: 28, height: 2, room: 'lexisnexis', label: 'LEXISNEXIS' },
    { col: 84, height: 3, room: 'abhs', label: 'ONEADVANCED' },
    { col: 118, height: 2, room: 'skills', label: 'SKILLS' },
    { col: 147, height: 2, room: 'awards', label: 'AWARDS' },
  ];
  for (const pipe of pipes) for (let col = pipe.col; col < pipe.col + 2; col++) for (let i = 0; i < pipe.height; i++) set(col, GROUND_ROW - 1 - i, Tile.Pipe);

  return {
    tiles,
    skillLabels,
    pipes,
    signs: [
      { col: 10, lines: ['WORLD 1', '2023-NOW'] },
      { col: 53, lines: ['WORLD 2', '2021-23'] },
      { col: 107, lines: ['WORLD 3', 'SKILLS'] },
      { col: 127, lines: ['WORLD 4', 'AWARDS'] },
    ],
    bugCols: [24, 64, 72, 98, 151],
    portraitCol: 4,
    billboards: billboards(),
    stars: [[132, 9], [135, 9], [139, 6], [141, 6]].map(([col, row], index) => ({ col, row, label: awards[index].title })),
    gpu: { col: 44, row: 9 },
    flagCol: 168,
    houseCol: 172,
    checkpoints: [2, 31, 53, 107, 127, 150],
    worlds: [
      { fromCol: 0, label: 'WORLD 1 · LEXISNEXIS · 2023–NOW' },
      { fromCol: 52, label: 'WORLD 2 · ONEADVANCED · 2021–23' },
      { fromCol: 106, label: 'WORLD 3 · SKILLS' },
      { fromCol: 126, label: 'WORLD 4 · HALL OF FAME' },
      { fromCol: 154, label: 'FINAL · CONTACT' },
    ],
  };
}
