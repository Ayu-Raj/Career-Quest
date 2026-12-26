type Pen = CanvasRenderingContext2D;
type Sprite = HTMLCanvasElement;

export type Art = {
  player: { idle: Sprite; run: Sprite[]; jump: Sprite };
  bug: Sprite[];
  bugFlat: Sprite;
  star: Sprite;
  gpu: Sprite;
  coin: Sprite[];
  groundTop: Sprite;
  groundFill: Sprite;
  brick: Sprite;
  question: Sprite[];
  used: Sprite;
  hard: Sprite;
  background: { sky: Sprite; sun: Sprite; clouds: Sprite; skyline: Sprite; hills: Sprite };
};

const palette: Record<string, string> = {
  k: '#1a1224', h: '#2b1d2f', s: '#d08b5f', S: '#a5633f', e: '#1a1224',
  t: '#ff6b4a', T: '#c2412f', j: '#3f5fb8', w: '#f6efe2',
  p: '#8b46d6', P: '#c08cff',
  y: '#ffd54a', Y: '#e49a1c', G: '#1f6f4e', c: '#5ff0e0', C: '#1aa9a0',
};

const head = [
  '...kkkkk....',
  '..khhhhhkk..',
  '.khhhhhhhhk.',
  '.khhhsssssk.',
  '.khsssssesk.',
  '.khsssssssk.',
  '..kssSSssk..',
  '...kssssk...',
  '..kttttttk..',
  '.kttttttttk.',
  '.kTttttttTk.',
  '.ksttttttsk.',
  '..kjjjjjjk..',
];

const legs = {
  idle: ['..kjjkkjjk..', '..kjjkkjjk..', '.kwwwkkwwwk.'],
  stride: ['.kjjk..kjjk.', 'kjjk....kjjk', 'kwwk....kwwk'],
  pass: ['...kjjjjk...', '...kjjjk....', '..kwwwwk....'],
  jump: ['.kjjk.kjjk..', 'kwwk...kjjk.', '.......kwwk.'],
};

const bugTop = [
  '..k.......k...',
  '...k.....k....',
  '...kkkkkkk....',
  '..kPPpppppk...',
  '.kPppppppppk..',
  'kwekppppppppk.',
  'kwwkppkppkppk.',
  '.kkpppppppppk.',
  '..kkkkkkkkkk..',
];

const star = [
  '.....k.....',
  '....kyk....',
  '....kyk....',
  'kkkkyyykkkk',
  'kyyyyyyyyyk',
  '.kyyeyeyyk.',
  '..kyyyyyk..',
  '..kyykyyk..',
  '.kyyk.kyyk.',
  '.kyk...kyk.',
  'kkk.....kkk',
];

const gpu = [
  '..Y.Y.Y.Y...',
  '.kkkkkkkkkk.',
  'YkGGGGGGGGkY',
  '.kGkkkkkkGk.',
  'YkGkcccckGkY',
  '.kGkcCCckGk.',
  'YkGkcCCckGkY',
  '.kGkcccckGk.',
  'YkGkkkkkkGkY',
  '.kGGGGGGGGk.',
  '.kkkkkkkkkk.',
  '..Y.Y.Y.Y...',
];

const questionMark = ['.oooo.', 'oo..oo', '....oo', '...oo.', '..oo..', '..oo..', '......', '..oo..'];

function canvas(width: number, height: number, draw: (pen: Pen) => void) {
  const element = document.createElement('canvas');
  element.width = width;
  element.height = height;
  draw(element.getContext('2d')!);
  return element;
}

function rect(pen: Pen, x: number, y: number, width: number, height: number, color: string) {
  pen.fillStyle = color;
  pen.fillRect(x, y, width, height);
}

function pixels(rows: string[]) {
  const width = Math.max(...rows.map((row) => row.length));
  return canvas(width, rows.length, (pen) => rows.forEach((row, y) => [...row].forEach((key, x) => {
    if (palette[key]) rect(pen, x, y, 1, 1, palette[key]);
  })));
}

function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let value = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function bevelled(face: string, light: string, dark: string, edge: string) {
  return canvas(16, 16, (pen) => {
    rect(pen, 0, 0, 16, 16, edge);
    rect(pen, 1, 1, 14, 14, face);
    rect(pen, 1, 1, 14, 1, light);
    rect(pen, 1, 1, 1, 14, light);
    rect(pen, 2, 14, 13, 1, dark);
    rect(pen, 14, 2, 1, 13, dark);
    for (const [x, y] of [[2, 2], [13, 2], [2, 13], [13, 13]]) rect(pen, x, y, 1, 1, edge);
  });
}

function earth(pen: Pen) {
  rect(pen, 0, 0, 16, 16, '#b4612f');
  for (const [x, y] of [[3, 8], [10, 6], [6, 12], [13, 11], [1, 14], [8, 2], [12, 15], [4, 3]]) rect(pen, x, y, 2, 1, '#8f4522');
  for (const [x, y] of [[4, 7], [11, 5], [7, 11], [1, 2], [14, 13]]) rect(pen, x, y, 1, 1, '#d4834a');
}

