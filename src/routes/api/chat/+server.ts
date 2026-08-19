import { error, json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

const OPENROUTER_BASE = 'https://openrouter.ai/api/v1';
const OPENROUTER_KEY = process.env.OPENROUTER_API_KEY || '';

const NVIDIA_BASE = 'https://integrate.api.nvidia.com/v1';
const NVIDIA_KEY = process.env.NVIDIA_API_KEY || '';

const DEFAULT_MODEL = 'owl-alpha';
const NVIDIA_DEFAULT_MODEL = 'nvidia/llama-3.1-nemotron-70b-instruct';

const ALLOWED_MODELS = new Set([
	'owl-alpha',
	'openai/gpt-4o-mini',
	'openai/gpt-4o',
	'anthropic/claude-3.5-sonnet',
	'google/gemini-pro',
	'openai/o3-mini',
	'deepseek/deepseek-chat',
]);

const NVIDIA_MODELS = new Set([
	'nvidia/llama-3.1-nemotron-70b-instruct',
	'nvidia/llama-3.1-nemotron-8b-instruct',
	'meta/llama-3.1-8b-instruct',
	'meta/llama-3.1-70b-instruct',
	'mistralai/mistral-7b-instruct-v0.3',
	'mistralai/mixtral-8x22b-instruct-v0.1',
	'google/gemma-2-2b-it',
	'microsoft/phi-3-mini-4k-instruct',
]);

const MAX_MESSAGES = 50;
const MAX_CONTENT_LENGTH = 10000;
const MAX_TOTAL_LENGTH = 50000;

const VALID_ROLES = new Set(['system', 'user', 'assistant', 'tool']);

const RATE_LIMIT_WINDOW_MS = 60000;
const RATE_LIMIT_MAX = 30;
const ipHits = new Map<string, { count: number; resetAt: number }>();

const PII_PATTERNS = [
	/\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/g,
	/\b[\w.-]+@[\w.-]+\.\w+\b/g,
	/\b(?:\+?\d{1,3}[-.\s]?)?\(?\d{1,4}\)?[-.\s]?\d{1,4}[-.\s]?\d{1,9}\b/g,
];

function getClientIP(request: Request): string {
	return request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
		|| request.headers.get('x-real-ip') || 'unknown';
}

function checkRateLimit(ip: string): void {
	const now = Date.now();
	const entry = ipHits.get(ip);
	if (!entry || now > entry.resetAt) {
		ipHits.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
		return;
	}
	if (entry.count >= RATE_LIMIT_MAX) {
		throw error(429, `Rate limit exceeded. Max ${RATE_LIMIT_MAX} requests per minute.`);
	}
	entry.count++;
}

function stripPII(text: string): string {
	let cleaned = text;
	for (const pattern of PII_PATTERNS) {
		cleaned = cleaned.replace(pattern, '[REDACTED]');
	}
	return cleaned;
}

function validateMessages(raw: unknown, origin: string): Record<string, unknown>[] {
	if (!Array.isArray(raw) || raw.length === 0) {
		throw error(400, 'Messages must be a non-empty array');
	}
	if (raw.length > MAX_MESSAGES) {
		throw error(400, `Too many messages. Max: ${MAX_MESSAGES}`);
	}

	let totalLen = 0;
	for (const msg of raw) {
		if (!msg || typeof msg !== 'object') {
			throw error(400, 'Invalid message: must be an object');
		}
		const { role, content } = msg as Record<string, unknown>;
		if (typeof role !== 'string' || !VALID_ROLES.has(role)) {
			throw error(400, `Invalid role: ${role}. Must be one of: system, user, assistant, tool`);
		}
		if (role !== 'tool' && role !== 'assistant') {
			if (typeof content !== 'string') {
				throw error(400, 'Message content must be a string');
			}
			if (content.length > MAX_CONTENT_LENGTH) {
				throw error(400, `Message content too long. Max: ${MAX_CONTENT_LENGTH} chars`);
			}
			totalLen += content.length;
		}
	}
	if (totalLen > MAX_TOTAL_LENGTH) {
		throw error(400, `Total content too long. Max: ${MAX_TOTAL_LENGTH} chars`);
	}

	return raw.map((m) => {
		const msg = m as Record<string, unknown>;
		if (msg.role === 'user' && typeof msg.content === 'string') {
			msg.content = (typeof msg.content === 'string' ? msg.content : String(msg.content || '')).replace(/<[^>]*>/g, '');
			msg.content = stripPII(msg.content as string);
		}
		return msg;
	});
}

async function chatRequest(
	provider: 'openrouter' | 'nvidia',
	requestBody: Record<string, unknown>,
	stream: boolean,
) {
	if (provider === 'openrouter') {
		if (!OPENROUTER_KEY) {
			throw error(500, 'OpenRouter API key not configured on server.');
		}
		const res = await fetch(`${OPENROUTER_BASE}/chat/completions`, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				Authorization: `Bearer ${OPENROUTER_KEY}`,
			},
			body: JSON.stringify(requestBody),
		});
		if (!res.ok) {
			const err = await res.text();
			throw error(res.status, `OpenRouter ${res.status}: ${err}`);
		}
		return res;
	}

	if (!NVIDIA_KEY) {
		throw error(500, 'NVIDIA API key not configured on server.');
	}

	// NVIDIA NIM uses OpenAI-compatible format
	const res = await fetch(`${NVIDIA_BASE}/chat/completions`, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
			Authorization: `Bearer ${NVIDIA_KEY}`,
		},
		body: JSON.stringify(requestBody),
	});
	if (!res.ok) {
		const err = await res.text();
		throw error(res.status, `NVIDIA ${res.status}: ${err}`);
	}
	return res;
}

