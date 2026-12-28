import type { InitProgressReport, MLCEngineInterface } from '@mlc-ai/web-llm';
import { buildMessages, offTopic, type ChatTurn } from '../data/resumePrompt';

// Free Cloudflare Worker (worker/). Public by design: it only answers the portfolio's origin. Set VITE_BOT_API to '' to use the in-browser model instead.
export const remoteUrl = ((import.meta.env.VITE_BOT_API as string | undefined) ?? 'https://ayush-resume-assistant.ayu-agent.workers.dev').trim();

// 3B scored 14/15 on the held-out eval vs 9-11/15 for 1.5B, which ignored refusal rules.
export const LOCAL_MODEL = { name: 'Qwen2.5 3B Instruct', size: '~1.6 GB', f16: 'Qwen2.5-3B-Instruct-q4f16_1-MLC', f32: 'Qwen2.5-3B-Instruct-q4f32_1-MLC' };

type GpuAdapter = { features: Set<string> };
type Gpu = { requestAdapter: () => Promise<GpuAdapter | null> };

export type Backend = { kind: 'remote' } | { kind: 'local'; model: string; cached: boolean } | { kind: 'none' };

export async function detectBackend(): Promise<Backend> {
  if (remoteUrl) return { kind: 'remote' };
  const gpu = (navigator as Navigator & { gpu?: Gpu }).gpu;
  const adapter = await gpu?.requestAdapter().catch(() => null);
  if (!adapter) return { kind: 'none' };
  const model = adapter.features.has('shader-f16') ? LOCAL_MODEL.f16 : LOCAL_MODEL.f32;
  const { hasModelInCache } = await import('@mlc-ai/web-llm');
  const cached = await hasModelInCache(model).catch(() => false);
  return { kind: 'local', model, cached };
}

let engine: Promise<MLCEngineInterface> | null = null;

export function loadLocal(model: string, onProgress: (report: InitProgressReport) => void) {
  engine ??= import('@mlc-ai/web-llm').then(({ CreateWebWorkerMLCEngine }) =>
    CreateWebWorkerMLCEngine(new Worker(new URL('./llm.worker.ts', import.meta.url), { type: 'module' }), model, { initProgressCallback: onProgress }),
  );
  engine.catch(() => { engine = null; });
  return engine;
}

async function streamLocal(history: ChatTurn[], onToken: (text: string) => void, signal: AbortSignal) {
  const llm = await engine!;
  signal.addEventListener('abort', () => llm.interruptGenerate());
  const chunks = await llm.chat.completions.create({ messages: buildMessages(history), stream: true, temperature: 0.1, top_p: 0.9, max_tokens: 220 });
  for await (const chunk of chunks) onToken(chunk.choices[0]?.delta.content ?? '');
}

async function streamRemote(history: ChatTurn[], onToken: (text: string) => void, signal: AbortSignal) {
  const response = await fetch(remoteUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages: history.slice(-4) }),
    signal,
  });
  if (!response.ok || !response.body) throw new Error(`Assistant server returned ${response.status}`);
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += value;
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';
    for (const line of lines) {
      const data = line.startsWith('data:') ? line.slice(5).trim() : '';
      if (!data || data === '[DONE]') continue;
      try {
        const text = (JSON.parse(data) as { response?: string }).response;
        if (text) onToken(text);
      } catch {
        // Ignore keep-alive or partial lines.
      }
    }
  }
}

// Small models can be talked into reciting their instructions; stop as soon as a reply starts doing that.
const promptEcho = /RESUME:|"""|\bRules:|system prompt|You are the resume assistant/i;

export async function streamAnswer(backend: Backend, history: ChatTurn[], onText: (text: string) => void) {
  const controller = new AbortController();
  let text = '';
  const onToken = (token: string) => {
    if (controller.signal.aborted) return;
    text += token;
    if (promptEcho.test(text)) {
      controller.abort();
      onText(offTopic);
    } else {
      onText(text);
    }
  };
  try {
    await (backend.kind === 'remote' ? streamRemote(history, onToken, controller.signal) : streamLocal(history, onToken, controller.signal));
  } catch (error) {
    if (!controller.signal.aborted) throw error;
  }
}
