<script lang="ts">
	import { client } from '$lib/convex';
	import { api } from '../../../../convex/_generated/api';

	let {
		classroomId = '',
	}: { classroomId: string } = $props();

	let scenes = $state<Array<{ _id: string; title: string; scene_type: string; scene_order: number; content: any; actions: any }>>([]);
	let expandedScene = $state<string | null>(null);

	$effect(() => {
		if (!classroomId) return;
		const unsub = client.subscribe(api.queries.openmaic.listScenes, { classroom_id: classroomId as any }).onUpdate((data: any) => {
			scenes = data || [];
		});
		return unsub;
	});

	const typeLabels: Record<string, string> = {
		slide: 'Slide',
		quiz: 'Quiz',
		interactive: 'Interactive',
		pbl: 'Problem-Based Learning',
	};

	const typeColors: Record<string, string> = {
		slide: 'color: var(--color-orange); background: rgba(255, 113, 32, 0.1)',
		quiz: 'color: var(--color-orange); background: rgba(255, 113, 32, 0.1)',
		interactive: 'color: var(--color-ink); background: rgba(42,42,42,0.08)',
		pbl: 'color: var(--color-orange); background: rgba(255, 113, 32, 0.1)',
	};
</script>

<div class="space-y-2 mt-3">
	{#each scenes as scene (scene._id)}
		<div class="border text-sm" style="border-color: var(--color-border);">
			<button
				onclick={() => expandedScene = expandedScene === scene._id ? null : scene._id}
				class="w-full flex items-center justify-between px-3 py-2 text-left"
				style="background: rgba(244,239,230,0.5);"
			>
				<div class="flex items-center gap-3">
					<span class="text-xs font-mono" style="color: var(--color-ink-dim);">S{scene.scene_order + 1}</span>
					<span class="text-sm">{scene.title}</span>
					<span class="text-xs px-2 py-0.5" style={typeColors[scene.scene_type] || ''}>
						{typeLabels[scene.scene_type] || scene.scene_type}
					</span>
				</div>
				<span style="color: var(--color-ink-dim);">{expandedScene === scene._id ? '▲' : '▼'}</span>
			</button>
			{#if expandedScene === scene._id}
				<div class="px-3 py-2 border-t space-y-2" style="border-color: rgba(255, 113, 32, 0.08); background: rgba(244,239,230,0.3);">
					{#if scene.content?.narrative}
						<div>
							<p class="text-xs font-medium mb-1" style="color: var(--color-orange);">Narrative</p>
							<p class="text-xs" style="color: var(--color-ink-muted);">{scene.content.narrative}</p>
						</div>
					{/if}
					{#if scene.content?.visual_description}
						<div>
							<p class="text-xs font-medium mb-1" style="color: var(--color-orange);">Visual</p>
							<p class="text-xs" style="color: var(--color-ink-muted);">{scene.content.visual_description}</p>
						</div>
					{/if}
					{#if scene.content?.key_points?.length}
						<div>
							<p class="text-xs font-medium mb-1" style="color: var(--color-orange);">Key Points</p>
							<ul class="list-disc list-inside text-xs" style="color: var(--color-ink-muted);">
								{#each scene.content.key_points as point}
									<li>{point}</li>
								{/each}
							</ul>
						</div>
					{/if}
					{#if scene.actions?.available?.length}
						<div>
							<p class="text-xs font-medium mb-1" style="color: var(--color-orange);">Available Actions</p>
							<div class="flex flex-wrap gap-1">
								{#each scene.actions.available as action}
									<span class="text-xs px-2 py-0.5" style="background: rgba(255, 113, 32, 0.1); color: var(--color-orange);">{action}</span>
								{/each}
							</div>
						</div>
					{/if}
				</div>
			{/if}
		</div>
	{:else}
		<p class="text-sm py-4 text-center" style="color: var(--color-ink-dim);">No scenes generated yet.</p>
	{/each}
</div>
