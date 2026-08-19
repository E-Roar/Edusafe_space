<script lang="ts">
	import { client } from '$lib/convex';
	import { api } from '../../../../convex/_generated/api';

	let spaces = $state<Array<{ _id: string; space_id: string; route: string; label: string; agent_role?: string; actions: string[]; skills: string[]; constraints?: string[] }>>([]);
	let platformConfig = $state<any>(null);

	let editingSpace = $state<string | null>(null);
	let creating = $state(false);

	let editSpaceId = $state('');
	let editRoute = $state('');
	let editLabel = $state('');
	let editAgentRole = $state('');
	let editActions = $state('');
	let editSkills = $state('');
	let editConstraints = $state('');
	let editSkillContents = $state<Record<string, string>>({});
	let editSkillRoles = $state<Record<string, string>>({});

	let savingProvider = $state(false);
	let savedProvider = $state(false);
	let savingDefaults = $state(false);
	let savedDefaults = $state(false);

	let defaultsTone = $state('friendly');
	let defaultsStyle = $state('socratic');
	let defaultsProactivity = $state('responsive');
	let defaultsBoundaries = $state<string[]>([]);
	let newBoundary = $state('');

	$effect(() => {
		const unsub = client.subscribe(api.queries.spaces.listAll).onUpdate((data: any) => {
			spaces = data || [];
		});
		const unsub2 = client.subscribe(api.queries.platform_config.get, {}).onUpdate((data: any) => {
			platformConfig = data;
			if (data) {
				defaultsTone = data.default_tone || 'friendly';
				defaultsStyle = data.default_style || 'socratic';
				defaultsProactivity = data.default_proactivity || 'responsive';
				defaultsBoundaries = data.default_knowledge_boundaries || [];
			}
		});
		return () => { unsub(); unsub2(); };
	});

	let selectedProvider = $state('openrouter');
	let selectedNvidiaModel = $state('nvidia/llama-3.1-nemotron-70b-instruct');
	let selectedOpenrouterModel = $state('owl-alpha');

	$effect(() => {
		if (platformConfig) {
			selectedProvider = platformConfig.provider || 'openrouter';
			selectedNvidiaModel = platformConfig.nvidia_model || 'nvidia/llama-3.1-nemotron-70b-instruct';
			selectedOpenrouterModel = platformConfig.openrouter_model || 'owl-alpha';
		}
	});

	async function saveProvider() {
		savingProvider = true;
		savedProvider = false;
		try {
			await client.mutation(api.mutations.platform_config.upsert, {
				provider: selectedProvider,
				nvidia_model: selectedProvider === 'nvidia' ? selectedNvidiaModel : undefined,
				openrouter_model: selectedProvider === 'openrouter' ? selectedOpenrouterModel : undefined,
			});
			savedProvider = true;
			setTimeout(() => savedProvider = false, 3000);
		} catch (e) {
			console.error(e);
		} finally {
			savingProvider = false;
		}
	}

	async function saveDefaults() {
		savingDefaults = true;
		savedDefaults = false;
		try {
			await client.mutation(api.mutations.platform_config.upsert, {
				default_tone: defaultsTone,
				default_style: defaultsStyle,
				default_proactivity: defaultsProactivity,
				default_knowledge_boundaries: defaultsBoundaries,
			});
			savedDefaults = true;
			setTimeout(() => savedDefaults = false, 3000);
		} catch (e) {
			console.error(e);
		} finally {
			savingDefaults = false;
		}
	}

	function startEdit(s: any) {
		editingSpace = s._id;
		creating = false;
		editSpaceId = s.space_id;
		editRoute = s.route;
		editLabel = s.label;
		editAgentRole = s.agent_role || '';
		editActions = (s.actions || []).join(', ');
		editSkills = (s.skills || []).join(', ');
		editConstraints = (s.constraints || []).join(', ');
		editSkillContents = {};
		editSkillRoles = {};
		for (const sk of (s.skills || [])) {
			editSkillContents[sk] = '';
			editSkillRoles[sk] = 'both';
		}
	}

	function startCreate() {
		creating = true;
		editingSpace = null;
		editSpaceId = '';
		editRoute = '';
		editLabel = '';
		editAgentRole = '';
		editActions = '';
		editSkills = '';
		editConstraints = '';
		editSkillContents = {};
		editSkillRoles = {};
	}

	function cancelEdit() {
		editingSpace = null;
		creating = false;
	}

	async function saveEdit() {
		const skillsList = editSkills.split(',').map((s: string) => s.trim()).filter(Boolean);
		await client.mutation(api.mutations.spaces.upsert, {
			space_id: editSpaceId,
			route: editRoute,
			label: editLabel,
			agent_role: editAgentRole || undefined,
			actions: editActions.split(',').map((s: string) => s.trim()).filter(Boolean),
			skills: skillsList,
			constraints: editConstraints.split(',').map((s: string) => s.trim()).filter(Boolean) || undefined,
		});
		for (const sk of skillsList) {
			const content = editSkillContents[sk]?.trim() || `You can help with ${sk.replace(/-/g, ' ')}.`;
			const role = editSkillRoles[sk] || 'both';
			try {
				await client.mutation(api.mutations.skills.upsert, {
					skill_id: sk,
					when_condition: editRoute,
					role,
					content,
				});
			} catch (e) {
				console.error('Failed to upsert skill', sk, e);
			}
		}
		editingSpace = null;
		creating = false;
	}

	async function handleDelete(spaceId: string) {
		if (!confirm('Delete this space manifest?')) return;
		await client.mutation(api.mutations.spaces.remove, { space_id: spaceId });
	}

	function addBoundary() {
		if (newBoundary.trim()) {
			defaultsBoundaries = [...defaultsBoundaries, newBoundary.trim()];
			newBoundary = '';
		}
	}
