import { COLS, GROUND_ROW, ROWS, TILE, Tile, WORLD_HEIGHT, buildLevel, type Pipe, type RoomId } from './level';
import { ROPE_X, Shaft, type ShaftView } from './shaft';
import { createArt, type Art } from './sprites';
import { sound } from './sound';
import { renderText, textWidth } from './font';
import photo from '../../ayush.jpg';

export type Control = 'left' | 'right' | 'jump' | 'down';
export type HudState = { skills: number; totalSkills: number; stars: number; totalStars: number; bugs: number; world: string; boosted: boolean };
export type GameCallbacks = {
  onHud: (hud: HudState) => void;
  onShaft: (view: ShaftView | null) => void;
  onFinish: () => void;
  onToast: (message: string) => void;
  onPipeHint: (room: RoomId | null) => void;
};

type Box = { x: number; y: number; w: number; h: number };
type Body = Box & { vx: number; vy: number; grounded: boolean };
type PlayerState = 'play' | 'entering' | 'inside' | 'exiting' | 'slide' | 'walk' | 'home';
type Player = Body & { facing: number; state: PlayerState; invulnerable: number; boost: number; coyote: number; jumpBuffer: number; pipe: Pipe | null };
type Bug = Body & { squashed: number; alive: boolean };
type Popup = { x: number; y: number; text: string; life: number; coin: boolean };

const STEP = 1 / 60;
const BOOST_FRAMES = 600;
const keyMap: Record<string, Control> = {
  ArrowLeft: 'left', a: 'left', A: 'left',
  ArrowRight: 'right', d: 'right', D: 'right',
  ArrowUp: 'jump', w: 'jump', W: 'jump', ' ': 'jump', z: 'jump', Z: 'jump',
  ArrowDown: 'down', s: 'down', S: 'down',
};

const overlaps = (a: Box, b: Box) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

const billboardStyles = {
  board: { frame: '#ffc65a', face: '#1d2a4a', band: '#2c3f6e', title: '#ffc65a', first: '#5ff0e0', text: '#fff1d0', post: '#4a3326' },
  road: { frame: '#f6efe2', face: '#1f7a4a', band: '#1f7a4a', title: '#ffffff', first: '#e6f5dc', text: '#e6f5dc', post: '#8a8f99' },
  neon: { frame: '#c08cff', face: '#1b1233', band: '#2d1d52', title: '#5ff0e0', first: '#ffffff', text: '#ffe3a3', post: '#3a2a4a' },
  call: { frame: '#ffe3a3', face: '#4a1a26', band: '#ff6b4a', title: '#fff1d0', first: '#ffe3a3', text: '#fff1d0', post: '#4a3326' },
};

export class Game {
  private readonly canvas: HTMLCanvasElement;
  private readonly callbacks: GameCallbacks;
  private readonly context: CanvasRenderingContext2D;
  private readonly buffer: HTMLCanvasElement;
  private readonly pen: CanvasRenderingContext2D;
  private readonly art: Art;
  private readonly observer: ResizeObserver;
  private readonly bumps = new Map<number, number>();
  private readonly glyphCache = new Map<string, HTMLCanvasElement>();
  private level = buildLevel();
  private player!: Player;
  private bugs!: Bug[];
  private stars!: (Box & { label: string; taken: boolean })[];
  private gpu!: Box & { taken: boolean };
  private shaft: Shaft | null = null;
  private portrait: HTMLCanvasElement | null = null;
  private wall: HTMLElement | null = null;
  private popups: Popup[] = [];
  private controls: Record<Control, boolean> = { left: false, right: false, jump: false, down: false };
  private jumpQueued = false;
  private downQueued = false;
  private paused = true;
  private width = 320;
  private height = 240;
  private cssScale = 1;
  private camera = 0;
  private ticks = 0;
  private raf = 0;
  private last = 0;
  private accumulator = 0;
  private checkpoint = 2 * TILE;
  private skills = 0;
  private starsFound = 0;
  private bugsFixed = 0;
  private hudKey = '';
  private hintRoom: RoomId | null = null;
  private pipeLock = false;
  private flagY = 56;
  private finishArmed = true;

  constructor(canvas: HTMLCanvasElement, callbacks: GameCallbacks) {
    this.canvas = canvas;
    this.callbacks = callbacks;
    this.context = canvas.getContext('2d')!;
    this.buffer = document.createElement('canvas');
    this.pen = this.buffer.getContext('2d')!;
    this.art = createArt();
    this.loadPortrait();
    this.reset();
    this.observer = new ResizeObserver(this.resize);
    this.observer.observe(canvas.parentElement!);
    window.addEventListener('keydown', this.onKey);
    window.addEventListener('keyup', this.onKey);
    window.addEventListener('blur', this.releaseAll);
    this.resize();
    this.emitHud();
    this.raf = requestAnimationFrame(this.loop);
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    this.observer.disconnect();
    window.removeEventListener('keydown', this.onKey);
    window.removeEventListener('keyup', this.onKey);
    window.removeEventListener('blur', this.releaseAll);
  }

