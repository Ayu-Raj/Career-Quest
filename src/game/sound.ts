// Retro sound effects synthesised with Web Audio, so there are no audio files to load.
export type Sfx = 'jump' | 'coin' | 'bump' | 'stomp' | 'hurt' | 'award' | 'power' | 'pipe' | 'fall' | 'flag';

const STORAGE_KEY = 'career-quest-sound';

type Note = { type?: OscillatorType; from: number; to?: number; at?: number; length: number; volume?: number };

let audio: AudioContext | null = null;
let enabled = readSetting();

function readSetting() {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'on';
  } catch {
    return false;
  }
}

function context() {
  if (!audio) {
    const Audio = window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Audio) return null;
    audio = new Audio();
  }
  if (audio.state === 'suspended') void audio.resume();
  return audio;
}

function tone(ctx: AudioContext, { type = 'square', from, to, at = 0, length, volume = 0.07 }: Note) {
  const start = ctx.currentTime + at;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(from, start);
  if (to) oscillator.frequency.exponentialRampToValueAtTime(to, start + length);
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  oscillator.connect(gain).connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(start + length + 0.02);
}

function noise(ctx: AudioContext, length: number, volume: number) {
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * length), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const source = ctx.createBufferSource();
  const gain = ctx.createGain();
  source.buffer = buffer;
  gain.gain.value = volume;
  source.connect(gain).connect(ctx.destination);
  source.start();
}

const melody = (ctx: AudioContext, notes: number[], step: number, volume = 0.06) =>
  notes.forEach((from, index) => tone(ctx, { from, at: index * step, length: step * 1.6, volume }));

const recipes: Record<Sfx, (ctx: AudioContext) => void> = {
  jump: (ctx) => tone(ctx, { from: 260, to: 560, length: 0.13, volume: 0.05 }),
  coin: (ctx) => {
    tone(ctx, { from: 988, length: 0.07, volume: 0.05 });
    tone(ctx, { from: 1319, at: 0.07, length: 0.28, volume: 0.05 });
  },
  bump: (ctx) => tone(ctx, { type: 'triangle', from: 150, to: 70, length: 0.1, volume: 0.15 }),
  stomp: (ctx) => {
    tone(ctx, { from: 420, to: 110, length: 0.14, volume: 0.06 });
    noise(ctx, 0.08, 0.08);
  },
  hurt: (ctx) => tone(ctx, { type: 'sawtooth', from: 320, to: 110, length: 0.3, volume: 0.05 }),
  award: (ctx) => melody(ctx, [523, 659, 784, 1047, 1319], 0.07),
  power: (ctx) => melody(ctx, [262, 330, 392, 523, 659, 784, 1047, 1319], 0.045, 0.05),
  pipe: (ctx) => melody(ctx, [330, 247, 196], 0.08, 0.05),
  fall: (ctx) => tone(ctx, { type: 'triangle', from: 520, to: 70, length: 0.6, volume: 0.12 }),
  flag: (ctx) => melody(ctx, [392, 523, 659, 784, 659, 784, 1047], 0.11, 0.05),
};

export const sound = {
  get enabled() {
    return enabled;
  },
  setEnabled(value: boolean) {
    enabled = value;
    try {
      localStorage.setItem(STORAGE_KEY, value ? 'on' : 'off');
    } catch {
      // Private browsing can block storage; the setting then lasts for this visit only.
    }
    if (value) this.play('coin');
  },
  play(name: Sfx) {
    if (!enabled) return;
    const ctx = context();
    if (ctx) recipes[name](ctx);
  },
};
