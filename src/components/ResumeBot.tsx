import { Fragment, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Cpu, Download, Send } from 'lucide-react';
import type { InitProgressReport } from '@mlc-ai/web-llm';
import { LOCAL_MODEL, detectBackend, loadLocal, streamAnswer, type Backend } from '../bot/assistant';
import { MAX_QUESTION, type ChatTurn } from '../data/resumePrompt';
import { profile } from '../data/resume';

type Message = ChatTurn & { id: number; failed?: boolean };
type Status = 'checking' | 'intro' | 'loading' | 'ready' | 'unsupported';

const first = profile.name.split(' ')[0];
const suggestions = [
  "What's his current role?",
  'What GenAI work has he done?',
  'Summarize his experience',
  'Has he worked with AWS?',
  'What awards has he won?',
  'Does he know Java?',
];

function inline(text: string) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, index) =>
    part.startsWith('**') && part.endsWith('**') ? <b key={index}>{part.slice(2, -2)}</b> : <Fragment key={index}>{part}</Fragment>,
  );
}

// Renders the model's light markdown (paragraphs, bullets, bold) as React nodes, never as HTML.
function Rich({ text }: { text: string }) {
  const blocks: ReactNode[] = [];
  let items: string[] = [];
  const flush = () => {
    if (items.length) blocks.push(<ul key={blocks.length}>{items.map((item, index) => <li key={index}>{inline(item)}</li>)}</ul>);
    items = [];
  };
  for (const line of text.split('\n')) {
    const trimmed = line.trim();
    const bullet = trimmed.match(/^(?:[-*•]|\d+[.)])\s+(.*)$/);
    if (bullet) items.push(bullet[1]);
    else {
      flush();
      if (trimmed) blocks.push(<p key={blocks.length}>{inline(trimmed.replace(/^#+\s*/, ''))}</p>);
    }
  }
  flush();
  return <>{blocks}</>;
}

export function ResumeBot({ photo, resume }: { photo: string; resume: string }) {
  const [backend, setBackend] = useState<Backend | null>(null);
  const [status, setStatus] = useState<Status>('checking');
  const [progress, setProgress] = useState({ value: 0, text: '' });
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);
  const nextId = useRef(1);

  useEffect(() => {
    let live = true;
    detectBackend().then((found) => {
      if (!live) return;
      setBackend(found);
      if (found.kind === 'remote') setStatus('ready');
      else if (found.kind === 'none') setStatus('unsupported');
      else if (found.cached) start(found);
      else setStatus('intro');
    });
    return () => { live = false; };
  }, []);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [messages, status, progress]);

  function start(target: Backend | null = backend) {
    if (target?.kind !== 'local') return;
    setStatus('loading');
    loadLocal(target.model, (report: InitProgressReport) => setProgress({ value: report.progress, text: report.text }))
      .then(() => setStatus('ready'))
      .catch((error: unknown) => {
        setStatus('intro');
        setProgress({ value: 0, text: `Couldn't load the model: ${error instanceof Error ? error.message : String(error)}` });
      });
  }

  async function ask(question: string) {
    const text = question.trim().slice(0, MAX_QUESTION);
    if (!text || busy || status !== 'ready' || !backend) return;
    const history: ChatTurn[] = [...messages.filter((message) => !message.failed), { role: 'user', content: text }];
    const replyId = nextId.current + 1;
    setMessages((list) => [...list, { id: nextId.current, role: 'user', content: text }, { id: replyId, role: 'assistant', content: '' }]);
    nextId.current += 2;
    setDraft('');
    setBusy(true);
    const update = (change: (message: Message) => Message) => setMessages((list) => list.map((message) => (message.id === replyId ? change(message) : message)));
    try {
      await streamAnswer(backend, history, (token) => update((message) => ({ ...message, content: message.content + token })));
    } catch {
      update(() => ({ id: replyId, role: 'assistant', content: `Sorry, the assistant hit a problem. Please try again, or reach ${first} at ${profile.email}.`, failed: true }));
    } finally {
      setBusy(false);
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    ask(draft);
  }

  const asked = new Set(messages.filter((message) => message.role === 'user').map((message) => message.content));
  const ideas = status === 'ready' ? suggestions.filter((idea) => !asked.has(idea)) : [];
  const engineLabel = backend?.kind === 'remote' ? 'Llama 3.1 8B · Cloudflare Workers AI' : `${LOCAL_MODEL.name} · running on your device`;

  return (
    <div className="bot">
      <div className="bot-log" ref={logRef} aria-live="polite">
        <div className="bot-row from-bot">
          <img className="bot-avatar" src={photo} alt="" width="32" height="32" />
          <div className="bot-bubble">
            <p>Hi! I'm an AI assistant that has read only {first}'s resume. Ask me about his roles, GenAI work, skills, awards or education. If something isn't on the resume, I'll say so instead of guessing.</p>
          </div>
        </div>

        {status === 'checking' && <p className="bot-status">Checking what your device supports…</p>}

        {(status === 'intro' || status === 'loading') && (
          <div className="bot-card">
            <Cpu aria-hidden="true" />
            <div>
              <h3>Run the AI on your device</h3>
              <p>
                This chat runs <b>{LOCAL_MODEL.name}</b> (open weights from Hugging Face) right in your browser with WebGPU. There's no server, and nothing you type leaves your device.
                The first load downloads about <b>{LOCAL_MODEL.size}</b>, which is then cached.
              </p>
              {status === 'loading' ? (
                <div className="bot-progress" role="progressbar" aria-label="Loading the AI model" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress.value * 100)}>
                  <span style={{ width: `${Math.max(3, progress.value * 100)}%` }} />
                </div>
              ) : (
                <button className="pixel-button primary" type="button" onClick={() => start()}><Download aria-hidden="true" />Load AI ({LOCAL_MODEL.size})</button>
              )}
              {progress.text && <small>{progress.text}</small>}
            </div>
          </div>
        )}

        {status === 'unsupported' && (
          <div className="bot-card">
            <Cpu aria-hidden="true" />
            <div>
              <h3>Your browser can't run the AI</h3>
              <p>The assistant runs a language model on your device, which needs WebGPU (desktop Chrome or Edge, or recent Chrome on Android). You can still read everything in Quick view or the resume.</p>
              <a className="pixel-button primary" href={resume} download="Ayush-Raj-Resume.pdf"><Download aria-hidden="true" />Download resume</a>
            </div>
          </div>
        )}

        {messages.map((message) => (
          <div className={`bot-row from-${message.role === 'user' ? 'user' : 'bot'}`} key={message.id}>
            {message.role === 'assistant' && <img className="bot-avatar" src={photo} alt="" width="32" height="32" />}
            {message.role === 'assistant' && !message.content ? (
              <div className="bot-bubble typing" aria-label="Thinking"><span /><span /><span /></div>
            ) : (
              <div className="bot-bubble">{message.role === 'assistant' ? <Rich text={message.content} /> : <p>{message.content}</p>}</div>
            )}
          </div>
        ))}
      </div>

      {ideas.length > 0 && (
        <div className="bot-ideas" aria-label="Suggested questions">
          {ideas.map((idea) => <button key={idea} type="button" onClick={() => ask(idea)} disabled={busy}>{idea}</button>)}
        </div>
      )}
      <form className="bot-form" onSubmit={submit}>
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={status === 'ready' ? `Ask about ${first}'s experience…` : 'Load the AI to start chatting'}
          aria-label="Your question"
          maxLength={MAX_QUESTION}
          autoComplete="off"
          enterKeyHint="send"
          disabled={status !== 'ready'}
        />
        <button className="pixel-button primary icon-only" type="submit" aria-label="Send" disabled={!draft.trim() || busy || status !== 'ready'}><Send aria-hidden="true" /></button>
      </form>
      {status === 'ready' && <p className="bot-note">{engineLabel}. It only knows the resume, but AI can still make mistakes.</p>}
    </div>
  );
}
