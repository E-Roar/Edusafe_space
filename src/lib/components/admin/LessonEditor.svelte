<script lang="ts">
	import { client } from '$lib/convex';
	import { api } from '../../../../convex/_generated/api';

	let {
		lessonId = '',
		show = $bindable(false),
		onClose = () => {},
	}: {
		lessonId: string;
		show?: boolean;
		onClose?: () => void;
	} = $props();

	let title = $state('');
	let description = $state('');
	let content_type = $state('text');
	let content = $state('');
	let duration_minutes = $state<number | undefined>(undefined);
	let agent_instructions = $state('');
	let loaded = $state(false);
	let saving = $state(false);

	$effect(() => {
		if (!lessonId || !show) return;
		loaded = false;
		const unsub = client.subscribe(api.queries.lessons.get, { id: lessonId as any }).onUpdate((data: any) => {
			if (data) {
				title = data.title || '';
				description = data.description || '';
				content_type = data.content_type || 'text';
				content = data.content || '';
				duration_minutes = data.duration_minutes;
				agent_instructions = data.agent_instructions || '';
			}
			loaded = true;
		});
		return unsub;
	});

	async function handleSave() {
		saving = true;
		await client.mutation(api.mutations.lessons.update, {
			id: lessonId as any,
			title,
			description,
			content_type: content_type as any,
			content,
			duration_minutes,
			agent_instructions,
		});
		saving = false;
		onClose();
	}

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Escape') onClose();
	}
</script>

{#if show}
	<div
		class="fixed inset-0 z-50 flex items-start justify-center pt-12"
		style="background: rgba(42,42,42,0.5);"
		onkeydown={handleKeydown}
		role="dialog"
		aria-modal="true"
		aria-label="Edit lesson"
	>
		<div
			class="w-full max-w-3xl mx-4 max-h-[85vh] overflow-auto"
			style="background: #f4efe6; border: 1px solid rgba(255, 113, 32, 0.2);"
		>
			<div class="flex items-center justify-between px-6 py-4 border-b" style="border-color: var(--color-border);">
				<h3 class="text-lg font-semibold" style="color: var(--color-ink);">Edit Lesson</h3>
				<button onclick={onClose} class="text-lg" style="color: var(--color-ink-dim);">✕</button>
			</div>

			{#if !loaded}
				<div class="p-6 text-center text-sm" style="color: var(--color-ink-dim);">Loading lesson...</div>
			{:else}
				<div class="p-6 space-y-5">
					<div class="grid grid-cols-2 gap-4">
						<div class="space-y-2">
							<label class="text-sm font-medium" style="color: var(--color-ink-muted);">Title</label>
							<input bind:value={title}
								class="w-full px-3 py-2 text-sm border focus:outline-none"
								style="background: var(--color-paper); border-color: var(--color-border-mid); color: var(--color-ink);"
							/>
						</div>
						<div class="space-y-2">
							<label class="text-sm font-medium" style="color: var(--color-ink-muted);">Content Type</label>
							<select bind:value={content_type}
								class="w-full px-3 py-2 text-sm border focus:outline-none"
								style="background: var(--color-paper); border-color: var(--color-border-mid); color: var(--color-ink);"
							>
								<option value="text">Text</option>
								<option value="video">Video</option>
								<option value="slides">Slides</option>
								<option value="quiz">Quiz</option>
								<option value="simulation">Simulation</option>
							</select>
						</div>
					</div>

					<div class="space-y-2">
						<label class="text-sm font-medium" style="color: var(--color-ink-muted);">Description</label>
						<textarea bind:value={description}
							class="w-full px-3 py-2 text-sm border focus:outline-none h-16"
							style="background: var(--color-paper); border-color: var(--color-border-mid); color: var(--color-ink);"
						></textarea>
					</div>

					<div class="space-y-2">
						<label class="text-sm font-medium" style="color: var(--color-ink-muted);">
							Content (Markdown)
							<span class="font-normal ml-2" style="color: var(--color-ink-dim);">— supports markdown formatting</span>
						</label>
						<div class="grid grid-cols-2 gap-2">
							<textarea bind:value={content}
								class="w-full px-3 py-2 text-sm border focus:outline-none font-mono"
								style="background: var(--color-paper); border-color: var(--color-border-mid); color: var(--color-ink); min-height: 300px;"
							></textarea>
							<div class="px-3 py-2 text-sm border overflow-auto" style="background: var(--color-paper); border-color: var(--color-border-mid); color: var(--color-ink); min-height: 300px; white-space: pre-wrap;">
								{content || 'Preview will appear here...'}
							</div>
						</div>
					</div>

					<div class="grid grid-cols-2 gap-4">
						<div class="space-y-2">
							<label class="text-sm font-medium" style="color: var(--color-ink-muted);">Duration (minutes)</label>
							<input type="number" bind:value={duration_minutes}
								class="w-full px-3 py-2 text-sm border focus:outline-none"
								style="background: var(--color-paper); border-color: var(--color-border-mid); color: var(--color-ink);"
							/>
						</div>
						<div class="space-y-2">
							<label class="text-sm font-medium" style="color: var(--color-ink-muted);">Agent Instructions</label>
							<input bind:value={agent_instructions}
								class="w-full px-3 py-2 text-sm border focus:outline-none"
								style="background: var(--color-paper); border-color: var(--color-border-mid); color: var(--color-ink);"
								placeholder="Instructions for AI tutor..."
							/>
						</div>
					</div>
				</div>

				<div class="flex justify-end gap-3 px-6 py-4 border-t" style="border-color: var(--color-border);">
					<button onclick={onClose}
						class="px-4 py-2 text-sm transition-colors" style="color: var(--color-ink-dim);"
					>
						Cancel
					</button>
					<button onclick={handleSave} disabled={saving}
						class="px-6 py-2 text-sm font-medium transition-colors disabled:opacity-50"
						style="background: var(--color-orange); color: #fff;"
					>
						{saving ? 'Saving...' : 'Save Lesson'}
					</button>
				</div>
			{/if}
		</div>
	</div>
{/if}
