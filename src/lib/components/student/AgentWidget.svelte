<script lang="ts">
	import { client } from '$lib/convex';
	import { api } from '../../../../convex/_generated/api';
	import { browser } from '$app/environment';
	import { goto } from '$app/navigation';
	import { tick } from 'svelte';
	import { chatStream, type StreamEvent, type OpenRouterMessage } from '$lib/services/openrouter';
	import { executeTool, TOOL_DEFINITIONS, type ToolCall } from '$lib/services/agent-tools';

	let {
		enrollmentId = '',
		agentInstanceId = '',
		courseTitle = '',
		lessonTitle = '',
		lessonContent = '',
		agentPersonality = 'friendly' as 'formal' | 'friendly' | 'encouraging' | 'challenging',
		teachingStyle = 'socratic' as 'socratic' | 'direct' | 'example-first',
		knowledgeBoundaries = [] as string[],
		systemPrompt = '',
		userName = 'Student',
		spaceManifest = null as any,
		spaceSkills = [] as any[],
		progressPercent = 0,
		recentBadges = [] as string[],
		provider = 'openrouter' as 'openrouter' | 'nvidia',
		userId = '',
	} = $props();

	let messages = $state<Array<{ role: string; content: string; tool_calls?: ToolCall[]; tool_call_id?: string }>>([]);
	let messagesLoaded = $state(false);
	let input = $state('');
	let thinking = $state(false);
	let expanded = $state(false);
	let abortController: AbortController | null = null;
	let toolFeedback = $state<string>('');
	let errorMsg = $state<string>('');

	let chatContainer = $state<HTMLDivElement | null>(null);

	let isMobile = $state(false);

	const STORAGE_KEY = 'edusafe_chat_history';
	const DRAG_KEY = 'edusafe_chat_pos';

	let posRight = $state(24);
	let posBottom = $state(24);
	let dragState: { startX: number; startY: number; startRight: number; startBottom: number } | null = null;

	function loadPosition() {
		if (!browser) return;
		try {
			const raw = localStorage.getItem(DRAG_KEY);
			if (raw) {
				const p = JSON.parse(raw);
				if (typeof p.r === 'number' && typeof p.b === 'number') {
					posRight = p.r;
					posBottom = p.b;
				}
			}
		} catch {}
	}

	function savePosition() {
		if (!browser) return;
		try { localStorage.setItem(DRAG_KEY, JSON.stringify({ r: posRight, b: posBottom })); } catch {}
	}

	function handleDragStart(e: MouseEvent | TouchEvent) {
		if (isMobile) return;
		e.preventDefault();
		const pos = 'touches' in e ? e.touches[0] : e;
		dragState = { startX: pos.clientX, startY: pos.clientY, startRight: posRight, startBottom: posBottom };

		function onMove(ev: MouseEvent | TouchEvent) {
			if (!dragState) return;
			const p = 'touches' in ev ? ev.touches[0] : ev;
			const dx = dragState.startX - p.clientX;
			const dy = dragState.startY - p.clientY;
			posRight = Math.max(4, Math.min(window.innerWidth - 100, dragState.startRight + dx));
			posBottom = Math.max(4, Math.min(window.innerHeight - 200, dragState.startBottom + dy));
		}

		function onUp() {
			dragState = null;
			savePosition();
			window.removeEventListener('mousemove', onMove);
			window.removeEventListener('mouseup', onUp);
			window.removeEventListener('touchmove', onMove);
			window.removeEventListener('touchend', onUp);
		}

		window.addEventListener('mousemove', onMove);
		window.addEventListener('mouseup', onUp);
		window.addEventListener('touchmove', onMove, { passive: false });
		window.addEventListener('touchend', onUp);
	}

	// ─── Convex chat session state ──────────────────────────
	let chatSessionId = $state<string | null>(null);
	let chatSessions = $state<Array<{ _id: string; title: string; message_count: number; last_message_at: number }>>([]);
	let showSessions = $state(false);
	let saving = $state(false);

	function convexRole(r: string): string {
		if (r === 'user') return 'student';
		if (r === 'system') return 'tool';
		return r;
	}

	function widgetRole(r: string): string {
		if (r === 'student') return 'user';
		if (r === 'tool') return 'system';
		return r;
	}

	function toConvexMessages(msgs: typeof messages): Array<{ role: string; content: string; created_at: number }> {
		return msgs
			.filter(m => m.role !== 'system' || m.tool_call_id)
			.map(m => ({
				role: convexRole(m.role),
				content: m.content,
				created_at: Date.now(),
			}));
	}

	function sessionTitle(msgs: typeof messages): string {
		const firstUser = msgs.find(m => m.role === 'user');
		if (firstUser) return firstUser.content.slice(0, 60) + (firstUser.content.length > 60 ? '...' : '');
		return 'New conversation';
	}

	async function ensureSession() {
		if (!userId || saving) return;
		const convexMsgs = toConvexMessages(messages);
		if (convexMsgs.length === 0) return;
		saving = true;
		try {
			if (chatSessionId) {
				await client.mutation(api.mutations.chat_sessions.updateChatSession as any, {
					sessionId: chatSessionId,
					messages: convexMsgs,
				});
			} else {
				const id = await client.mutation(api.mutations.chat_sessions.createChatSession as any, {
					userId,
					title: sessionTitle(messages),
					messages: convexMsgs,
				});
				chatSessionId = id;
			}
		} catch (e) {
			console.warn('Failed to save chat session:', e);
		}
		saving = false;
	}

	async function loadSessionsList() {
		if (!userId) return;
		try {
			const list = await client.query(api.queries.chat_sessions.getRecentChatSessions as any, { userId, limit: 10 });
			chatSessions = list || [];
		} catch {}
	}

	async function switchSession(sessionId: string) {
		if (!userId) return;
		await persistMessages();
		try {
			const session = await client.query(api.queries.chat_sessions.getChatSession as any, { sessionId });
			if (session?.messages) {
				messages = session.messages.map((m: any) => ({
					role: widgetRole(m.role),
					content: m.content,
					tool_call_id: m.role === 'tool' ? '__history__' : undefined,
				}));
				chatSessionId = sessionId;
			}
		} catch {}
		showSessions = false;
	}

	// ─── Chat history load ────────────────────────────────
	async function loadHistory() {
		if (!browser) return;
		if (agentInstanceId) {
			try {
				const data = await client.query(api.queries.agents.getAgentMessages, { agent_instance_id: agentInstanceId as any }).catch(() => null);
				if (data && data.length > 0) {
					messages = data.map((m: any) => ({
						role: m.role === 'student' ? 'user' : m.role,
						content: m.content,
					}));
					messagesLoaded = true;
					return;
				}
			} catch { }
		} else if (userId) {
			await loadSessionsList();
			if (chatSessions.length > 0) {
				const latest = chatSessions[0];
				try {
					const session = await client.query(api.queries.chat_sessions.getChatSession as any, { sessionId: latest._id });
					if (session?.messages?.length) {
						messages = session.messages.map((m: any) => ({
							role: widgetRole(m.role),
							content: m.content,
							tool_call_id: m.role === 'tool' ? '__history__' : undefined,
						}));
						chatSessionId = latest._id;
						messagesLoaded = true;
						return;
					}
				} catch {}
			}
		} else {
			try {
				const raw = localStorage.getItem(STORAGE_KEY);
				if (raw) {
					const parsed = JSON.parse(raw);
					if (Array.isArray(parsed) && parsed.length > 0) {
						messages = parsed;
						messagesLoaded = true;
						return;
					}
				}
			} catch { }
		}
		messages = [{ role: 'agent', content: 'Hello! I\'m your AI assistant. Ask me anything about the platform.' }];
		messagesLoaded = true;
	}

	$effect(() => {
		loadPosition();
		loadHistory();
	});

	// ─── Chat history save ────────────────────────────────
	async function persistMessages() {
		if (!browser) return;
		if (userId) {
			await ensureSession();
		} else {
			try {
				localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-60)));
			} catch { }
		}
	}

	// ─── Auto-scroll on new messages ──────────────────────
	$effect(() => {
		if (chatContainer && expanded) {
			requestAnimationFrame(() => {
				chatContainer!.scrollTop = chatContainer!.scrollHeight;
			});
		}
	});

	// ─── Mobile detection ─────────────────────────────────
	$effect(() => {
		if (browser) {
			isMobile = window.innerWidth < 640;
			const handler = () => isMobile = window.innerWidth < 640;
			window.addEventListener('resize', handler);
			return () => window.removeEventListener('resize', handler);
		}
	});

	// ─── Save on close ────────────────────────────────────
	let prevExpanded = false;
	$effect(() => {
		if (prevExpanded && !expanded && messagesLoaded) {
			persistMessages();
		}
		prevExpanded = expanded;
	});

	// ─── System prompt builder ────────────────────────────
	function buildSystemPrompt(): string {
		if (systemPrompt) return systemPrompt;
		const parts: string[] = [];
		parts.push('You are Atlas, an AI assistant for the EduSafe.Space learning platform.');
		parts.push(`Student name: ${userName}`);
		if (courseTitle) parts.push(`Course: ${courseTitle}`);
		if (lessonTitle) parts.push(`Current lesson: ${lessonTitle}`);
		if (lessonContent) parts.push(`Lesson content (for tutoring):\n${lessonContent.slice(0, 4000)}`);
		if (progressPercent > 0) parts.push(`Student course progress: ${progressPercent}%`);
		if (recentBadges.length > 0) parts.push(`Recently earned badges: ${recentBadges.join(', ')}`);
		parts.push(`Personality: ${agentPersonality}`);
		parts.push(`Teaching method: ${teachingStyle}`);

		if (spaceManifest) {
			parts.push(`Current page: ${spaceManifest.label || 'Platform'}`);
			if (spaceManifest.agent_role) parts.push(`Role: ${spaceManifest.agent_role}`);
			if (spaceManifest.actions?.length > 0) parts.push(`Available actions: ${spaceManifest.actions.join(', ')}`);
			if (spaceManifest.constraints?.length > 0) {
				parts.push('Constraints:\n' + spaceManifest.constraints.map((c: string) => `- ${c}`).join('\n'));
			}
		}

		if (spaceSkills.length > 0) {
			let skillsText = '';
			for (const sk of spaceSkills) {
				const add = `\n- ${sk.content}`;
				if (skillsText.length + add.length > 600) break;
				skillsText += add;
			}
			if (skillsText) parts.push(`Your capabilities:${skillsText}`);
		}

		if (knowledgeBoundaries.length > 0) {
			parts.push('Rules:\n' + knowledgeBoundaries.map((b: string) => `- ${b}`).join('\n'));
		}

		parts.push(
			'You have tools to search platform content (courses, blogs, resources, discussions, certificates) and to navigate.',
			'',
			'Tool rules:',
			'- Use search() first when the student asks about content or information.',
			'- If search returns nothing, say the information is not currently available and suggest what the student can do (browse courses, check later, ask an admin).',
			'- Do NOT mention "knowledge graph", "KG", or internal infrastructure.',
			'- Always explain briefly what you are looking for before using a tool.',
			'- When the student asks about their own data (enrollments, certs), use the appropriate tool.',
			'- If you are uncertain, say so honestly. Never hallucinate data.',
			'- Never ask for passwords, phone numbers, or addresses.',
			'- Keep answers concise and encouraging.',
		);

		return parts.join('\n\n');
	}

	// ─── Send message ─────────────────────────────────────
	async function send() {
		if (!input.trim() || thinking) return;
		errorMsg = '';
		const userMsg = input.trim();
		input = '';
		messages = [...messages, { role: 'user', content: userMsg }];
		thinking = true;
		await runToolLoop();
	}

	// ─── Multi-round tool loop ────────────────────────────
	async function runToolLoop() {
		const MAX_ROUNDS = 3;
		const prompt = buildSystemPrompt();

		let currentMessages = [...messages];

		for (let round = 0; round < MAX_ROUNDS; round++) {
			const apiMessages = buildApiMessages(prompt, currentMessages);
			const tools = TOOL_DEFINITIONS.map(t => ({
				type: 'function',
				function: { name: t.name, description: t.description, parameters: t.parameters },
			}));

			let textAccum = '';
			let toolCallAccums = new Map<number, { id: string; name: string; args: string }>();
			let roundError: string | null = null;

			abortController = new AbortController();

			await chatStream(
				apiMessages,
				(event: StreamEvent) => {
					if (event.type === 'content' && event.content) {
						textAccum += event.content;
						updateMessages(textAccum, undefined);
					}
					if (event.type === 'tool_call' && event.tool_calls) {
						for (const tc of event.tool_calls) {
							let acc = toolCallAccums.get(tc.index) || { id: '', name: '', args: '' };
							if (tc.id) acc.id = tc.id;
							if (tc.function?.name) acc.name = tc.function.name;
							if (tc.function?.arguments) acc.args += tc.function.arguments;
							toolCallAccums.set(tc.index, acc);
						}
						const names = Array.from(toolCallAccums.values()).map(t => t.name).filter(Boolean);
						if (names.length > 0) toolFeedback = 'Searching: ' + names.join(', ') + '...';
					}
					if (event.type === 'error') {
						roundError = event.error || 'Stream error';
						errorMsg = `Error: ${event.error}`;
					}
				},
				{ tools, provider },
				abortController.signal
			);

			toolFeedback = '';
			abortController = null;

			if (roundError) {
				thinking = false;
				return;
			}

			// Sync streamed text into currentMessages so it survives the round
			if (textAccum) {
				const last = currentMessages[currentMessages.length - 1];
				if (last?.role === 'agent' && !last.tool_calls) {
					currentMessages = [...currentMessages.slice(0, -1), { ...last, content: textAccum }];
				} else if (textAccum) {
					currentMessages = [...currentMessages, { role: 'agent', content: textAccum }];
				}
			}

			if (toolCallAccums.size === 0) {
				messages = [...currentMessages];
				await persistMessages();
				thinking = false;
				handlePendingNavigations(currentMessages);
				return;
			}

			const toolCalls: ToolCall[] = Array.from(toolCallAccums.values())
				.filter(t => t.id && t.name)
				.map(t => ({
					id: t.id,
					name: t.name,
					arguments: (() => { try { return JSON.parse(t.args); } catch { return {}; } })(),
				}));

			if (toolCalls.length === 0) {
				thinking = false;
				return;
			}

			// Attach tool_calls to the last agent message (which now has textAccum)
			const lastMsg = currentMessages[currentMessages.length - 1];
			if (lastMsg?.role === 'agent') {
				currentMessages = [...currentMessages.slice(0, -1), { ...lastMsg, tool_calls: toolCalls }];
				messages = [...currentMessages];
			}

			for (const tc of toolCalls) {
				toolFeedback = `Executing: ${tc.name}...`;
				try {
					const result = await executeTool(tc, { userId, enrollmentId });
					currentMessages = [...currentMessages, { role: 'system', content: JSON.stringify(result), tool_call_id: tc.id }];
				} catch (e: any) {
					currentMessages = [...currentMessages, { role: 'system', content: `Error: ${e.message}`, tool_call_id: tc.id }];
				}
				messages = [...currentMessages];
			}

			toolFeedback = '';
		}

		messages = [...currentMessages, { role: 'agent', content: 'I\'ve done my search but couldn\'t find a complete answer. Could you rephrase or check the relevant page directly?' }];
		await persistMessages();
		thinking = false;
		handlePendingNavigations(currentMessages);
	}

	async function handlePendingNavigations(msgs: any[]) {
		const navMsg = msgs.slice().reverse().find((m: any) => m.role === 'system' && m.content && m.content.includes('"navigateTo"'));
		if (navMsg) {
			try {
				const data = JSON.parse(navMsg.content);
				if (data.navigateTo) {
					await tick();
					goto(data.navigateTo);
					expanded = false;
				}
			} catch {}
		}
	}

	function buildApiMessages(prompt: string, msgs: Array<{ role: string; content: string; tool_calls?: ToolCall[]; tool_call_id?: string }>): OpenRouterMessage[] {
		const result: OpenRouterMessage[] = [{ role: 'system', content: prompt }];
		for (const m of msgs) {
			if (m.role === 'agent') {
				const msg: any = { role: 'assistant', content: m.content || null };
				if (m.tool_calls?.length) {
					msg.tool_calls = m.tool_calls.map(tc => ({
						id: tc.id,
						type: 'function',
						function: { name: tc.name, arguments: JSON.stringify(tc.arguments) },
					}));
				}
				result.push(msg);
			} else if (m.role === 'system' && m.tool_call_id) {
				result.push({ role: 'tool', content: m.content, tool_call_id: m.tool_call_id });
			} else if (m.role === 'user') {
				result.push({ role: 'user', content: m.content });
			}
		}
		return result;
	}

	function updateMessages(textAccum: string, toolCalls?: ToolCall[]) {
		const last = messages[messages.length - 1];
		if (last?.role === 'agent' && !last.tool_calls) {
			messages = [...messages.slice(0, -1), { ...last, content: textAccum }];
		} else {
			messages = [...messages, { role: 'agent', content: textAccum }];
		}
	}

	async function clearChat() {
		messages = [{ role: 'agent', content: 'Hello! I\'m your AI assistant. Ask me anything about the platform.' }];
		chatSessionId = null;
		if (!userId) {
			try { localStorage.removeItem(STORAGE_KEY); } catch { }
		} else {
			await loadSessionsList();
		}
		errorMsg = '';
	}

	function renderMarkdown(text: string): string {
		if (!text) return '';
		let html = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
		html = html.replace(/```(\w*)\n([\s\S]*?)```/g, '<pre><code>$2</code></pre>');
		html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
		html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
		html = html.replace(/\*(.+?)\*/g, '<em>$1</em>');
		html = html.replace(/(?:\r?\n){2,}/g, '</p><p>');
		html = html.replace(/(?:\r?\n)/g, '<br>');
		return '<p>' + html + '</p>';
	}

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Enter' && !e.shiftKey) {
			e.preventDefault();
			send();
		}
	}

	const spaceColor = $derived(spaceManifest?.space_id === 'admin-assistant' ? 'var(--color-orange)' : 'var(--color-orange)');
	const spaceLabel = $derived(spaceManifest?.label || 'Atlas AI');
