import type { RoomId } from './level';
import { textWidth } from './font';
import { roomNames, roomStops, roomThemes, skillChips, skillCloud, type Theme } from './rooms';
import { sound } from './sound';
import type { Art } from './sprites';

export const ROPE_X = 22;
export type ShaftView = { room: RoomId; atBottom: boolean };
export type ShaftInput = { left: boolean; right: boolean; up: boolean; down: boolean };
export type ShaftCanvas = {
  pen: CanvasRenderingContext2D;
  width: number;
  height: number;
  ticks: number;
  art: Art;
  text: (text: string, x: number, y: number, color: string) => void;
};

type Rect = (x: number, y: number, w: number, h: number, color: string) => void;

const TOP = 12;
const PLAYER_HEIGHT = 15;
const SWING = 16;
const CHEST_X = ROPE_X + 44;
const DOOR_X = ROPE_X + 86;
const CELL = 72;

const noise = (n: number) => {
  const s = Math.sin(n * 91.7 + 17.3) * 43758.5453;
  return s - Math.floor(s);
};
const pick = <T>(list: T[], index: number) => list[((index % list.length) + list.length) % list.length];

// The room's text lives in an HTML layer that scrolls with this camera; the canvas draws the shaft behind it.
export class Shaft {
  readonly room: RoomId;
  done = false;
  camera = -40;
  private readonly theme: Theme;
  private readonly coins: boolean[];
  private readonly onView: (view: ShaftView) => void;
  private depth = TOP;
  private offset = 0;
  private swing = 0;
  private floor = 600;
  private atBottom = false;
  private exitTimer = 0;
  private walkX = ROPE_X;
  private popups: { x: number; y: number; text: string; life: number }[] = [];

  constructor(room: RoomId, onView: (view: ShaftView) => void) {
    this.room = room;
    this.theme = roomThemes[room];
    this.coins = roomStops[room].map(() => false);
    this.onView = onView;
    onView({ room, atBottom: false });
  }

  get label() {
    return `INSIDE ${roomNames[this.room]} · COINS ${this.coins.filter(Boolean).length}/${this.coins.length}`;
  }

  setLength(length: number) {
    this.floor = Math.max(240, Math.round(length) + 20);
  }

  scroll(delta: number) {
    if (this.atBottom) return;
    this.depth = Math.max(TOP, Math.min(this.floor, this.depth + delta));
  }

  update(input: ShaftInput, height: number) {
    this.popups = this.popups.filter((popup) => --popup.life > 0);
    for (const popup of this.popups) popup.y -= 0.5;
    const target = this.depth - height * 0.35;
    this.camera += (Math.max(-40, Math.min(Math.max(-40, this.floor + 70 - height), target)) - this.camera) * 0.2;

    // Reaching the floor plays a short scene: drop off the rope, open the chest, walk out the door.
    if (this.atBottom) {
      this.exitTimer++;
      if (this.exitTimer > 35) this.walkX = Math.min(DOOR_X, this.walkX + 1.2);
      if (this.walkX >= DOOR_X && this.exitTimer > 35) this.done = true;
      return;
    }

    this.swing = (this.swing + (Number(input.right) - Number(input.left)) * 0.3) * 0.86;
    this.offset = Math.max(-SWING, Math.min(SWING, this.offset + this.swing));
    if (input.down) this.scroll(2.4);
    else if (input.up) this.scroll(-2);

    this.coins.forEach((taken, index) => {
      if (taken) return;
      const x = this.coinX(index);
      const y = this.coinDepth(index);
      const left = ROPE_X + this.offset - 5;
      if (x + 4 > left && x - 4 < left + 10 && y + 10 > this.depth && y < this.depth + PLAYER_HEIGHT) {
        this.coins[index] = true;
        sound.play('coin');
        this.popups.push({ x, y: y - 6, text: '+1', life: 40 });
      }
    });

    if (this.depth >= this.floor - 0.5) {
      this.atBottom = true;
      this.walkX = ROPE_X + this.offset;
      this.onView({ room: this.room, atBottom: true });
    }
  }

