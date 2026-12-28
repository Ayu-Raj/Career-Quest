import { MAX_QUESTION, buildMessages, type ChatTurn } from '../src/data/resumePrompt';

type Env = {
  AI: { run: (model: string, input: Record<string, unknown>) => Promise<unknown> };
  MODEL: string;
  ALLOWED_ORIGINS: string;
};

const MAX_TURNS = 8;
const MAX_BODY = 12_000;

const isTurn = (value: unknown): value is ChatTurn =>
  typeof value === 'object' &&
  value !== null &&
  ((value as ChatTurn).role === 'user' || (value as ChatTurn).role === 'assistant') &&
  typeof (value as ChatTurn).content === 'string';

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const origin = request.headers.get('Origin') ?? '';
    const allowed = env.ALLOWED_ORIGINS.split(',').map((item) => item.trim());
    // Only the portfolio may call this from a browser; the system prompt is added here, so callers can't change it.
    if (!allowed.includes(origin)) return new Response('Forbidden', { status: 403 });

    const cors = {
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Max-Age': '86400',
      Vary: 'Origin',
    };
    const reply = (status: number, text: string) => new Response(text, { status, headers: cors });

    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (request.method !== 'POST') return reply(405, 'Method not allowed');

    const raw = await request.text();
    if (raw.length > MAX_BODY) return reply(413, 'Too large');
    let messages: unknown;
    try {
      messages = (JSON.parse(raw) as { messages?: unknown }).messages;
    } catch {
      return reply(400, 'Invalid JSON');
    }
    if (!Array.isArray(messages) || !messages.length || messages.length > MAX_TURNS || !messages.every(isTurn)) return reply(400, 'Invalid messages');
    const last = messages[messages.length - 1];
    if (last.role !== 'user' || !last.content.trim() || last.content.length > MAX_QUESTION) return reply(400, 'Invalid question');

    try {
      const stream = await env.AI.run(env.MODEL, { messages: buildMessages(messages), stream: true, max_tokens: 220, temperature: 0.1 });
      return new Response(stream as ReadableStream, { headers: { ...cors, 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store' } });
    } catch (error) {
      // Most often the free daily allowance is used up; it resets at 00:00 UTC.
      console.error(error);
      return reply(503, 'Assistant unavailable');
    }
  },
};
