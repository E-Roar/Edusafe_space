export interface OpenRouterMessage {
	role: 'system' | 'user' | 'assistant' | 'tool';
	content: string;
	tool_calls?: Array<{
		id: string;
		type: string;
		function: { name: string; arguments: string };
	}>;
	tool_call_id?: string;
}

export interface OpenRouterConfig {
	model?: string;
	temperature?: number;
	max_tokens?: number;
	tools?: Array<Record<string, unknown>>;
	tool_choice?: 'auto' | 'none' | { type: 'function'; function: { name: string } };
	provider?: 'openrouter' | 'nvidia';
}

const DEFAULT_CONFIG: OpenRouterConfig = {
	model: 'owl-alpha',
	temperature: 0.7,
	max_tokens: 1500,
};

export async function chat(
	messages: OpenRouterMessage[],
	config: OpenRouterConfig = {},
) {
	const origin = typeof window !== 'undefined' ? window.location.origin : '';

	const res = await fetch(`${origin}/api/chat`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ ...DEFAULT_CONFIG, ...config, messages }),
	});

	if (!res.ok) {
		const err = await res.json().catch(() => ({ error: res.statusText }));
		return { error: err.error || `Server ${res.status}` };
	}

	return await res.json();
}

export interface ToolCallDelta {
	index: number;
	id?: string;
	type?: string;
	function?: { name?: string; arguments?: string };
}

export interface StreamEvent {
	type: 'content' | 'tool_call' | 'done' | 'error';
	content?: string;
	tool_calls?: ToolCallDelta[];
	error?: string;
}

export async function chatStream(
	messages: OpenRouterMessage[],
	onEvent: (event: StreamEvent) => void,
	config: OpenRouterConfig = {},
	signal?: AbortSignal
) {
	const origin = typeof window !== 'undefined' ? window.location.origin : '';

	const res = await fetch(`${origin}/api/chat`, {
		method: 'POST',
		signal,
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ ...DEFAULT_CONFIG, ...config, stream: true, messages }),
	});

	if (!res.ok) {
		const err = await res.json().catch(() => ({ error: res.statusText }));
		onEvent({ type: 'error', error: err.error || res.status });
		return;
	}

	const reader = res.body?.getReader();
	if (!reader) return;

	const decoder = new TextDecoder();
	let buffer = '';

	while (true) {
		const { done, value } = await reader.read();
		if (done) break;

		buffer += decoder.decode(value, { stream: true });
		const lines = buffer.split('\n');
		buffer = lines.pop() || '';

		for (const line of lines) {
			const trimmed = line.trim();
			if (!trimmed || !trimmed.startsWith('data: ')) continue;
			const data = trimmed.slice(6);
			if (data === '[DONE]') {
				onEvent({ type: 'done' });
				return;
			}
			try {
				const parsed = JSON.parse(data);
				const delta = parsed.choices?.[0]?.delta;
				if (!delta) continue;

				if (delta.content) {
					onEvent({ type: 'content', content: delta.content });
				}
				if (delta.tool_calls) {
					onEvent({ type: 'tool_call', tool_calls: delta.tool_calls });
				}
			} catch { }
		}
	}

	onEvent({ type: 'done' });
}
