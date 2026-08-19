<script lang="ts">
	import KnowledgeGraph3D from '$lib/components/kg/KnowledgeGraph3D.svelte';
	import { getMockGraph, getNodeColor } from '$lib/services/knowledge-graph';
	import type { KGNode } from '$lib/services/knowledge-graph';

	const graph = getMockGraph();
	const types = [...new Set(graph.nodes.map(n => n.type))];

	let selectedType = $state<string | null>(null);
	let selectedNode = $state<KGNode | null>(null);
	let filteredGraph = $derived(
		selectedType
			? {
				nodes: graph.nodes.filter(n => n.type === selectedType),
				edges: graph.edges.filter(e => {
					const src = graph.nodes.find(n => n.id === e.source);
					const tgt = graph.nodes.find(n => n.id === e.target);
					return src?.type === selectedType || tgt?.type === selectedType;
				}),
			}
			: graph
	);

	function handleNodeClick(node: KGNode) {
		selectedNode = node;
	}
</script>

<div class="h-[calc(100vh-4rem)] flex flex-col">
	<div class="flex items-center justify-between px-6 py-4 border-b" style="border-color: var(--color-border); background: #fff;">
		<div>
			<h1 class="text-xl font-bold" style="color: var(--color-ink);">Knowledge Graph</h1>
			<p class="text-xs mt-0.5" style="color: var(--color-ink-dim);">Explore concepts, tools, and relationships across all courses</p>
		</div>
		<div class="flex gap-2">
			<button
				onclick={() => selectedType = null}
				class="px-3 py-1.5 text-xs transition-colors"
				style={selectedType === null ? 'background: var(--color-orange); color: #fff;' : 'background: var(--color-paper-warm); color: var(--color-ink-muted);'}
			>
				All
			</button>
			{#each types as type}
				<button
					onclick={() => selectedType = type}
					class="px-3 py-1.5 text-xs transition-colors"
					style={selectedType === type ? 'background: var(--color-orange); color: #fff;' : 'background: var(--color-paper-warm); color: var(--color-ink-muted);'}
				>
					{type}
				</button>
			{/each}
		</div>
	</div>

	<div class="flex-1 relative">
		<KnowledgeGraph3D
			graph={filteredGraph}
			width={typeof window !== 'undefined' ? window.innerWidth : 800}
			height={typeof window !== 'undefined' ? window.innerHeight - 120 : 600}
			onNodeClick={handleNodeClick}
		/>
	</div>

	{#if selectedNode}
		<div class="border-t p-3 flex items-center gap-3" style="border-color: var(--color-border); background: #fff;">
			<span class="w-3 h-3" style="background: {getNodeColor(selectedNode.type)}"></span>
			<span class="font-semibold text-sm">{selectedNode.label}</span>
			<span class="text-xs uppercase" style="color: var(--color-ink-dim);">{selectedNode.type}</span>
			<span class="text-xs ml-auto" style="color: var(--color-ink-faint);">Click node in 3D view for details</span>
		</div>
	{/if}
</div>