export const POST: RequestHandler = async ({ request }) => {
	const origin = request.headers.get('origin') || '';
	const host = request.headers.get('host') || '';
	const allowedOrigins = [host, 'localhost:5173', 'localhost:3000', 'tidy-sandpiper-743.convex.site'];
	const isAllowedOrigin = allowedOrigins.some(a => origin.includes(a) || origin.endsWith('.vercel.app'));
	if (origin && !isAllowedOrigin && !origin.startsWith('http://localhost')) {
		throw error(403, 'Forbidden origin');
	}

	const clientIP = getClientIP(request);
	checkRateLimit(clientIP);

	const body = await request.json();
	const { messages: rawMessages, stream, model, temperature, max_tokens, tools, tool_choice } = body;

	const provider: 'openrouter' | 'nvidia' = body.provider === 'nvidia' ? 'nvidia' : 'openrouter';

	const messages = validateMessages(rawMessages, origin);

	const resolvedModel = (() => {
		if (typeof model === 'string') {
			if (provider === 'nvidia' && NVIDIA_MODELS.has(model)) return model;
			if (provider === 'openrouter' && ALLOWED_MODELS.has(model)) return model;
		}
		return provider === 'nvidia' ? NVIDIA_DEFAULT_MODEL : DEFAULT_MODEL;
	})();

	const requestBody: Record<string, unknown> = {
		model: resolvedModel,
		temperature: typeof temperature === 'number'
			? Math.max(0, Math.min(2, temperature))
			: 0.7,
		max_tokens: typeof max_tokens === 'number'
			? Math.max(64, Math.min(8192, max_tokens))
			: 1500,
		messages,
	};

	if (Array.isArray(tools) && tools.length > 0) {
		requestBody.tools = tools.slice(0, 20);
		if (tool_choice) requestBody.tool_choice = tool_choice;
	}

	if (stream) {
		requestBody.stream = true;
		const res = await chatRequest(provider, requestBody, true);
		return new Response(res.body, {
			headers: {
				'Content-Type': 'text/event-stream',
				'Cache-Control': 'no-cache',
				Connection: 'keep-alive',
			},
		});
	}

	const res = await chatRequest(provider, requestBody, false);
	const data = await res.json();
	return json(data);
};