  private coinDepth(index: number) {
    const span = Math.max(1, this.floor - 200);
    return 110 + (this.coins.length > 1 ? (index * span) / (this.coins.length - 1) : 0);
  }

  private coinX(index: number) {
    return ROPE_X + (index % 2 ? SWING - 2 : 2 - SWING);
  }

  render({ pen, width, height, ticks, art, text }: ShaftCanvas) {
    const theme = this.theme;
    const camera = Math.round(this.camera);
    const rect: Rect = (x, y, w, h, color) => {
      pen.fillStyle = color;
      pen.fillRect(Math.round(x), Math.round(y), w, h);
    };

    if (theme.decor === 'circuit') {
      this.drawCircuit(rect, text, width, height, camera, ticks);
    } else {
      rect(0, 0, width, height, theme.inner);
      const shift = ((camera % 16) + 16) % 16;
      for (let y = -shift; y < height; y += 16) {
        rect(0, y, width, 1, theme.mortar);
        const row = Math.round((y + camera) / 16);
        for (let x = (Math.abs(row) % 2) * 16; x < width; x += 32) rect(x, y, 1, 16, theme.mortar);
      }
    }
    rect(0, 0, 6, height, theme.wall);
    rect(width - 6, 0, 6, height, theme.wall);
    rect(8, 0, 2, height, theme.innerLight);

    if (theme.decor !== 'circuit') {
      for (let k = Math.floor((camera - 60) / 150); k * 150 + 60 < camera + height + 40; k++) {
        this.drawDecor(rect, width - 30, k * 150 + 60 - camera, ticks, Math.abs(k));
      }
    }

    rect(0, -camera - 30, width, 22, theme.wall);
    rect(ROPE_X - 18, -camera - 30, 36, 30, '#20164a');
    rect(ROPE_X - 16, -camera - 30, 32, 28, '#6a51d8');
    rect(ROPE_X - 12, -camera - 30, 4, 28, '#a996ff');

    this.coins.forEach((taken, index) => {
      if (taken) return;
      const y = this.coinDepth(index) - camera;
      if (y < -12 || y > height) return;
      pen.drawImage(art.coin[Math.floor(ticks / 6 + index) % art.coin.length], this.coinX(index) - 4, Math.round(y));
    });

    const floorY = this.floor - camera + PLAYER_HEIGHT;
    if (floorY < height + 20) {
      for (let x = 0; x < width; x += 16) {
        pen.drawImage(art.groundTop, x, floorY);
        for (let y = floorY + 16; y < height; y += 16) pen.drawImage(art.groundFill, x, y);
      }
      this.drawChest(rect, CHEST_X, floorY, this.atBottom, ticks);
      this.drawDoor(rect, DOOR_X, floorY, ticks);
      this.drawDoorFrame(rect, DOOR_X, floorY);
    }

    if (this.atBottom) {
      for (let y = -camera; y < floorY - 6; y += 2) rect(ROPE_X, y, 2, 2, ((y + camera) / 2) % 2 ? '#a88552' : '#d9b67a');
      const walking = this.exitTimer > 35;
      pen.drawImage(walking ? art.player.run[Math.floor(ticks / 7) % 2] : art.player.idle, Math.round(this.walkX) - 6, floorY - PLAYER_HEIGHT - 1);
      this.drawDoorFrame(rect, DOOR_X, floorY);
      for (const popup of this.popups) text(popup.text, popup.x, popup.y - camera, '#ffe08a');
      return;
    }

    const hands = { x: ROPE_X + Math.round(this.offset), y: Math.round(this.depth - camera) + 1 };
    const length = Math.hypot(hands.x - ROPE_X, hands.y + camera);
    for (let step = 0; step < length; step += 2) {
      const t = step / length;
      rect(ROPE_X + (hands.x - ROPE_X) * t, -camera + (hands.y + camera) * t, 2, 2, (step / 2) % 2 ? '#a88552' : '#d9b67a');
    }

    pen.save();
    if (this.swing < -0.05) {
      pen.translate(hands.x * 2, 0);
      pen.scale(-1, 1);
    }
    pen.drawImage(art.player.jump, hands.x - 6, Math.round(this.depth - camera) - 1);
    pen.restore();

    for (const popup of this.popups) text(popup.text, popup.x, popup.y - camera, '#ffe08a');
  }

