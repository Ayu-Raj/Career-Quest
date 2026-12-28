import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, BookOpen, Bot, Download, LogOut, Mail, RotateCcw, Volume2, VolumeX, X } from 'lucide-react';
import { Game, type Control, type HudState } from './game/engine';
import { sound } from './game/sound';
import type { RoomId } from './game/level';
import { roomStops } from './game/rooms';
import type { ShaftView } from './game/shaft';
import { RoomContent, overlayTitles, type Overlay } from './components/RoomContent';
import { ResumeBot } from './components/ResumeBot';
import { profile } from './data/resume';
import resume from '../ayush_resume.pdf?url';
import photo from '../ayush.jpg';
import './career-quest.css';

const menuItems: { id: Overlay; label: string; note: string }[] = [
  { id: 'lexisnexis', label: 'LexisNexis', note: 'Senior Software Engineer I · 2023 – now' },
  { id: 'abhs', label: 'OneAdvanced', note: 'Software Engineer · 2021 – 2023' },
  { id: 'skills', label: 'Skills', note: 'Languages, GenAI, cloud & more' },
  { id: 'awards', label: 'Awards', note: 'Recognition along the way' },
  { id: 'education', label: 'Education', note: 'B.E. in Computer Science · 2017 – 2021' },
  { id: 'finale', label: 'Contact', note: 'Email, LinkedIn & resume' },
];

const pad = (value: number) => String(value).padStart(2, '0');

function releaseFocus() {
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
}

