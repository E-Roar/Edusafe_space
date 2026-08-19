<script lang="ts">
	import { page } from '$app/stores';
	import KnowledgeGraph3D from '$lib/components/kg/KnowledgeGraph3D.svelte';
	import { getMockGraph } from '$lib/services/knowledge-graph';

	let currentPage = $derived($page);
	let courseId = $derived(currentPage.params.id ?? '');

	const graph = getMockGraph(); // Will be scoped to course via Convex query
</script>

<div class="h-[calc(100vh-4rem)] flex flex-col">
	<div class="px-6 py-4 border-b" style="border-color: var(--color-border); background: #fff;">
		<p class="text-xs" style="color: var(--color-ink-dim);">Course Knowledge Graph</p>
		<h1 class="text-lg font-bold">Course #{courseId}</h1>
	</div>

	<div class="flex-1">
		<KnowledgeGraph3D
			graph={graph}
			width={typeof window !== 'undefined' ? window.innerWidth : 800}
			height={typeof window !== 'undefined' ? window.innerHeight - 120 : 600}
		/>
	</div>
</div>
