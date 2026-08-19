<script lang="ts">
	import { onMount } from 'svelte';
	import { browser } from '$app/environment';

	let {
		sessionId = '',
		readonly = false,
		onCanvasChange = (_data: any) => {},
	} = $props();

	let containerEl: HTMLDivElement;
	let loaded = $state(false);

	onMount(async () => {
		if (!browser) return;

		// Dynamically create an iframe to Excalidraw or self-hosted instance
		const iframe = document.createElement('iframe');
		iframe.src = 'https://excalidraw.com'; // In production, self-host
		iframe.className = 'w-full h-full rounded-xl border-0';
		iframe.allow = 'clipboard-read; clipboard-write';
		iframe.style.background = '#f4efe6';

		containerEl.appendChild(iframe);
		loaded = true;

		// Communication with Excalidraw via postMessage
		window.addEventListener('message', (e) => {
			if (e.data?.type === 'excalidraw-api:ready') {
				// Ready to sync
			}
			if (e.data?.type === 'excalidraw-api:sceneChanged') {
				onCanvasChange(e.data.payload);
			}
		});
	});
</script>

<div bind:this={containerEl} class="w-full h-full min-h-[500px] overflow-hidden card">
	{#if !loaded}
		<div class="flex items-center justify-center h-full" style="color: var(--color-ink-muted);">
			<span>Loading canvas...</span>
		</div>
	{/if}
</div>
