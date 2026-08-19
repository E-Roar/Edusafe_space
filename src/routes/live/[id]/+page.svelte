<script lang="ts">
	import { page } from '$app/stores';
	import LiveCanvas from '$lib/components/student/LiveCanvas.svelte';

	const sessionId = $page.params.id;
</script>

<div class="h-[calc(100vh-4rem)] flex flex-col">
	<div class="flex items-center justify-between px-6 py-3 border-b" style="border-color: var(--color-border); background: #fff;">
		<div>
			<h1 class="text-sm font-semibold">Live Session</h1>
			<p class="text-xs" style="color: var(--color-ink-dim);">Session #{sessionId}</p>
		</div>
		<div class="flex items-center gap-3">
			<span class="w-2 h-2" style="background: var(--color-orange);"></span>
			<span class="text-xs" style="color: var(--color-orange);">Live</span>
		</div>
	</div>
	<div class="flex-1 p-4">
		<LiveCanvas sessionId={sessionId} />
	</div>
</div>
