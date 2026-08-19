<script lang="ts">
	let {
		system_prompt = $bindable(''),
		tone = $bindable('friendly'),
		style = $bindable('socratic'),
		proactivity = $bindable('responsive'),
		knowledge_boundaries = $bindable<string[]>([]),
		onSave = () => {},
	}: {
		system_prompt?: string;
		tone?: string;
		style?: string;
		proactivity?: string;
		knowledge_boundaries?: string[];
		onSave?: () => void;
	} = $props();

	let newBoundary = $state('');

	function addBoundary() {
		if (newBoundary.trim()) {
			knowledge_boundaries = [...knowledge_boundaries, newBoundary.trim()];
			newBoundary = '';
		}
	}

	function removeBoundary(i: number) {
		knowledge_boundaries = knowledge_boundaries.filter((_, idx) => idx !== i);
	}
</script>

<div class="space-y-6">
	<div class="space-y-2">
		<label for="agent-system-prompt" class="text-sm font-medium" style="color: var(--color-ink-muted);">System Prompt</label>
		<textarea id="agent-system-prompt"
			bind:value={system_prompt}
			class="w-full px-3 py-2 text-sm border focus:outline-none h-32 font-mono"
			style="background: var(--color-paper); border-color: var(--color-border-mid); color: var(--color-ink);"
			placeholder="You are a tutor for this course. Your role is to guide the student..."
		></textarea>
	</div>

	<div class="grid grid-cols-3 gap-4">
		<div class="space-y-2">
			<label for="agent-tone" class="text-sm font-medium" style="color: var(--color-ink-muted);">Tone</label>
			<select id="agent-tone"
				bind:value={tone}
				class="w-full px-3 py-2 text-sm border focus:outline-none"
				style="background: var(--color-paper); border-color: var(--color-border-mid); color: var(--color-ink);"
			>
				<option value="formal">Formal</option>
				<option value="friendly">Friendly</option>
				<option value="encouraging">Encouraging</option>
				<option value="challenging">Challenging</option>
			</select>
		</div>
		<div class="space-y-2">
			<label for="agent-style" class="text-sm font-medium" style="color: var(--color-ink-muted);">Style</label>
			<select id="agent-style"
				bind:value={style}
				class="w-full px-3 py-2 text-sm border focus:outline-none"
				style="background: var(--color-paper); border-color: var(--color-border-mid); color: var(--color-ink);"
			>
				<option value="socratic">Socratic</option>
				<option value="direct">Direct</option>
				<option value="example-first">Example-First</option>
			</select>
		</div>
		<div class="space-y-2">
			<label for="agent-proactivity" class="text-sm font-medium" style="color: var(--color-ink-muted);">Proactivity</label>
			<select id="agent-proactivity"
				bind:value={proactivity}
				class="w-full px-3 py-2 text-sm border focus:outline-none"
				style="background: var(--color-paper); border-color: var(--color-border-mid); color: var(--color-ink);"
			>
				<option value="passive">Passive</option>
				<option value="responsive">Responsive</option>
				<option value="proactive">Proactive</option>
			</select>
		</div>
	</div>

	<div class="space-y-2">
		<label for="kb-input" class="text-sm font-medium" style="color: var(--color-ink-muted);">Knowledge Boundaries</label>
		<div class="flex gap-2">
			<input id="kb-input"
				bind:value={newBoundary}
				onkeydown={(e) => e.key === 'Enter' && (e.preventDefault(), addBoundary())}
				class="flex-1 px-3 py-2 text-sm border focus:outline-none"
				style="background: var(--color-paper); border-color: var(--color-border-mid); color: var(--color-ink);"
				placeholder="e.g. Only answer questions related to course material"
			/>
			<button type="button" onclick={addBoundary}
				class="px-3 py-2 text-sm transition-colors" style="background: var(--color-paper-warm); color: var(--color-ink-muted);"
			>
				Add
			</button>
		</div>
		{#if knowledge_boundaries.length > 0}
			<ul class="space-y-1 mt-2">
				{#each knowledge_boundaries as boundary, i}
					<li class="flex items-center justify-between px-3 py-2 text-sm" style="background: var(--color-paper-warm);">
						<span>{boundary}</span>
						<button type="button" onclick={() => removeBoundary(i)}
							class="text-xs" style="color: var(--color-orange);"
						>
							Remove
						</button>
					</li>
				{/each}
			</ul>
		{/if}
	</div>

	<div class="flex justify-end">
		<button type="button" onclick={onSave}
			class="px-6 py-2 text-sm font-medium transition-colors" style="background: var(--color-orange); color: #fff;"
		>
			Save Agent Config
		</button>
	</div>
</div>