  setPaused(paused: boolean) {
    this.paused = paused;
    this.accumulator = 0;
    if (paused) this.releaseAll();
  }

  setControl(control: Control, down: boolean) {
    if (down && !this.controls[control]) {
      if (control === 'jump') this.jumpQueued = true;
      if (control === 'down') this.downQueued = true;
    }
    this.controls[control] = down;
  }

  attachWall(element: HTMLElement | null) {
    this.wall = element;
  }

  scrollShaft(cssPixels: number) {
    if (!this.paused) this.shaft?.scroll(cssPixels / this.cssScale);
  }

  resumeFromOverlay() {
    if (this.shaft) return;
    const player = this.player;
    if (player.state === 'home') {
      player.state = 'play';
      player.facing = -1;
      player.invulnerable = 30;
    }
  }

  leaveShaft() {
    if (!this.shaft) return;
    this.shaft = null;
    this.player.state = 'exiting';
    this.pipeLock = true;
    this.callbacks.onShaft(null);
  }

  restart() {
    this.reset();
    this.camera = this.clampCamera(this.player.x + this.player.w / 2 - this.width * 0.4);
    this.emitHud();
  }

  private reset() {
    this.level = buildLevel();
    this.player = { x: 2 * TILE, y: GROUND_ROW * TILE - 15, w: 10, h: 15, vx: 0, vy: 0, grounded: true, facing: 1, state: 'play', invulnerable: 0, boost: 0, coyote: 0, jumpBuffer: 0, pipe: null };
    this.bugs = this.level.bugCols.map((col) => ({ x: col * TILE + 2, y: GROUND_ROW * TILE - 10, w: 12, h: 10, vx: -0.45, vy: 0, grounded: true, squashed: 0, alive: true }));
    this.stars = this.level.stars.map((star) => ({ x: star.col * TILE + 2, y: star.row * TILE + 2, w: 11, h: 11, label: star.label, taken: false }));
    this.gpu = { x: this.level.gpu.col * TILE + 2, y: this.level.gpu.row * TILE + 2, w: 12, h: 12, taken: false };
    this.bumps.clear();
    this.popups = [];
    this.checkpoint = 2 * TILE;
    this.skills = 0;
    this.starsFound = 0;
    this.bugsFixed = 0;
    this.flagY = 56;
    this.finishArmed = true;
    this.jumpQueued = false;
    this.downQueued = false;
    this.releaseAll();
    this.setHint(null);
    if (this.shaft) {
      this.shaft = null;
      this.callbacks.onShaft(null);
    }
  }

  private readonly releaseAll = () => {
    this.controls = { left: false, right: false, jump: false, down: false };
  };

  // Shrinks the photo to 36×36 and posterizes it so it matches the pixel art.
  private loadPortrait() {
    const image = new Image();
    image.onload = () => {
      const size = 36;
      const element = document.createElement('canvas');
      element.width = size;
      element.height = size;
      const pen = element.getContext('2d')!;
      pen.imageSmoothingQuality = 'high';
      pen.drawImage(image, 0, 0, size, size);
      const pixels = pen.getImageData(0, 0, size, size);
      for (let i = 0; i < pixels.data.length; i += 4) {
        for (let channel = 0; channel < 3; channel++) pixels.data[i + channel] = Math.round((pixels.data[i + channel] / 255) * 6) * (255 / 6);
      }
      pen.putImageData(pixels, 0, 0);
      this.portrait = element;
    };
    image.src = photo;
  }

  private readonly onKey = (event: KeyboardEvent) => {
    const control = keyMap[event.key];
    if (!control) return;
    if (event.type === 'keyup') {
      this.setControl(control, false);
      return;
    }
    if (this.paused) return;
    if (event.key === ' ' && (event.target as HTMLElement | null)?.closest('button, a')) return;
    event.preventDefault();
    this.setControl(control, true);
  };