  // The open doorway is drawn behind the player and the frame in front, so the character walks into it.
  private drawDoor(rect: Rect, x: number, floorY: number, ticks: number) {
    rect(x - 10, floorY - 26, 20, 26, '#0b0716');
    rect(x - 8, floorY - 24, 16, 24, Math.floor(ticks / 20) % 2 ? '#2b1f55' : '#33266a');
    for (let row = 0; row < 3; row++) rect(x - 1 - row, floorY - 20 + row * 2, 2 + row * 2, 2, this.theme.accent);
  }

  private drawDoorFrame(rect: Rect, x: number, floorY: number) {
    rect(x - 12, floorY - 28, 3, 28, '#ffc65a');
    rect(x + 9, floorY - 28, 3, 28, '#ffc65a');
    rect(x - 12, floorY - 30, 24, 3, '#ffc65a');
  }

  // A circuit board: skill names drift past at half speed while data pulses run along traces into skill chips.
  private drawCircuit(rect: Rect, text: ShaftCanvas['text'], width: number, height: number, camera: number, ticks: number) {
    const { inner, innerLight, wall, accent } = this.theme;
    rect(0, 0, width, height, inner);
    const shift = ((camera % 8) + 8) % 8;
    for (let y = -shift; y < height; y += 8) for (let x = 14; x < width - 8; x += 8) rect(x, y, 1, 1, innerLight);

    const far = Math.round(camera * 0.5);
    const scan = Math.floor(ticks / 40);
    for (let j = Math.floor((far - 20) / 28); j * 28 < far + height; j++) {
      const word = pick(skillCloud, j);
      const room = Math.max(0, width - 64 - textWidth(word));
      const x = 44 + textWidth(word) / 2 + Math.floor(noise(j) * room);
      const lit = (((scan - j) % 5) + 5) % 5 === 0;
      text(lit ? `> ${word}` : word, lit ? x - 6 : x, j * 28 - far, lit ? accent : '#2e2760');
    }

    for (let k = Math.floor((camera - 40) / CELL); k * CELL < camera + height + 20; k++) {
      const label = pick(skillChips, k);
      const chipW = textWidth(label) + 8;
      const chipX = 50 + Math.floor(noise(k + 7) * Math.max(1, width - 70 - chipW));
      const top = k * CELL + 30 - camera;
      const pinY = top + 6;
      const startY = pinY + (k % 2 ? -14 : 14);
      const bend = chipX - 10;

      rect(10, startY, bend - 10, 2, wall);
      rect(bend, Math.min(startY, pinY), 2, Math.abs(pinY - startY) + 2, wall);
      rect(bend, pinY, chipX - bend, 2, wall);
      rect(chipX + chipW, pinY, width - 6 - chipX - chipW, 2, wall);
      rect(width - 16, pinY - 2, 6, 6, wall);
      rect(width - 14, pinY, 2, 2, inner);

      const runA = bend - 10;
      const runB = Math.abs(pinY - startY);
      const length = runA + runB + (chipX - bend);
      const period = length + 90;
      const p = (ticks * 1.2 + noise(k + 3) * period) % period;
      if (p < length) {
        const [px, py] = p < runA ? [10 + p, startY] : p < runA + runB ? [bend, startY + Math.sign(pinY - startY) * (p - runA)] : [bend + p - runA - runB, pinY];
        rect(px - 1, py - 1, 4, 4, accent);
        rect(px, py, 2, 2, '#ffffff');
      }
      const hot = p >= length && p < length + 30;

      if (hot) rect(chipX - 2, top - 4, chipW + 4, 21, accent);
      rect(chipX - 1, top - 3, chipW + 2, 19, '#07060f');
      for (let x = chipX + 2; x < chipX + chipW - 2; x += 4) {
        rect(x, top - 3, 2, 2, '#8f86b8');
        rect(x, top + 14, 2, 2, '#8f86b8');
      }
      rect(chipX, top, chipW, 13, '#191433');
      rect(chipX + 1, top + 1, 2, 2, '#8f86b8');
      text(label, chipX + chipW / 2, top + 3, hot ? '#ffffff' : accent);
    }
  }

