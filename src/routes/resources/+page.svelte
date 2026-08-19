<script lang="ts">
	import { client } from '$lib/convex';
	import { api } from '../../../convex/_generated/api';
	import type { Doc } from '../../../convex/_generated/dataModel';

	let resources = $state<Doc<'resources'>[]>([]);

	$effect(() => {
		const unsub = client.subscribe(api.queries.resources.list, {}).onUpdate((data: Doc<'resources'>[]) => { resources = data; });
		return unsub;
	});

	function typeIcon(t: string) {
		if (t === 'pdf') return '📄';
		if (t === 'video') return '🎬';
		if (t === 'link') return '🔗';
		if (t === 'file') return '📎';
		return '📋';
	}
</script>

<div class="w-full px-6 py-12 max-w-4xl mx-auto">
	<h1 class="text-2xl font-bold mb-2" style="color: var(--color-ink);">Resources</h1>
	<p class="text-sm mb-6" style="color: var(--color-ink-muted);">Downloadable templates, guides, tools, and reference materials.</p>

	{#if resources.length === 0}
		<div class="card p-8 text-center">
			<p style="color: var(--color-ink-muted);">No resources yet. Check back soon.</p>
		</div>
	{:else}
		<div class="grid grid-cols-1 md:grid-cols-3 gap-4">
			{#each resources as r}
				<div class="card p-5">
					<div class="flex items-center gap-3 mb-2">
						<span class="text-lg">{typeIcon(r.type)}</span>
						<div>
							<h3 class="font-semibold text-sm">{r.title}</h3>
							<p class="text-xs" style="color: var(--color-ink-dim);">{r.type}</p>
						</div>
					</div>
					<p class="text-xs mt-2" style="color: var(--color-ink-muted);">{r.description}</p>
					<a href={r.url || '#'} target="_blank" class="text-xs mt-3 inline-block" style="color: var(--color-orange);">
						Open →
					</a>
				</div>
			{/each}
		</div>
	{/if}
</div>
