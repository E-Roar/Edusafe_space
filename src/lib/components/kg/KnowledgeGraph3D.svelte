<script lang="ts">
	import { onMount, onDestroy } from 'svelte';
	import { browser } from '$app/environment';
	import type { KGNode, KGEdge, KnowledgeGraph } from '$lib/services/knowledge-graph';
	import { getNodeColor, getNodeSize } from '$lib/services/knowledge-graph';
	import NodeCard from './NodeCard.svelte';

	let {
		graph = { nodes: [] as KGNode[], edges: [] as KGEdge[] },
		width = 800,
		height = 600,
		onNodeClick = (_node: KGNode) => {},
	} = $props();

	let safeGraph = $derived({
		nodes: graph?.nodes || [],
		edges: graph?.edges || [],
	});

	let containerEl: HTMLDivElement;
	let graphInstance: any = null;
	let selectedNode = $state<KGNode | null>(null);
	let cardPos = $state({ x: 0, y: 0 });

	let resize: (() => void) | null = null;

	onMount(() => {
		if (!browser) return;

		import('3d-force-graph').then((mod) => {
			const ForceGraph = mod.default as unknown as (el: HTMLElement) => any;
			const container = containerEl;

			graphInstance = ForceGraph(container)
				.width(width)
				.height(height)
				.backgroundColor('#f4efe6')
				.nodeColor((n: KGNode) => getNodeColor(n.type))
				.nodeVal((n: KGNode) => getNodeSize(n.type))
				.nodeLabel((n: KGNode) => n.label)
				.linkColor(() => 'rgba(136, 136, 170, 0.3)')
				.linkWidth((l: KGEdge) => l.weight || 0.5)
				.linkDirectionalParticles(1)
				.linkDirectionalParticleSpeed(0.005)
				.linkDirectionalArrowLength(4)
				.linkDirectionalArrowRelPos(0.9)
				.warmupTicks(100)
				.cooldownTicks(50)
				.onNodeClick((node: KGNode, event: MouseEvent) => {
					selectedNode = node;
					cardPos = { x: event.clientX, y: event.clientY };
					onNodeClick(node);

					if (graphInstance) {
						const nodeIds = new Set([node.id]);
						graph.edges.forEach((e: KGEdge) => {
							if (e.source === node.id || e.target === node.id) {
								nodeIds.add(e.source);
								nodeIds.add(e.target);
							}
						});
						graphInstance.nodeColor((n: KGNode) =>
							nodeIds.has(n.id) ? getNodeColor(n.type) : 'rgba(136, 136, 170, 0.15)'
						);
						graphInstance.linkColor((l: KGEdge) =>
							l.source === node.id || l.target === node.id ? 'rgba(0, 245, 255, 0.8)' : 'rgba(136, 136, 170, 0.1)'
						);
						graphInstance.linkWidth((l: KGEdge) =>
							l.source === node.id || l.target === node.id ? 2 : 0.3
						);
					}
				})
				.onBackgroundClick(() => {
					selectedNode = null;
					if (graphInstance) {
						graphInstance.nodeColor((n: KGNode) => getNodeColor(n.type));
						graphInstance.linkColor(() => 'rgba(136, 136, 170, 0.3)');
						graphInstance.linkWidth((l: KGEdge) => l.weight || 0.5);
					}
				})
				.graphData(safeGraph);

			if (graphInstance) {
				graphInstance.d3Force('charge')?.strength(-200);
			}

			resize = () => {
				if (container) {
					const rect = container.getBoundingClientRect();
					if (graphInstance) {
						graphInstance.width(rect.width).height(rect.height);
					}
				}
			};
			window.addEventListener('resize', resize);
		});

		return () => {
			if (resize) window.removeEventListener('resize', resize);
			if (graphInstance) {
				graphInstance._destructor?.();
				graphInstance = null;
			}
		};
	});

	$effect(() => {
		const g = safeGraph;
		if (graphInstance && g.nodes.length) {
			graphInstance.graphData(g);
		}
	});
</script>

<div class="relative w-full h-full">
	<div bind:this={containerEl} class="w-full h-full rounded-xl overflow-hidden"></div>

	{#if selectedNode}
		<div
			class="absolute z-50"
			style="left: {cardPos.x}px; top: {cardPos.y}px; transform: translate(-50%, -110%);"
		>
			<NodeCard node={selectedNode} onClose={() => selectedNode = null} />
		</div>
	{/if}
</div>
