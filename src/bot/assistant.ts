import type { InitProgressReport, MLCEngineInterface } from '@mlc-ai/web-llm';
import { buildMessages, type ChatTurn } from '../data/resumePrompt';

// Optional free server (Cloudflare Worker + Workers AI). When unset, the model runs in the visitor's browser.
export const remoteUrl = ((import.meta.env.VITE_BOT_API as string | undefined) ?? '').trim();

export const LOCAL_MODEL = { name: 'Qwen2.5 1.5B Instruct', size: '~1 GB', f16: 'Qwen2.5-1.5B-Instruct-q4f16_1-MLC', f32: 'Qwen2.5-1.5B-Instruct-q4f32_1-MLC' };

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

async function streamLocal(history: ChatTurn[], onToken: (text: string) => void) {
  const llm = await engine!;
  const chunks = await llm.chat.completions.create({ messages: buildMessages(history), stream: true, temperature: 0.2, top_p: 0.9, max_tokens: 320 });
  for await (const chunk of chunks) onToken(chunk.choices[0]?.delta.content ?? '');
}

async function streamRemote(history: ChatTurn[], onToken: (text: string) => void) {
  const response = await fetch(remoteUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages: history.slice(-4) }),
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

export function streamAnswer(backend: Backend, history: ChatTurn[], onToken: (text: string) => void) {
  return backend.kind === 'remote' ? streamRemote(history, onToken) : streamLocal(history, onToken);
}