</script>

<h2 class="text-2xl font-bold mb-6" style="color: var(--color-ink);">Spaces & Agents</h2>

<div class="space-y-8">

	<!-- ─── Provider ─── -->
	<section class="card p-5">
		<h3 class="text-sm font-semibold mb-4 uppercase tracking-wider" style="color: var(--color-ink-dim);">AI Provider</h3>
		<div class="flex flex-wrap items-end gap-6">
			<div class="w-48">
				<label for="pr-provider" class="text-xs font-medium block mb-1" style="color: var(--color-ink-muted);">Provider</label>
				<select id="pr-provider" bind:value={selectedProvider}
					class="w-full px-3 py-2 text-sm border focus:outline-none"
					style="background: var(--color-paper); border-color: var(--color-border-mid); color: var(--color-ink);"
				>
					<option value="openrouter">OpenRouter</option>
					<option value="nvidia">NVIDIA NIM</option>
				</select>
			</div>
			{#if selectedProvider === 'openrouter'}
				<div class="w-60">
					<label for="pr-ormodel" class="text-xs font-medium block mb-1" style="color: var(--color-ink-muted);">Model</label>
					<select id="pr-ormodel" bind:value={selectedOpenrouterModel}
						class="w-full px-3 py-2 text-sm border focus:outline-none"
						style="background: var(--color-paper); border-color: var(--color-border-mid); color: var(--color-ink);"
					>
						<option value="owl-alpha">owl-alpha</option>
						<option value="openai/gpt-4o-mini">GPT-4o Mini</option>
						<option value="openai/gpt-4o">GPT-4o</option>
						<option value="anthropic/claude-3.5-sonnet">Claude 3.5 Sonnet</option>
						<option value="google/gemini-pro">Gemini Pro</option>
						<option value="deepseek/deepseek-chat">DeepSeek Chat</option>
					</select>
				</div>
			{:else}
				<div class="w-60">
					<label for="pr-nvmodel" class="text-xs font-medium block mb-1" style="color: var(--color-ink-muted);">Model</label>
					<select id="pr-nvmodel" bind:value={selectedNvidiaModel}
						class="w-full px-3 py-2 text-sm border focus:outline-none"
						style="background: var(--color-paper); border-color: var(--color-border-mid); color: var(--color-ink);"
					>
						<option value="nvidia/llama-3.1-nemotron-70b-instruct">Nemotron 70B</option>
						<option value="nvidia/llama-3.1-nemotron-8b-instruct">Nemotron 8B</option>
						<option value="meta/llama-3.1-70b-instruct">Llama 3.1 70B</option>
						<option value="meta/llama-3.1-8b-instruct">Llama 3.1 8B (free)</option>
						<option value="mistralai/mistral-7b-instruct-v0.3">Mistral 7B (free)</option>
						<option value="mistralai/mixtral-8x22b-instruct-v0.1">Mixtral 8x22B (free)</option>
						<option value="google/gemma-2-2b-it">Gemma 2 2B (free)</option>
						<option value="microsoft/phi-3-mini-4k-instruct">Phi-3 Mini (free)</option>
					</select>
				</div>
			{/if}
			<div>
				<button onclick={saveProvider} disabled={savingProvider}
					class="px-4 py-2 text-sm font-medium transition-colors disabled:opacity-50"
					style="background: var(--color-orange); color: #fff;"
				>
					{savingProvider ? 'Saving...' : savedProvider ? 'Saved' : 'Save'}
				</button>
			</div>
			<div class="flex items-center gap-1.5 text-xs" style="color: var(--color-ink-dim);">
				<span class="w-2 h-2 rounded-full" style="background: {platformConfig?.provider ? '#2e8b57' : 'var(--color-orange)'};"></span>
				{platformConfig?.provider ? 'Active: ' + platformConfig.provider : 'Not configured'}
			</div>
		</div>
	</section>

	<!-- ─── Spaces & Routes ─── -->
	<section>
		<div class="flex items-center justify-between mb-3">
			<h3 class="text-sm font-semibold uppercase tracking-wider" style="color: var(--color-ink-dim);">Spaces & Routes</h3>
			<button onclick={startCreate}
				class="px-3 py-1.5 text-xs font-medium" style="background: var(--color-orange); color: #fff;"
			>
				+ New Space
			</button>
		</div>

		{#if creating}
			<div class="card p-4 mb-4">
				<h4 class="text-sm font-semibold mb-3" style="color: var(--color-orange);">New Space</h4>
				{@render SpaceForm()}
				<div class="flex justify-end gap-2 pt-3 border-t" style="border-color: var(--color-border);">
					<button onclick={cancelEdit} class="px-3 py-1.5 text-xs" style="color: var(--color-ink-dim);">Cancel</button>
					<button onclick={saveEdit} class="px-4 py-1.5 text-xs font-medium" style="background: var(--color-orange); color: #fff;">Create Space</button>
				</div>
			</div>
		{/if}

		<div class="space-y-2">
			{#each spaces as space}
				{@const isEditing = editingSpace === space._id}
				<div class="card overflow-hidden">
					<div class="p-4">
						<div class="flex items-start justify-between">
							<div class="flex items-center gap-2 min-w-0">
								<span class="w-2 h-2 shrink-0 rounded-full" style="background: {space.space_id === 'admin-assistant' ? 'var(--color-orange)' : 'var(--color-orange)'};"></span>
								<div class="min-w-0">
									<h4 class="font-semibold text-sm truncate">{space.label || space.space_id}</h4>
									<p class="text-xs font-mono truncate" style="color: var(--color-orange);">{space.route}</p>
								</div>
								<span class="text-xs font-mono px-1.5 py-0.5 shrink-0" style="background: rgba(255, 113, 32, 0.08); color: var(--color-ink-muted);">{space.space_id}</span>
							</div>
							<div class="flex gap-2 shrink-0 ml-3">
								<button onclick={() => startEdit(space)} class="text-xs" style="color: var(--color-ink-dim);">
									{isEditing ? 'Close' : 'Edit'}
								</button>
								<button onclick={() => handleDelete(space.space_id)} class="text-xs" style="color: var(--color-orange);">Delete</button>
							</div>
						</div>

						{#if space.agent_role}
							<div class="mt-2 flex items-center gap-2">
								<span class="text-xs" style="color: var(--color-ink-muted);">Role:</span>
								<span class="text-xs font-medium px-2 py-0.5" style="background: rgba(255, 113, 32, 0.1); color: var(--color-orange);">{space.agent_role}</span>
							</div>
						{/if}

						<div class="flex flex-wrap gap-x-4 gap-y-1 mt-1.5">
							{#if space.actions?.length}
								<div class="flex items-center gap-1 flex-wrap">
									<span class="text-xs" style="color: var(--color-ink-dim);">Actions:</span>
									{#each space.actions as a}
										<span class="text-xs px-1.5 py-0.5 font-mono" style="background: rgba(255, 113, 32, 0.08); color: var(--color-orange);">{a}</span>
									{/each}
								</div>
							{/if}
							{#if space.skills?.length}
								<div class="flex items-center gap-1 flex-wrap">
									<span class="text-xs" style="color: var(--color-ink-dim);">Skills:</span>
									{#each space.skills as sk}
										<span class="text-xs px-1.5 py-0.5 font-mono" style="background: rgba(255, 113, 32, 0.1); color: var(--color-orange);">{sk}</span>
									{/each}
								</div>
							{/if}
						</div>

						{#if space.constraints?.length}
							<div class="mt-1 flex items-center gap-1 flex-wrap">
								<span class="text-xs" style="color: var(--color-ink-dim);">Constraints:</span>
								{#each space.constraints as c}
									<span class="text-xs px-1.5 py-0.5" style="background: rgba(255, 113, 32, 0.06); color: #b55a2a;">{c}</span>
								{/each}
							</div>
						{/if}
					</div>

					{#if isEditing}
						<div class="border-t px-4 py-4" style="border-color: var(--color-border); background: rgba(244,239,230,0.4);">
							{@render SpaceForm()}
							<div class="flex justify-end gap-2 pt-3 border-t" style="border-color: var(--color-border);">
								<button onclick={cancelEdit} class="px-3 py-1.5 text-xs" style="color: var(--color-ink-dim);">Cancel</button>
								<button onclick={saveEdit} class="px-4 py-1.5 text-xs font-medium" style="background: var(--color-orange); color: #fff;">Save</button>
							</div>
						</div>
					{/if}
				</div>
			{:else}
				<div class="card p-8 text-center">
					<p style="color: var(--color-ink-muted);">No spaces defined.</p>
					<p class="text-sm mt-1" style="color: var(--color-ink-dim);">Click "+ New Space" to create one.</p>
				</div>
			{/each}
		</div>
	</section>

	<!-- ─── Agent Defaults ─── -->
	<section class="card p-5">
		<h3 class="text-sm font-semibold mb-4 uppercase tracking-wider" style="color: var(--color-ink-dim);">Agent Defaults</h3>
		<p class="text-xs mb-4" style="color: var(--color-ink-dim);">
			Platform-wide agent personality. Course-level configs override these values.
		</p>

		<div class="grid grid-cols-3 gap-4 mb-4">
			<div>
				<label for="def-tone" class="text-xs font-medium block mb-1" style="color: var(--color-ink-muted);">Tone</label>
				<select id="def-tone" bind:value={defaultsTone}
					class="w-full px-3 py-2 text-sm border focus:outline-none"
					style="background: var(--color-paper); border-color: var(--color-border-mid); color: var(--color-ink);"
				>
					<option value="formal">Formal</option>
					<option value="friendly">Friendly</option>
					<option value="encouraging">Encouraging</option>
					<option value="challenging">Challenging</option>
				</select>
			</div>
			<div>
				<label for="def-style" class="text-xs font-medium block mb-1" style="color: var(--color-ink-muted);">Style</label>
				<select id="def-style" bind:value={defaultsStyle}
					class="w-full px-3 py-2 text-sm border focus:outline-none"
					style="background: var(--color-paper); border-color: var(--color-border-mid); color: var(--color-ink);"
				>
					<option value="socratic">Socratic</option>
					<option value="direct">Direct</option>
					<option value="example-first">Example-First</option>
				</select>
			</div>
			<div>
				<label for="def-proact" class="text-xs font-medium block mb-1" style="color: var(--color-ink-muted);">Proactivity</label>
				<select id="def-proact" bind:value={defaultsProactivity}
					class="w-full px-3 py-2 text-sm border focus:outline-none"
					style="background: var(--color-paper); border-color: var(--color-border-mid); color: var(--color-ink);"
				>
					<option value="passive">Passive</option>
					<option value="responsive">Responsive</option>
					<option value="proactive">Proactive</option>
				</select>
			</div>
		</div>

		<div class="mb-4">
			<label class="text-xs font-medium block mb-1" style="color: var(--color-ink-muted);">Knowledge Boundaries</label>
			<div class="flex gap-2 mb-2">
				<input bind:value={newBoundary}
					onkeydown={(e) => e.key === 'Enter' && (e.preventDefault(), addBoundary())}
					class="flex-1 px-3 py-2 text-sm border focus:outline-none"
					style="background: var(--color-paper); border-color: var(--color-border-mid); color: var(--color-ink);"
					placeholder="e.g. Only answer course-related questions"
				/>
				<button onclick={addBoundary}
					class="px-3 py-2 text-sm" style="background: var(--color-paper-warm); color: var(--color-ink-muted);"
				>Add</button>
			</div>
			{#if defaultsBoundaries.length > 0}
				<div class="flex flex-wrap gap-1.5">
					{#each defaultsBoundaries as b, i}
						<span class="inline-flex items-center gap-1 px-2 py-1 text-xs" style="background: rgba(255, 113, 32, 0.08); color: #b55a2a;">
							{b}
							<button onclick={() => defaultsBoundaries = defaultsBoundaries.filter((_, idx) => idx !== i)} class="leading-none" style="color: var(--color-orange);">x</button>
						</span>
					{/each}
				</div>
			{/if}
		</div>

		<div class="flex justify-end">
			<button onclick={saveDefaults} disabled={savingDefaults}
				class="px-5 py-2 text-sm font-medium transition-colors disabled:opacity-50"
				style="background: var(--color-orange); color: #fff;"
			>
				{savingDefaults ? 'Saving...' : savedDefaults ? 'Saved' : 'Save Defaults'}
			</button>
		</div>
	</section>
</div>

<!-- ─── Reusable form fragment (not a separate component, just a slot helper) ─── -->
{#snippet SpaceForm()}
	<div class="space-y-3">
		<div class="grid grid-cols-2 gap-3">
			<div class="space-y-1">
				<label class="text-xs font-medium block" style="color: var(--color-ink-muted);">Space ID</label>
				<input bind:value={editSpaceId} class="w-full px-2 py-1.5 text-sm border font-mono" style="background: var(--color-paper); border-color: var(--color-border-mid);" placeholder="e.g. home, admin, learn" />
			</div>
			<div class="space-y-1">
				<label class="text-xs font-medium block" style="color: var(--color-ink-muted);">Route</label>
				<input bind:value={editRoute} class="w-full px-2 py-1.5 text-sm border font-mono" style="background: var(--color-paper); border-color: var(--color-border-mid);" placeholder="e.g. /, /admin/*, /learn/[id]" />
			</div>
		</div>
		<div class="grid grid-cols-2 gap-3">
			<div class="space-y-1">
				<label class="text-xs font-medium block" style="color: var(--color-ink-muted);">Label</label>
				<input bind:value={editLabel} class="w-full px-2 py-1.5 text-sm border" style="background: var(--color-paper); border-color: var(--color-border-mid);" placeholder="e.g. Home Page Assistant" />
			</div>
			<div class="space-y-1">
				<label class="text-xs font-medium block" style="color: var(--color-ink-muted);">Agent Role</label>
				<input bind:value={editAgentRole} class="w-full px-2 py-1.5 text-sm border" style="background: var(--color-paper); border-color: var(--color-border-mid);" placeholder="e.g. tutor, guide" />
			</div>
		</div>
		<div class="grid grid-cols-3 gap-3">
			<div class="space-y-1">
				<label class="text-xs font-medium block" style="color: var(--color-ink-muted);">Actions (comma-sep)</label>
				<input bind:value={editActions} class="w-full px-2 py-1.5 text-sm border font-mono" style="background: var(--color-paper); border-color: var(--color-border-mid);" placeholder="navigate, search" />
			</div>
			<div class="space-y-1">
				<label class="text-xs font-medium block" style="color: var(--color-ink-muted);">Skills (comma-sep)</label>
				<input
					bind:value={editSkills}
					oninput={() => {
						const ids = editSkills.split(',').map(s => s.trim()).filter(Boolean);
						for (const id of ids) {
							if (!(id in editSkillContents)) editSkillContents[id] = '';
							if (!(id in editSkillRoles)) editSkillRoles[id] = 'both';
						}
					}}
					class="w-full px-2 py-1.5 text-sm border font-mono" style="background: var(--color-paper); border-color: var(--color-border-mid);" placeholder="enroll_course, search_kg" />
			</div>
			<div class="space-y-1">
				<label class="text-xs font-medium block" style="color: var(--color-ink-muted);">Constraints (comma-sep)</label>
				<input bind:value={editConstraints} class="w-full px-2 py-1.5 text-sm border font-mono" style="background: var(--color-paper); border-color: var(--color-border-mid);" placeholder="no personal info" />
			</div>
		</div>
		{#each Object.keys(editSkillContents) as skId}
			<div class="border rounded p-2" style="border-color: var(--color-border);">
				<div class="flex items-center justify-between mb-1">
					<span class="text-xs font-semibold font-mono" style="color: var(--color-orange);">{skId}</span>
					<select bind:value={editSkillRoles[skId]} class="text-xs px-1 py-0.5 border" style="background: var(--color-paper); border-color: var(--color-border-mid);">
						<option value="both">All users</option>
						<option value="student">Students only</option>
						<option value="admin">Admins only</option>
					</select>
				</div>
				<textarea
					bind:value={editSkillContents[skId]}
					class="w-full px-2 py-1.5 text-xs border resize-y"
					style="background: rgba(244,239,230,0.6); border-color: rgba(255, 113, 32, 0.15); min-height: 50px;"
					placeholder="Describe what this skill enables the agent to do..."
				/>
			</div>
		{/each}
	</div>
{/snippet}