  private readonly resize = () => {
    const bounds = this.canvas.parentElement!.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 3);
    const deviceWidth = Math.max(1, Math.round(bounds.width * ratio));
    const deviceHeight = Math.max(1, Math.round(bounds.height * ratio));
    // Whole-number scaling keeps every pixel crisp; at least 13 tiles stay visible across narrow phones.
    const scale = Math.max(1, Math.min(Math.round(deviceHeight / WORLD_HEIGHT), Math.floor(deviceWidth / (13 * TILE))));
    this.width = Math.min(COLS * TILE, Math.ceil(deviceWidth / scale));
    this.height = Math.ceil(deviceHeight / scale);
    this.cssScale = scale / ratio;
    this.buffer.width = this.width;
    this.buffer.height = this.height;
    this.canvas.width = this.width * scale;
    this.canvas.height = this.height * scale;
    this.canvas.style.width = `${this.canvas.width / ratio}px`;
    this.canvas.style.height = `${this.canvas.height / ratio}px`;
    this.camera = this.clampCamera(this.player.x + this.player.w / 2 - this.width * 0.4);
  };

  private readonly loop = (time: number) => {
    this.raf = requestAnimationFrame(this.loop);
    const delta = this.last ? Math.min((time - this.last) / 1000, 0.1) : 0;
    this.last = time;
    if (!this.paused) {
      this.accumulator += delta;
      while (this.accumulator >= STEP) {
        this.update();
        this.accumulator -= STEP;
      }
    }
    this.ticks += delta * 60;
    this.render();
  };

  private update() {
    if (this.shaft) {
      if (this.wall) this.shaft.setLength(this.wall.offsetHeight / this.cssScale);
      const { left, right, jump, down } = this.controls;
      this.shaft.update({ left, right, up: jump, down }, this.height);
      if (this.shaft.done) this.leaveShaft();
      this.jumpQueued = false;
      this.downQueued = false;
      this.emitHud();
      return;
    }
    const player = this.player;
    if (player.invulnerable > 0) player.invulnerable--;
    if (player.boost > 0 && --player.boost === 0) this.callbacks.onToast('GPU boost ended. Back to normal speed.');
    this.bumps.forEach((frames, index) => (frames <= 1 ? this.bumps.delete(index) : this.bumps.set(index, frames - 1)));
    this.popups = this.popups.filter((popup) => --popup.life > 0);
    for (const popup of this.popups) popup.y -= popup.coin && popup.life > 50 ? 1.8 : 0.35;
    this.updatePlayer();
    this.updateBugs();
    this.collect();
    this.camera += (this.clampCamera(player.x + player.w / 2 - this.width * 0.4) - this.camera) * 0.2;
    this.jumpQueued = false;
    this.downQueued = false;
    this.emitHud();
  }

  private updatePlayer() {
    const player = this.player;
    switch (player.state) {
      case 'inside':
      case 'home':
        return;
      case 'entering':
        player.y += 0.75;
        if (player.y >= this.pipeTop(player.pipe!) + 4) {
          player.state = 'inside';
          this.shaft = new Shaft(player.pipe!.room, this.callbacks.onShaft);
        }
        return;
      case 'exiting': {
        const top = this.pipeTop(player.pipe!);
        player.y -= 0.75;
        if (player.y <= top - player.h) {
          player.y = top - player.h;
          player.state = 'play';
          player.grounded = true;
        }
        return;
      }
      case 'slide': {
        const ground = GROUND_ROW * TILE - player.h;
        player.y = Math.min(ground, player.y + 2.2);
        this.flagY = Math.min(GROUND_ROW * TILE - 26, this.flagY + 2.2);
        if (player.y >= ground) player.state = 'walk';
        return;
      }
      case 'walk': {
        const door = this.level.houseCol * TILE + 48 - player.w / 2;
        player.x = Math.min(door, player.x + 1);
        player.vx = 1;
        player.facing = 1;
        player.grounded = true;
        if (player.x >= door) {
          player.vx = 0;
          player.state = 'home';
          this.callbacks.onFinish();
        }
        return;
      }
    }

    const speed = player.boost ? 2.8 : 1.7;
    const direction = Number(this.controls.right) - Number(this.controls.left);
    if (direction) {
      player.vx += direction * (player.grounded ? 0.2 : 0.13);
      player.facing = direction;
    } else {
      player.vx *= player.grounded ? 0.75 : 0.96;
      if (Math.abs(player.vx) < 0.05) player.vx = 0;
    }
    player.vx = Math.max(-speed, Math.min(speed, player.vx));

    // Jump buffering and coyote time make jumps forgiving on touch screens.
    if (this.jumpQueued) player.jumpBuffer = 7;
    player.coyote = player.grounded ? 6 : Math.max(0, player.coyote - 1);
    if (player.jumpBuffer > 0) {
      player.jumpBuffer--;
      if (player.coyote > 0) {
        player.vy = player.boost ? -6.3 : -6;
        player.coyote = 0;
        player.jumpBuffer = 0;
        player.grounded = false;
        sound.play('jump');
      }
    }
    if (!this.controls.jump && player.vy < -2.4) player.vy = -2.4;
    player.vy = Math.min(player.vy + 0.32, 6);

    if (this.moveX(player, player.vx)) player.vx = 0;
    const hit = this.moveY(player, player.vy);
    player.grounded = hit.landed;
    if (hit.landed) player.vy = 0;
    if (hit.ceiling !== null) {
      player.vy = 1;
      this.bump(hit.ceiling);
    }

    if (player.y > WORLD_HEIGHT + 24) this.respawn();
    for (const col of this.level.checkpoints) if (player.x > col * TILE && col * TILE > this.checkpoint) this.checkpoint = col * TILE;

    const center = player.x + player.w / 2;
    const pipe = player.grounded
      ? this.level.pipes.find((item) => Math.abs(player.y + player.h - this.pipeTop(item)) < 0.5 && center > item.col * TILE + 3 && center < item.col * TILE + 29) ?? null
      : null;
    this.setHint(pipe?.room ?? null);
    // After leaving a shaft, ↓ must be released before the pipe can be entered again.
    if (!this.controls.down) this.pipeLock = false;
    if (pipe && !this.pipeLock && (this.downQueued || this.controls.down)) {
      player.state = 'entering';
      player.pipe = pipe;
      sound.play('pipe');
      player.x = pipe.col * TILE + 16 - player.w / 2;
      player.vx = 0;
      player.vy = 0;
      this.setHint(null);
      return;
    }

    const flagX = this.level.flagCol * TILE + 6;
    if (!this.finishArmed && player.x < flagX - 64) {
      this.finishArmed = true;
      this.flagY = 56;
    }
    if (this.finishArmed && player.x + player.w >= flagX) {
      this.finishArmed = false;
      player.state = 'slide';
      sound.play('flag');
      player.x = flagX - player.w + 1;
      player.vx = 0;
      player.vy = 0;
      player.facing = 1;
      this.flagY = 56;
      this.setHint(null);
    }
  }

  private updateBugs() {
    const player = this.player;
    for (const bug of this.bugs) {
      if (!bug.alive) continue;
      if (bug.squashed) {
        if (--bug.squashed === 0) bug.alive = false;
        continue;
      }
      if (Math.abs(bug.x - player.x) > this.width + 48) continue;
      bug.vy = Math.min(bug.vy + 0.32, 6);
      if (this.moveX(bug, bug.vx)) bug.vx *= -1;
      else if (bug.grounded) {
        const aheadCol = Math.floor((bug.vx > 0 ? bug.x + bug.w + 1 : bug.x - 1) / TILE);
        if (!this.solidAt(aheadCol, Math.floor((bug.y + bug.h + 1) / TILE))) bug.vx *= -1;
      }
      const hit = this.moveY(bug, bug.vy);
      bug.grounded = hit.landed;
      if (hit.landed) bug.vy = 0;
      if (bug.y > WORLD_HEIGHT + 24) bug.alive = false;
      if (player.state !== 'play' || !overlaps(player, bug)) continue;

      if (player.vy > 0.4 && player.y + player.h - bug.y < 9) {
        bug.squashed = 32;
        player.vy = -4.4;
        this.bugsFixed++;
        sound.play('stomp');
        this.popups.push({ x: bug.x + bug.w / 2, y: bug.y - 8, text: 'BUG FIXED!', life: 50, coin: false });
        if (this.bugsFixed === 1) this.callbacks.onToast('Bug fixed! Squashing production issues is part of the job.');
      } else if (!player.invulnerable) {
        player.vx = (player.x + player.w / 2 < bug.x + bug.w / 2 ? -1 : 1) * 2.6;
        player.vy = -3;
        player.invulnerable = 70;
        sound.play('hurt');
        this.popups.push({ x: player.x + player.w / 2, y: player.y - 8, text: 'OUCH!', life: 40, coin: false });
      }
    }
  }

  private collect() {
    const player = this.player;
    if (player.state !== 'play') return;
    for (const star of this.stars) {
      if (star.taken || !overlaps(player, star)) continue;
      star.taken = true;
      this.starsFound++;
      sound.play('award');
      this.popups.push({ x: star.x + 5, y: star.y - 6, text: 'AWARD!', life: 50, coin: false });
      this.callbacks.onToast(`Award unlocked: ${star.label}`);
    }
    if (!this.gpu.taken && overlaps(player, this.gpu)) {
      this.gpu.taken = true;
      player.boost = BOOST_FRAMES;
      sound.play('power');
      this.popups.push({ x: this.gpu.x + 6, y: this.gpu.y - 6, text: 'GPU BOOST!', life: 60, coin: false });
      this.callbacks.onToast('GPU boost! A nod to the Triton work that cut latency ~80%. Enjoy the speed.');
    }
  }

  private bump(index: number) {
    const tile = this.level.tiles[index];
    sound.play(tile === Tile.Question ? 'coin' : 'bump');
    if (tile === Tile.Question) {
      this.level.tiles[index] = Tile.Used;
      this.skills++;
      const label = this.level.skillLabels.get(index) ?? 'Skill';
      this.popups.push({ x: (index % COLS) * TILE + 8, y: Math.floor(index / COLS) * TILE - 6, text: label, life: 80, coin: true });
      if (this.skills === 1) this.callbacks.onToast(`Skill found: ${label}. Hit every ? block to collect them all.`);
      if (this.skills === this.level.skillLabels.size) this.callbacks.onToast('All skills collected!');
    }
    if (tile === Tile.Question || tile === Tile.Brick || tile === Tile.Used) this.bumps.set(index, 8);
  }

  private respawn() {
    const player = this.player;
    player.x = this.checkpoint;
    player.y = GROUND_ROW * TILE - player.h - 32;
    player.vx = 0;
    player.vy = 0;
    player.invulnerable = 60;
    sound.play('fall');
    this.popups.push({ x: player.x + 5, y: player.y - 8, text: 'TRY AGAIN!', life: 50, coin: false });
  }

  private setHint(room: RoomId | null) {
    if (room === this.hintRoom) return;
    this.hintRoom = room;
    this.callbacks.onPipeHint(room);
  }

  private emitHud() {
    const col = this.player.x / TILE;
    const world = this.shaft ? this.shaft.label : [...this.level.worlds].reverse().find((item) => col >= item.fromCol)!.label;
    const hud: HudState = { skills: this.skills, totalSkills: this.level.skillLabels.size, stars: this.starsFound, totalStars: this.stars.length, bugs: this.bugsFixed, world, boosted: this.player.boost > 0 };
    const key = JSON.stringify(hud);
    if (key === this.hudKey) return;
    this.hudKey = key;
    this.callbacks.onHud(hud);
  }

  private pipeTop(pipe: Pipe) {
    return (GROUND_ROW - pipe.height) * TILE;
  }

  private clampCamera(value: number) {
    return Math.max(0, Math.min(COLS * TILE - this.width, value));
  }

  private solidAt(col: number, row: number) {
    if (col < 0 || col >= COLS) return true;
    if (row < 0 || row >= ROWS) return false;
    return this.level.tiles[row * COLS + col] !== Tile.Empty;
  }

  private moveX(body: Body, dx: number) {
    if (!dx) return false;
    body.x += dx;
    const top = Math.floor(body.y / TILE);
    const bottom = Math.floor((body.y + body.h - 0.01) / TILE);
    const col = Math.floor((dx > 0 ? body.x + body.w - 0.01 : body.x) / TILE);
    for (let row = top; row <= bottom; row++) {
      if (!this.solidAt(col, row)) continue;
      body.x = dx > 0 ? col * TILE - body.w : (col + 1) * TILE;
      return true;
    }
    return false;
  }

  private moveY(body: Body, dy: number): { landed: boolean; ceiling: number | null } {
    body.y += dy;
    const left = Math.floor(body.x / TILE);
    const right = Math.floor((body.x + body.w - 0.01) / TILE);
    if (dy > 0) {
      const row = Math.floor((body.y + body.h - 0.01) / TILE);
      for (let col = left; col <= right; col++) {
        if (!this.solidAt(col, row)) continue;
        body.y = row * TILE - body.h;
        return { landed: true, ceiling: null };
      }
    } else if (dy < 0) {
      const row = Math.floor(body.y / TILE);
      const center = Math.floor((body.x + body.w / 2) / TILE);
      let hit: number | null = null;
      for (let col = left; col <= right; col++) if (this.solidAt(col, row) && (hit === null || col === center)) hit = row * COLS + col;
      if (hit !== null) {
        body.y = (row + 1) * TILE;
        return { landed: false, ceiling: hit };
      }
    }
    return { landed: false, ceiling: null };
  }

  private rect(x: number, y: number, width: number, height: number, color: string) {
    this.pen.fillStyle = color;
    this.pen.fillRect(x, y, width, height);
  }

  private text(text: string, x: number, y: number, color: string) {
    const shadow = this.glyphs(text, '#140d26');
    const left = Math.round(x - shadow.width / 2);
    const top = Math.round(y);
    this.pen.drawImage(shadow, left + 1, top + 1);
    this.pen.drawImage(this.glyphs(text, color), left, top);
  }

  private glyphs(text: string, color: string) {
    const key = `${text}|${color}`;
    let image = this.glyphCache.get(key);
    if (!image) {
      image = renderText(text, color);
      this.glyphCache.set(key, image);
    }
    return image;
  }

  private render() {
    const pen = this.pen;
    pen.imageSmoothingEnabled = false;
    if (this.shaft) {
      this.shaft.render({ pen, width: this.width, height: this.height, ticks: this.ticks, art: this.art, text: (value, x, y, color) => this.text(value, x, y, color) });
      if (this.wall) {
        this.wall.style.left = `${(ROPE_X + 26) * this.cssScale}px`;
        this.wall.style.transform = `translate3d(0, ${-Math.round(this.shaft.camera) * this.cssScale}px, 0)`;
      }
    } else {
      this.drawWorld(Math.round(this.camera), WORLD_HEIGHT - this.height);
    }
    this.context.imageSmoothingEnabled = false;
    this.context.drawImage(this.buffer, 0, 0, this.canvas.width, this.canvas.height);
  }

  private drawWorld(camera: number, offsetY: number) {
    const pen = this.pen;
    this.drawBackground(camera, offsetY);
    pen.save();
    pen.translate(-camera, -offsetY);
    this.drawHouse();
    this.drawFlag();
    this.drawBillboards(camera);
    this.drawTiles(camera, offsetY);
    this.drawSigns(camera);
    this.drawPortrait();
    this.drawCollectibles();
    this.drawBugs();
    this.drawPlayer();
    this.drawPipes(camera);
    this.drawPopups();
    pen.restore();
  }

  private drawBackground(camera: number, offsetY: number) {
    const { sky, sun, clouds, skyline, hills } = this.art.background;
    this.rect(0, 0, this.width, this.height, '#1d1438');
    this.repeat(sky, 0, -offsetY);
    this.pen.drawImage(sun, Math.round(this.width * 0.7), 66 - offsetY);
    this.repeat(clouds, camera * 0.12 + this.ticks * 0.08, -offsetY);
    this.repeat(skyline, camera * 0.25, -offsetY);
    this.repeat(hills, camera * 0.5, -offsetY);
  }

  private repeat(layer: HTMLCanvasElement, scroll: number, y: number) {
    for (let x = -Math.floor(scroll % layer.width); x < this.width; x += layer.width) this.pen.drawImage(layer, x, y);
  }

  private drawTiles(camera: number, offsetY: number) {
    const { tiles } = this.level;
    const art = this.art;
    const first = Math.max(0, Math.floor(camera / TILE));
    const last = Math.min(COLS - 1, Math.floor((camera + this.width) / TILE));
    for (let row = Math.max(0, Math.floor(offsetY / TILE)); row < ROWS; row++) {
      for (let col = first; col <= last; col++) {
        const index = row * COLS + col;
        const tile = tiles[index];
        if (tile === Tile.Empty || tile === Tile.Pipe) continue;
        const image = tile === Tile.Ground ? (row > 0 && tiles[index - COLS] === Tile.Ground ? art.groundFill : art.groundTop)
          : tile === Tile.Brick ? art.brick
          : tile === Tile.Question ? art.question[Math.floor(this.ticks / 10) % art.question.length]
          : tile === Tile.Used ? art.used
          : art.hard;
        const bump = this.bumps.get(index);
        const lift = bump ? Math.round(Math.sin(((8 - bump) / 8) * Math.PI) * 4) : 0;
        this.pen.drawImage(image, col * TILE, row * TILE - lift);
      }
    }
  }

  private drawSigns(camera: number) {
    const ground = GROUND_ROW * TILE;
    for (const sign of this.level.signs) {
      const center = sign.col * TILE + 8;
      if (center < camera - 80 || center > camera + this.width + 80) continue;
      const width = Math.max(...sign.lines.map((line) => textWidth(line))) + 10;
      const height = sign.lines.length * 11 + 5;
      const left = Math.round(center - width / 2);
      const top = ground - 24 - height;
      this.rect(center - 1, top + height, 3, ground - top - height, '#5a3726');
      this.rect(left - 1, top - 1, width + 2, height + 2, '#2a1a1a');
      this.rect(left, top, width, height, '#8a5a36');
      this.rect(left, top, width, 2, '#b07a4f');
      sign.lines.forEach((line, index) => this.text(line, center, top + 4 + index * 11, '#fff1d0'));
    }
  }

  private drawPortrait() {
    if (!this.portrait) return;
    const ground = GROUND_ROW * TILE;
    const center = this.level.portraitCol * TILE + 8;
    const size = this.portrait.width;
    const left = center - size / 2;
    const top = ground - 34 - size - 4;
    this.rect(center - 1, ground - 20, 3, 20, '#5a3726');
    this.rect(left - 4, top - 4, size + 8, size + 8, '#0b0716');
    this.rect(left - 3, top - 3, size + 6, size + 6, '#ffc65a');
    this.rect(left - 1, top - 1, size + 2, size + 2, '#0b0716');
    this.pen.drawImage(this.portrait, left, top);
    const caption = "HI, I'M AYUSH";
    const width = textWidth(caption) + 8;
    this.rect(Math.round(center - width / 2) - 1, ground - 33, width + 2, 14, '#2a1a1a');
    this.rect(Math.round(center - width / 2), ground - 32, width, 12, '#8a5a36');
    this.text(caption, center, ground - 30, '#fff1d0');
  }

  private drawBillboards(camera: number) {
    const ground = GROUND_ROW * TILE;
    for (const board of this.level.billboards) {
      const center = board.col * TILE + 8;
      const width = Math.max(textWidth(board.title), ...board.lines.map(textWidth)) + 16;
      if (center + width / 2 < camera - 8 || center - width / 2 > camera + this.width + 8) continue;
      const style = billboardStyles[board.style];
      const height = 22 + board.lines.length * 10;
      const left = Math.round(center - width / 2);
      const top = board.top;
      const frame = board.style === 'neon' && Math.floor(this.ticks / 30) % 2 ? '#5ff0e0' : style.frame;
      for (const x of [left + 10, left + width - 13]) this.rect(x, top + height, 3, ground - top - height, style.post);
      this.rect(left - 3, top - 3, width + 6, height + 6, '#0b0716');
      this.rect(left - 2, top - 2, width + 4, height + 4, frame);
      this.rect(left, top, width, height, style.face);
      this.rect(left, top, width, 16, style.band);
      this.text(board.title, center, top + 5, style.title);
      board.lines.forEach((line, index) => this.text(line, center, top + 21 + index * 10, index === 0 ? style.first : style.text));
    }
  }

  private drawCollectibles() {
    this.stars.forEach((star, index) => {
      if (star.taken) return;
      const bob = Math.round(Math.sin(this.ticks / 12 + index) * 2);
      this.pen.drawImage(this.art.star, star.x, star.y + bob);
    });
    if (!this.gpu.taken) {
      const bob = Math.round(Math.sin(this.ticks / 10) * 2);
      if (Math.floor(this.ticks / 15) % 2) this.rect(this.gpu.x - 2, this.gpu.y + bob - 2, 16, 16, 'rgba(95, 240, 224, .25)');
      this.pen.drawImage(this.art.gpu, this.gpu.x, this.gpu.y + bob);
    }
  }

  private drawBugs() {
    for (const bug of this.bugs) {
      if (!bug.alive) continue;
      if (bug.squashed) {
        this.pen.drawImage(this.art.bugFlat, Math.round(bug.x) - 1, Math.round(bug.y) + 5);
        continue;
      }
      const frame = this.art.bug[Math.floor(this.ticks / 8) % 2];
      this.drawFacing(frame, bug.x - 1, bug.y - 1, bug.x + bug.w / 2, bug.vx > 0);
    }
  }

  private drawPlayer() {
    const player = this.player;
    if (player.state === 'home') return;
    if (player.invulnerable && Math.floor(player.invulnerable / 4) % 2) return;
    const art = this.art.player;
    const running = Math.abs(player.vx) > 0.25;
    const frame = player.state === 'slide' || !player.grounded ? art.jump
      : running ? art.run[Math.floor(this.ticks / (player.boost ? 4 : 7)) % 2]
      : art.idle;
    if (player.boost && running) {
      const behind = player.vx > 0 ? player.x - 8 : player.x + player.w + 2;
      for (const offset of [3, 8, 12]) this.rect(Math.round(behind), Math.round(player.y + offset), 6, 1, '#6ff3ff');
    }
    this.drawFacing(frame, player.x - 1, player.y - 1, player.x + player.w / 2, player.facing < 0);
  }

  private drawFacing(image: HTMLCanvasElement, x: number, y: number, center: number, flip: boolean) {
    const pen = this.pen;
    pen.save();
    if (flip) {
      pen.translate(Math.round(center) * 2, 0);
      pen.scale(-1, 1);
    }
    pen.drawImage(image, Math.round(x), Math.round(y));
    pen.restore();
  }

  private drawPipes(camera: number) {
    const ground = GROUND_ROW * TILE;
    this.level.pipes.forEach((pipe, index) => {
      const x = pipe.col * TILE;
      if (x < camera - 120 || x > camera + this.width + 120) return;
      const top = this.pipeTop(pipe);
      this.rect(x + 2, top + 8, 28, ground - top - 8, '#20164a');
      this.rect(x + 3, top + 8, 26, ground - top - 8, '#5b43c4');
      this.rect(x + 6, top + 8, 3, ground - top - 8, '#9a86f5');
      this.rect(x + 7, top + 8, 1, ground - top - 8, '#d2c6ff');
      this.rect(x + 23, top + 8, 5, ground - top - 8, '#3d2c8f');
      this.rect(x, top, 32, 9, '#20164a');
      this.rect(x + 1, top + 1, 30, 7, '#6a51d8');
      this.rect(x + 4, top + 1, 4, 7, '#a996ff');
      this.rect(x + 24, top + 1, 5, 7, '#4a37a8');
      for (let led = 0; led < 3; led++) this.rect(x + 12 + led * 4, top + 4, 2, 2, (Math.floor(this.ticks / 20) + led + index) % 3 === 0 ? '#5ff0e0' : '#1aa9a0');

      const width = textWidth(pipe.label) + 8;
      const left = Math.round(x + 16 - width / 2);
      this.rect(left - 1, top - 23, width + 2, 14, '#ffc65a');
      this.rect(left, top - 22, width, 12, '#1d1530');
      this.text(pipe.label, x + 16, top - 20, '#ffe3a3');

      if (this.hintRoom === pipe.room && this.player.state === 'play') {
        const arrowX = x + 16;
        const arrowY = top - 40 + (Math.floor(this.ticks / 12) % 2) * 2;
        this.rect(arrowX - 1, arrowY, 3, 6, '#5ff0e0');
        for (let row = 0; row < 5; row++) this.rect(arrowX - 4 + row, arrowY + 6 + row, 9 - row * 2, 1, '#5ff0e0');
      }
    });
  }

  private drawFlag() {
    const pole = this.level.flagCol * TILE + 7;
    this.rect(pole - 5, GROUND_ROW * TILE - 8, 12, 8, '#3d2230');
    this.rect(pole, 48, 2, GROUND_ROW * TILE - 56, '#e9e2d0');
    this.rect(pole + 1, 48, 1, GROUND_ROW * TILE - 56, '#a9a091');
    this.rect(pole - 2, 42, 6, 6, '#ffc65a');
    for (let row = 0; row < 11; row++) {
      const length = 16 - Math.abs(row - 5) * 3;
      this.rect(pole - length, Math.round(this.flagY) + row, length, 1, row === 5 ? '#ffe3a3' : '#ff5a7a');
    }
  }

  private drawHouse() {
    const left = this.level.houseCol * TILE;
    const ground = GROUND_ROW * TILE;
    for (let col = 0; col < 6; col++) for (let row = 0; row < 4; row++) this.pen.drawImage(this.art.brick, left + col * TILE, ground - 64 + row * TILE);
    for (let step = 0; step < 6; step++) this.rect(left - 6 + step * 8, ground - 64 - (step + 1) * 6, 108 - step * 16, 6, step % 2 ? '#6a2d55' : '#7d3766');
    this.rect(left - 6, ground - 65, 108, 2, '#3a1730');
    for (const windowX of [10, 70]) {
      this.rect(left + windowX, ground - 48, 16, 14, '#3a1730');
      this.rect(left + windowX + 2, ground - 46, 12, 10, Math.floor(this.ticks / 40) % 2 ? '#ffd36e' : '#ffc456');
      this.rect(left + windowX + 7, ground - 46, 2, 10, '#3a1730');
    }
    this.rect(left + 38, ground - 34, 20, 34, '#ffc65a');
    this.rect(left + 40, ground - 32, 16, 32, '#2a1730');
    this.rect(left + 52, ground - 17, 2, 2, '#ffc65a');
    const width = textWidth('CONTACT') + 8;
    this.rect(left + 48 - width / 2 - 1, ground - 89, width + 2, 14, '#ffc65a');
    this.rect(left + 48 - width / 2, ground - 88, width, 12, '#1d1530');
    this.text('CONTACT', left + 48, ground - 86, '#ffe3a3');
  }

  private drawPopups() {
    for (const popup of this.popups) {
      if (popup.coin && popup.life > 50) {
        const frame = this.art.coin[Math.floor(this.ticks / 4) % this.art.coin.length];
        this.pen.drawImage(frame, Math.round(popup.x - 4), Math.round(popup.y));
      } else {
        this.text(popup.text, popup.x, popup.y, popup.coin ? '#ffe08a' : '#ffffff');
      }
    }
  }
}
