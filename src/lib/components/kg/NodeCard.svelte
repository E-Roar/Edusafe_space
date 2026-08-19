<script lang="ts">
	import { scale } from 'svelte/transition';
	import type { KGNode } from '$lib/services/knowledge-graph';
	import { getNodeColor } from '$lib/services/knowledge-graph';

	let {
		node,
		onClose = () => {},
	}: {
		node: KGNode;
		onClose?: () => void;
	} = $props();

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Escape') onClose();
	}
</script>

<svelte:window onkeydown={handleKeydown} />

<div
	class="card p-4 min-w-[260px] max-w-sm shadow-2xl border"
	style="border-color: {getNodeColor(node.type)}40;"
	transition:scale={{ start: 0.9, duration: 200 }}
>
	<div class="flex items-start justify-between gap-3">
		<div class="flex items-center gap-2">
      <span
        class="w-3 h-3 inline-block"
        style="background: {getNodeColor(node.type)}"
      ></span>
			<span class="text-xs uppercase tracking-wider opacity-60">{node.type}</span>
		</div>
		<button onclick={onClose} class="transition-colors text-sm" style="color: var(--color-ink-dim);">
			✕
		</button>
	</div>

	<h3 class="text-lg font-bold mt-2" style="color: var(--color-orange);">
		{node.label}
	</h3>

	{#if node.description}
		<p class="text-sm mt-2 leading-relaxed" style="color: var(--color-ink-muted);">{node.description}</p>
	{/if}

	{#if node.summary}
		<div class="mt-3 p-2" style="background: {getNodeColor(node.type)}10; border-left: 2px solid {getNodeColor(node.type)}40;">
			<p class="text-xs" style="color: var(--color-ink-muted);">{node.summary}</p>
		</div>
	{/if}

	{#if node.url}
		<a
			href={node.url}
			target="_blank"
			class="block mt-3 text-xs" style="color: var(--color-orange);"
		>
			→ Learn more
		</a>
	{/if}

	<div class="flex gap-2 mt-3 pt-3 border-t" style="border-color: var(--color-border);">
		<span class="text-xs" style="color: var(--color-ink-dim);">relevance: {node.relevance_score ?? '—'}</span>
	</div>
</div>
