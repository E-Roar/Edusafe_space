<script lang="ts">
	import { client } from '$lib/convex';
	import { api } from '../../../../convex/_generated/api';
	import type { Doc } from '../../../../convex/_generated/dataModel';

	let events = $state<Doc<'events'>[]>([]);

	$effect(() => {
		const unsub = client.subscribe(api.queries.events.list).onUpdate((data: Doc<'events'>[]) => {
			events = data;
		});
		return unsub;
	});
</script>

<div class="w-full px-6 py-12">
	<h1 class="text-2xl font-bold mb-2" style="color: var(--color-ink);">Events</h1>
	<p class="mb-8" style="color: var(--color-ink-muted);">Upcoming live sessions, workshops, and community events.</p>

	<div class="grid gap-4">
		{#each events as event}
			<div class="card p-5 transition-all">
				<div class="flex items-center justify-between">
					<div>
						<h3 class="font-semibold">{event.title}</h3>
						<p class="text-xs mt-1" style="color: var(--color-ink-dim);">{new Date(event.start_time).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })} · {event.type}</p>
						<p class="text-sm mt-2" style="color: var(--color-ink-muted);">{event.description}</p>
					</div>
					<button class="px-4 py-2 text-sm font-medium transition-colors events-join-btn shrink-0" style="background: var(--color-orange); color: #fff;">
						Join
					</button>
				</div>
			</div>
		{:else}
			<div class="text-center py-20">
				<p style="color: var(--color-ink-muted);">No upcoming events.</p>
				<p class="text-sm mt-1" style="color: var(--color-ink-dim);">Events will appear here once scheduled.</p>
			</div>
		{/each}
	</div>
</div>

<style>
	.events-join-btn:hover { background: #d4943e; }
</style>
