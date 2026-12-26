import { WebWorkerMLCEngineHandler } from '@mlc-ai/web-llm';

// Runs inference off the main thread so the game and chat UI stay responsive.
const handler = new WebWorkerMLCEngineHandler();
self.onmessage = (message: MessageEvent) => handler.onmessage(message);