function background() {
  const sky = canvas(64, 240, (pen) => {
    const bands: [number, string][] = [[0, '#1d1438'], [38, '#2c1a4d'], [70, '#46215e'], [100, '#6b2c6c'], [126, '#9b3b72'], [150, '#cf5970'], [172, '#f08368'], [192, '#ffb377']];
    bands.forEach(([y, color], index) => {
      rect(pen, 0, y, 64, 240 - y, color);
      if (index === 0) return;
      for (let x = 0; x < 64; x += 2) rect(pen, x + (x % 4 === 0 ? 0 : 1), y - 1, 1, 1, color);
      for (let x = 0; x < 64; x += 4) rect(pen, x, y - 2, 1, 1, color);
    });
    const next = random(3);
    for (let i = 0; i < 18; i++) rect(pen, Math.floor(next() * 64), Math.floor(next() * 80), 1, 1, next() > 0.5 ? '#ffe9c4' : '#b9a2ff');
  });

  const sun = canvas(36, 36, (pen) => {
    for (let y = -16; y <= 16; y++) {
      if (y > 3 && y % 4 === 0) continue;
      const half = Math.floor(Math.sqrt(256 - y * y));
      rect(pen, 18 - half, 18 + y, half * 2, 1, y < -6 ? '#fff0b8' : '#ffd27a');
    }
  });

  const clouds = canvas(512, 240, (pen) => {
    const next = random(11);
    for (let i = 0; i < 6; i++) {
      const x = Math.floor(i * 85 + next() * 30);
      const y = 20 + Math.floor(next() * 70);
      const width = 28 + Math.floor(next() * 26);
      rect(pen, x + 6, y, width - 12, 4, '#ffd9c8');
      rect(pen, x, y + 4, width, 6, '#ffc9b5');
      rect(pen, x + 3, y + 10, width - 6, 3, '#e8939a');
    }
  });

  const skyline = canvas(512, 240, (pen) => {
    const next = random(7);
    let x = 0;
    while (x < 512) {
      const width = 16 + Math.floor(next() * 26);
      const height = 40 + Math.floor(next() * 72);
      const top = 205 - height;
      rect(pen, x, top, width, height + 35, '#2a1a45');
      rect(pen, x, top, width, 2, '#3f2763');
      if (next() > 0.6) rect(pen, x + Math.floor(width / 2), top - 8, 1, 8, '#3f2763');
      for (let wy = top + 6; wy < 200; wy += 8) for (let wx = x + 3; wx < x + width - 3; wx += 6) {
        if (next() < 0.32) rect(pen, wx, wy, 2, 3, next() < 0.6 ? '#ffcf70' : '#ff9b6a');
      }
      x += width + Math.floor(next() * 6);
    }
  });

  const hills = canvas(512, 240, (pen) => {
    for (let x = 0; x < 512; x++) {
      const wave = 24 + 12 * Math.sin((x / 512) * Math.PI * 6) + 7 * Math.sin((x / 512) * Math.PI * 14 + 1);
      const height = Math.round(wave / 2) * 2;
      rect(pen, x, 214 - height, 1, height + 26, '#3d2357');
      rect(pen, x, 214 - height, 1, 2, '#5e3577');
    }
  });

  return { sky, sun, clouds, skyline, hills };
}

export function createArt(): Art {
  const brick = canvas(16, 16, (pen) => {
    rect(pen, 0, 0, 16, 16, '#d06e3b');
    for (const [x, y, w, h] of [[0, 7, 16, 1], [0, 15, 16, 1], [7, 0, 1, 7], [15, 0, 1, 7], [3, 8, 1, 7], [11, 8, 1, 7]]) rect(pen, x, y, w, h, '#5e2716');
    for (const [x, y, w] of [[0, 0, 7], [8, 0, 7], [0, 8, 3], [4, 8, 7], [12, 8, 4]]) rect(pen, x, y, w, 1, '#f19a63');
  });

  const question = ['#f7b52c', '#ffd25e', '#e3951a'].map((face) => canvas(16, 16, (pen) => {
    pen.drawImage(bevelled(face, '#ffe9a6', '#b86a10', '#5b2c0c'), 0, 0);
    questionMark.forEach((row, y) => [...row].forEach((key, x) => { if (key === 'o') rect(pen, 5 + x, 4 + y, 1, 1, '#6b330d'); }));
  }));

  const coin = [8, 6, 2, 6].map((width) => canvas(8, 10, (pen) => {
    const x = (8 - width) / 2;
    rect(pen, x, 1, width, 8, '#ffcf3a');
    rect(pen, x, 1, 1, 8, '#a86a12');
    rect(pen, x + width - 1, 1, 1, 8, '#a86a12');
    if (width > 2) {
      rect(pen, x + 1, 0, width - 2, 1, '#a86a12');
      rect(pen, x + 1, 9, width - 2, 1, '#a86a12');
      rect(pen, x + 1, 2, 1, 5, '#fff1a8');
    }
  }));

  return {
    player: {
      idle: pixels([...head, ...legs.idle]),
      run: [pixels([...head, ...legs.stride]), pixels([...head, ...legs.pass])],
      jump: pixels([...head, ...legs.jump]),
    },
    bug: [
      pixels([...bugTop, '..k.k..k..k...', '.k.k..k..k....']),
      pixels([...bugTop, '...k.k..k.k...', '..k...k...k...']),
    ],
    bugFlat: pixels(['..kkkkkkkkkk..', '.kPpppppppppk.', 'kwekpppppppppk', 'kkkkkkkkkkkkkk', '.k.k.k..k.k.k.']),
    star: pixels(star),
    gpu: pixels(gpu),
    coin,
    groundTop: canvas(16, 16, (pen) => {
      earth(pen);
      rect(pen, 0, 0, 16, 5, '#3fae5a');
      rect(pen, 0, 0, 16, 1, '#86e57c');
      rect(pen, 0, 4, 16, 1, '#2a7d45');
      for (const x of [2, 6, 11, 14]) rect(pen, x, 5, 1, 1, '#2a7d45');
    }),
    groundFill: canvas(16, 16, earth),
    brick,
    question,
    used: bevelled('#9b6a45', '#c49270', '#6e4529', '#3e1f0f'),
    hard: bevelled('#8e5d4a', '#c08a6c', '#5d3a2e', '#3d2230'),
    background: background(),
  };
}