</script>

<!-- FAB -->
{#if !expanded}
	<button
		onclick={() => expanded = true}
		class="fixed z-[9999] w-14 h-14 flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
		style="background: {spaceColor}; color: #fff; right: {posRight}px; bottom: {posBottom}px;"
		aria-label="Open AI Assistant"
	>
		<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
			<path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
		</svg>
	</button>
{/if}

<!-- Chat Panel -->
{#if expanded}
	<div
		class="fixed z-[9999] card shadow-2xl border overflow-hidden flex flex-col"
		style={isMobile
			? 'inset: 4px; border-radius: 8px; max-height: calc(100dvh - 8px);'
			: `width: 384px; height: 600px; max-height: calc(100dvh - 24px); right: ${posRight}px; bottom: ${posBottom + 60}px; border-radius: 12px;`}
	>
		<!-- Header (drag handle) -->
		<div
			onmousedown={handleDragStart}
			ontouchstart={handleDragStart}
			role="toolbar"
			aria-label="Drag to move chat panel"
			class="flex items-center justify-between px-4 py-3 border-b cursor-move select-none"
			style="border-color: var(--color-border);"
		>
			<div class="flex items-center gap-2 min-w-0">
				<span class="w-2.5 h-2.5 shrink-0 rounded-full" style="background: {spaceColor};"></span>
				<span class="font-semibold text-sm truncate" style="color: {spaceColor};">{spaceLabel}</span>
			</div>
			<div class="flex items-center gap-1 shrink-0">
				{#if userId && chatSessions.length > 0}
					<div class="relative">
						<button
							onclick={() => showSessions = !showSessions}
							class="text-xs px-1.5 py-0.5 rounded hover:opacity-70"
							style="color: #888; background: rgba(0,0,0,0.04);"
							title="Previous conversations"
						>&#x1F4CB;</button>
						{#if showSessions}
							<div
								class="absolute bottom-full right-0 mb-1 w-56 max-h-48 overflow-y-auto rounded-lg shadow-xl border z-[10000]"
								style="background: #fff; border-color: var(--color-border);"
							>
								{#each chatSessions as s}
									<button
										onclick={() => switchSession(s._id)}
										class="w-full text-left px-3 py-2 text-xs border-b hover:opacity-80 transition-colors"
										class:font-bold={s._id === chatSessionId}
										style="border-color: rgba(255, 113, 32, 0.06); {s._id === chatSessionId ? 'background: rgba(255, 113, 32, 0.06);' : ''}"
									>
										<div class="truncate">{s.title}</div>
										<div class="text-[10px]" style="color: #999;">{s.message_count} msg</div>
									</button>
								{/each}
							</div>
						{/if}
					</div>
				{/if}
				<button
					onclick={clearChat}
					class="text-xs px-1.5 py-0.5 rounded hover:opacity-70"
					style="color: #888; background: rgba(0,0,0,0.04);"
					title="Clear chat"
				>&#x1F5D1;</button>
				<button
					onclick={() => { expanded = false; }}
					class="text-sm hover:opacity-70"
					style="color: #888;"
				>&#x2715;</button>
			</div>
		</div>

		<!-- Messages -->
		<div
			bind:this={chatContainer}
			class="flex-1 overflow-y-auto px-4 py-3 space-y-3"
			style="scroll-behavior: smooth;"
		>
			{#if !messagesLoaded}
				<div class="text-center text-sm py-8" style="color: #888;">Loading...</div>
			{/if}
			{#each messages as msg}
				{@const isUser = msg.role === 'user'}
				{@const isTool = msg.role === 'system'}
				<div class="flex {isUser ? 'justify-end' : 'justify-start'}">
					<div
						class="max-w-[90%] sm:max-w-[85%] px-3 py-2 text-sm leading-relaxed rounded-lg"
						style={isUser
							? 'background: rgba(255, 113, 32, 0.1); border: 1px solid rgba(255, 113, 32, 0.2);'
							: isTool
								? 'background: rgba(255, 113, 32, 0.05); border: 1px dashed rgba(255, 113, 32, 0.2); font-size: 0.7rem; color: var(--color-ink-muted);'
								: 'background: var(--color-paper); border: 1px solid rgba(255, 113, 32, 0.15);'}
					>
						{#if isTool}
							{msg.content.slice(0, 120)}...
						{:else}
							{@html renderMarkdown(msg.content)}
						{/if}
					</div>
				</div>
				{#if msg.tool_calls}
					<div class="flex justify-start">
						<div class="text-xs px-2 py-1 rounded" style="background: rgba(255, 113, 32, 0.06); color: {spaceColor};">
							&#x1F6E0;&#xFE0F; {msg.tool_calls.map(t => t.name).join(', ')}
						</div>
					</div>
				{/if}
			{/each}
			{#if thinking}
				<div class="flex justify-start">
					<div class="px-3 py-2 text-sm rounded-lg" style="background: var(--color-paper);">
						{#if toolFeedback}
							<span style="color: {spaceColor};">{toolFeedback}</span>
						{:else}
							<span class="inline-flex items-center gap-1" style="color: var(--color-orange);">
								<span class="animate-pulse">Thinking</span>
								<span class="animate-pulse" style="animation-delay: 0.2s">.</span>
								<span class="animate-pulse" style="animation-delay: 0.4s">.</span>
								<span class="animate-pulse" style="animation-delay: 0.6s">.</span>
							</span>
						{/if}
					</div>
				</div>
			{/if}
			{#if errorMsg}
				<div class="flex justify-start">
					<div class="text-xs px-2 py-1 rounded" style="background: rgba(255, 113, 32, 0.08); color: #b55a2a;">
						{errorMsg}
					</div>
				</div>
			{/if}
			<div class="h-1"></div>
		</div>

		<!-- Input -->
		<div class="p-3 border-t shrink-0" style="border-color: var(--color-border);">
			<div class="flex gap-2">
				<input
					bind:value={input}
					onkeydown={handleKeydown}
					placeholder="Ask your AI assistant..."
					disabled={thinking}
					class="flex-1 px-3 py-2.5 text-sm border focus:outline-none rounded-lg"
					style="background: var(--color-paper); border-color: var(--color-border-mid); color: var(--color-ink);"
				/>
				<button
					onclick={send}
					disabled={thinking || !input.trim()}
					class="px-4 py-2 text-sm font-medium transition-colors disabled:opacity-50 rounded-lg"
					style="background: {spaceColor}; color: #fff;"
				>
					Send
				</button>
			</div>
		</div>
	</div>
{/if}