  private drawDecor(rect: Rect, x: number, y: number, ticks: number, seed: number) {
    const accent = this.theme.accent;
    switch (this.theme.decor) {
      case 'server':
        rect(x, y, 20, 32, '#0b1220');
        rect(x + 2, y + 2, 16, 28, '#22344f');
        for (let slot = 0; slot < 5; slot++) {
          rect(x + 3, y + 4 + slot * 5, 14, 3, '#2f4a70');
          rect(x + 14, y + 5 + slot * 5, 2, 1, (Math.floor(ticks / 12) + slot + seed) % 3 ? accent : '#1aa9a0');
        }
        break;
      case 'office':
        rect(x, y, 20, 18, '#2a1a14');
        rect(x + 2, y + 2, 16, 14, '#7fb2d8');
        rect(x + 2, y + 10, 16, 6, '#4f7fa6');
        rect(x + 9, y + 2, 2, 14, '#2a1a14');
        rect(x + 2, y + 8, 16, 2, '#2a1a14');
        rect(x + 4, y + 24, 12, 10, '#b4612f');
        rect(x + 6, y + 20, 8, 4, '#48b85c');
        break;
      case 'vault':
        rect(x, y, 20, 20, '#3a2f66');
        rect(x + 2, y + 2, 16, 16, '#5b4a9a');
        rect(x + 6, y + 6, 8, 8, accent);
        rect(x + 8, y + 8, 4, 4, '#3a2f66');
        rect(x + 9, y + (Math.floor(ticks / 20) % 2 ? 3 : 15), 2, 2, '#ffe3a3');
        break;
      case 'trophy':
        rect(x + 4, y, 12, 8, accent);
        rect(x + 1, y + 1, 3, 4, accent);
        rect(x + 16, y + 1, 3, 4, accent);
        rect(x + 8, y + 8, 4, 5, '#e49a1c');
        rect(x + 5, y + 13, 10, 3, '#8a4f2a');
        if (Math.floor(ticks / 15 + seed) % 4 === 0) rect(x + 6, y + 2, 2, 2, '#ffffff');
        break;
    }
  }

  private drawChest(rect: Rect, x: number, floorY: number, open: boolean, ticks: number) {
    const base = floorY - 14;
    rect(x - 12, base, 24, 14, '#5e2716');
    rect(x - 11, base + 1, 22, 12, '#a65a2a');
    rect(x - 11, base + 5, 22, 2, '#ffc65a');
    rect(x - 2, base + 4, 4, 5, '#ffc65a');
    if (open) {
      rect(x - 12, base - 12, 24, 6, '#5e2716');
      rect(x - 11, base - 11, 22, 4, '#a65a2a');
      rect(x - 9, base - 4, 18, 4, '#ffd54a');
      if (Math.floor(ticks / 8) % 2) for (const [dx, dy] of [[-6, -10], [5, -14], [0, -18]]) rect(x + dx, base + dy, 2, 2, '#fff1a8');
    } else {
      rect(x - 12, base - 6, 24, 6, '#5e2716');
      rect(x - 11, base - 5, 22, 5, '#b86a33');
    }
  }
}