function ShaftWall({ room, attach }: { room: RoomId; attach: (element: HTMLDivElement | null) => void }) {
  const stops = roomStops[room];
  return (
    <div className={`shaft-wall theme-${room}`} ref={attach}>
      <div className="plaque intro">
        <span className="plaque-kicker">{overlayTitles[room].kicker}</span>
        <h3>Climb down to explore</h3>
        <p>Hold <b>↓</b> (or swipe up) to climb down and read. Swing <b>← →</b> to grab the coins.</p>
      </div>
      {stops.map((stop, index) => (
        <article className="plaque" key={`${stop.title}-${index}`}>
          <div className="plaque-top"><span>{stop.kicker}</span><span>{index + 1}/{stops.length}</span></div>
          <h3>{stop.title}</h3>
          {stop.subtitle && <p className="plaque-company">{stop.subtitle}</p>}
          {stop.text && <p>{stop.text}</p>}
          {stop.items && <ul>{stop.items.map((item) => <li key={item}>{item}</li>)}</ul>}
          {stop.tags && <div className="tags">{stop.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>}
        </article>
      ))}
      <div className="plaque outro">
        <span className="plaque-kicker">ROOM COMPLETE</span>
        <h3>Nice climb!</h3>
        <p>Land at the bottom and you'll head out the door, back to the world.</p>
      </div>
    </div>
  );
}

export default function CareerQuest() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<Game | null>(null);
  const roomRef = useRef<HTMLDialogElement>(null);
  const menuRef = useRef<HTMLDialogElement>(null);
  const botRef = useRef<HTMLDialogElement>(null);
  const dragRef = useRef<number | null>(null);
  const [started, setStarted] = useState(false);
  const [overlay, setOverlay] = useState<Overlay | null>(null);
  const [hud, setHud] = useState<HudState | null>(null);
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);
  const [pipeRoom, setPipeRoom] = useState<RoomId | null>(null);
  const [shaft, setShaft] = useState<ShaftView | null>(null);
  const [botOpened, setBotOpened] = useState(false);
  const [finished, setFinished] = useState(false);
  const [soundOn, setSoundOn] = useState(sound.enabled);

  useEffect(() => {
    const game = new Game(canvasRef.current!, {
      onHud: setHud,
      onShaft: setShaft,
      onFinish: () => {
        setFinished(true);
        setOverlay('finale');
      },
      onToast: (text) => setToast({ id: Date.now(), text }),
      onPipeHint: setPipeRoom,
    });
    gameRef.current = game;
    return () => game.destroy();
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const dialog = roomRef.current!;
    if (overlay) {
      gameRef.current?.setPaused(true);
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [overlay]);

  function resumeGame() {
    if (!started) return;
    gameRef.current?.setPaused(false);
    releaseFocus();
  }

  function startGame() {
    setStarted(true);
    gameRef.current?.setPaused(false);
    releaseFocus();
  }

  function closeRoom() {
    setOverlay(null);
    gameRef.current?.resumeFromOverlay();
    resumeGame();
  }

  function playAgain() {
    setFinished(false);
    setOverlay(null);
    setStarted(true);
    gameRef.current?.restart();
    gameRef.current?.setPaused(false);
    releaseFocus();
    setToast({ id: Date.now(), text: 'New game! Every skill, bug and award is back.' });
  }

  function openMenu() {
    gameRef.current?.setPaused(true);
    menuRef.current?.showModal();
  }

  function closeMenu() {
    menuRef.current?.close();
    resumeGame();
  }

  function toggleSound() {
    sound.setEnabled(!soundOn);
    setSoundOn(!soundOn);
    releaseFocus();
  }

  function openBot() {
    gameRef.current?.setPaused(true);
    setBotOpened(true);
    botRef.current?.showModal();
  }

  function closeBot() {
    botRef.current?.close();
    resumeGame();
  }

  function chooseRoom(id: Overlay) {
    setFinished(false);
    menuRef.current?.close();
    setOverlay(id);
  }

  function leaveShaft() {
    gameRef.current?.leaveShaft();
    releaseFocus();
  }

  function bind(control: Control) {
    const release = () => gameRef.current?.setControl(control, false);
    return {
      onPointerDown: (event: PointerEvent<HTMLButtonElement>) => {
        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);
        gameRef.current?.setControl(control, true);
      },
      onPointerUp: release,
      onPointerCancel: release,
      onLostPointerCapture: release,
      onContextMenu: (event: { preventDefault: () => void }) => event.preventDefault(),
    };
  }

  const endDrag = () => { dragRef.current = null; };

  return (
    <div className="quest">
      <header className="quest-header">
        <div className="identity">
          <img className="badge" src={photo} alt="" width="40" height="40" />
          <div><strong>{profile.name.toUpperCase()}</strong><small>{profile.title} · {profile.focus}</small></div>
        </div>
        <nav className="header-actions" aria-label="Quick actions">
          <button className="pixel-button" type="button" onClick={openBot} aria-label="Ask my resume"><Bot aria-hidden="true" /><span>Ask me</span></button>
          <button className="pixel-button" type="button" onClick={openMenu} aria-label="Quick view"><BookOpen aria-hidden="true" /><span>Quick view</span></button>
          <a className="pixel-button primary" href={resume} download="Ayush-Raj-Resume.pdf" aria-label="Download resume"><Download aria-hidden="true" /><span>Resume</span></a>
          <a className="pixel-button icon-only" href={`mailto:${profile.email}`} aria-label="Email Ayush"><Mail aria-hidden="true" /></a>
        </nav>
      </header>

      <main className="stage">
        <section className="game-frame" aria-label="Career Quest, a playable resume">
          <div className="hud" aria-hidden="true">
            <span className="hud-world">{hud?.world}</span>
            <span className="hud-stats">
              <span>SKILLS <b>{pad(hud?.skills ?? 0)}/{hud?.totalSkills}</b></span>
              <span>AWARDS <b>{hud?.stars}/{hud?.totalStars}</b></span>
              <span>BUGS <b>{pad(hud?.bugs ?? 0)}</b></span>
              {hud?.boosted && <span className="boost">GPU BOOST!</span>}
            </span>
          </div>
          <button className="sound-toggle" type="button" onClick={toggleSound} aria-pressed={soundOn} aria-label={soundOn ? 'Turn sound off' : 'Turn sound on'} title={soundOn ? 'Sound on' : 'Sound off'}>
            {soundOn ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
          </button>
          <div
            className="viewport"
            onWheel={(event) => { if (shaft) gameRef.current?.scrollShaft(event.deltaY * 0.6); }}
            onPointerDown={(event) => { if (shaft) dragRef.current = event.clientY; }}
            onPointerMove={(event) => {
              if (dragRef.current === null) return;
              gameRef.current?.scrollShaft(dragRef.current - event.clientY);
              dragRef.current = event.clientY;
            }}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onPointerLeave={endDrag}
          >
            <canvas ref={canvasRef} role="img" aria-label="Pixel-art side-scrolling level of Ayush's career. Use Quick view for a text version." />
            {shaft && <ShaftWall room={shaft.room} attach={(element) => gameRef.current?.attachWall(element)} />}
            {shaft && <button className="pixel-button small shaft-exit" type="button" onClick={leaveShaft}><LogOut aria-hidden="true" /><span>Exit</span></button>}
            {!started && (
              <div className="start-screen">
                <div className="start-layout">
                  <img className="start-photo" src={photo} alt="Ayush Raj" width="168" height="168" />
                  <div className="start-copy">
                    <h1>{profile.name.toUpperCase()}</h1>
                    <p className="start-role">{profile.title} <span>|</span> {profile.focus}</p>
                    <p className="start-tagline">{profile.tagline}</p>
                    <p className="start-description">{profile.description}</p>
                    <div className="start-game">
                      <p className="start-kicker">▶ PLAY MY RESUME: CAREER QUEST</p>
                      <p className="start-howto">← → move · ↑ jump · ↓ enter the glowing pipes</p>
                      <div className="start-actions">
                        <button className="pixel-button primary large" type="button" onClick={startGame}>PRESS START</button>
                        <button className="pixel-button" type="button" onClick={openMenu}><BookOpen aria-hidden="true" />Quick view</button>
                        <button className="pixel-button" type="button" onClick={openBot}><Bot aria-hidden="true" />Ask me</button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            {started && pipeRoom && !overlay && !shaft && <div className="pipe-hint">↓ ENTER {overlayTitles[pipeRoom].title.toUpperCase()}</div>}
            {toast && <div className="toast" key={toast.id} role="status">{toast.text}</div>}
          </div>
        </section>

        <div className="touch-controls" aria-label="Game controls">
          <div className="pad-group">
            <button className="pad-button" type="button" aria-label={shaft ? 'Swing left' : 'Walk left'} {...bind('left')}><ArrowLeft aria-hidden="true" /></button>
            <button className="pad-button" type="button" aria-label={shaft ? 'Swing right' : 'Walk right'} {...bind('right')}><ArrowRight aria-hidden="true" /></button>
          </div>
          <div className="pad-group">
            <button className={`pad-button enter${pipeRoom && !shaft ? ' ready' : ''}`} type="button" aria-label={shaft ? 'Climb down' : 'Enter pipe'} {...bind('down')}><ArrowDown aria-hidden="true" /><span>{shaft ? 'DOWN' : 'ENTER'}</span></button>
            <button className="pad-button jump" type="button" aria-label={shaft ? 'Climb up' : 'Jump'} {...bind('jump')}><ArrowUp aria-hidden="true" /><span>{shaft ? 'UP' : 'JUMP'}</span></button>
          </div>
        </div>
        <p className="keyboard-hint">← → MOVE · SPACE JUMP · ↓ ENTER PIPES &amp; CLIMB · PREFER READING? <button type="button" onClick={openMenu}>QUICK VIEW</button></p>
      </main>

      <dialog ref={menuRef} className="pixel-dialog menu-dialog" aria-labelledby="menu-title" onCancel={(event) => { event.preventDefault(); closeMenu(); }}>
        <header className="dialog-header">
          <div><span>QUICK VIEW</span><h2 id="menu-title">Read it all</h2></div>
          <button className="icon-button" type="button" onClick={closeMenu} aria-label="Close quick view"><X aria-hidden="true" /></button>
        </header>
        <div className="dialog-body menu-list">
          {menuItems.map((item) => (
            <button key={item.id} type="button" className="menu-item" onClick={() => chooseRoom(item.id)}>
              <strong>{item.label}</strong><small>{item.note}</small><ArrowRight aria-hidden="true" />
            </button>
          ))}
        </div>
      </dialog>

      <dialog ref={botRef} className="pixel-dialog bot-dialog" aria-labelledby="bot-title" onCancel={(event) => { event.preventDefault(); closeBot(); }}>
        <header className="dialog-header">
          <div><span>AI ASSISTANT · RESUME ONLY</span><h2 id="bot-title">Ask me anything</h2></div>
          <button className="icon-button" type="button" onClick={closeBot} aria-label="Close chat"><X aria-hidden="true" /></button>
        </header>
        {botOpened && <ResumeBot photo={photo} resume={resume} />}
      </dialog>

      <dialog ref={roomRef} className="pixel-dialog" aria-labelledby="room-title" onCancel={(event) => { event.preventDefault(); closeRoom(); }}>
        {overlay && (
          <>
            <header className="dialog-header">
              <div><span>{overlayTitles[overlay].kicker}</span><h2 id="room-title">{overlay === 'finale' && !finished ? 'Get in touch' : overlayTitles[overlay].title}</h2></div>
              <button className="icon-button" type="button" onClick={closeRoom} aria-label="Close"><X aria-hidden="true" /></button>
            </header>
            <div className="dialog-body"><RoomContent overlay={overlay} hud={finished ? hud : null} resume={resume} /></div>
            <footer className="dialog-footer">
              {overlay === 'finale' && finished ? (
                <>
                  <button className="pixel-button" type="button" onClick={closeRoom}>Keep exploring</button>
                  <button className="pixel-button primary" type="button" onClick={playAgain}><RotateCcw aria-hidden="true" /> Play again</button>
                </>
              ) : overlay === 'finale' && !started ? (
                <>
                  <button className="pixel-button" type="button" onClick={closeRoom}>Close</button>
                  <button className="pixel-button primary" type="button" onClick={playAgain}><RotateCcw aria-hidden="true" /> Play the game</button>
                </>
              ) : (
                <button className="pixel-button primary" type="button" onClick={closeRoom}>{started ? 'Back to the game' : 'Close'}</button>
              )}
            </footer>
          </>
        )}
      </dialog>
    </div>
  );
}
