<script lang="ts">
	import { client } from '$lib/convex';
	import { api } from '../../../convex/_generated/api';
	import type { Doc } from '../../../convex/_generated/dataModel';

	let events = $state<Doc<'events'>[]>([]);

	$effect(() => {
		const unsub = client.subscribe(api.queries.events.list, {}).onUpdate((data: Doc<'events'>[]) => { events = data; });
		return unsub;
	});
</script>

<div class="w-full px-6 py-12 max-w-4xl mx-auto">
	<h1 class="text-2xl font-bold mb-2" style="color: var(--color-ink);">Events</h1>
	<p class="text-sm mb-6" style="color: var(--color-ink-muted);">Professional development events, workshops, and live sessions.</p>

	{#if events.length === 0}
		<div class="card p-8 text-center">
			<p style="color: var(--color-ink-muted);">No upcoming events. Check back soon.</p>
		</div>
	{:else}
		<div class="space-y-4">
			{#each events as event}
				<div class="card p-5">
					<div class="flex items-start justify-between">
						<div>
							<h3 class="font-semibold">{event.title}</h3>
							<p class="text-sm mt-1" style="color: var(--color-ink-muted);">{event.description}</p>
							<div class="flex gap-4 mt-3 text-xs" style="color: var(--color-ink-dim);">
								<span>📅 {new Date(event.start_time).toLocaleDateString()}</span>
								<span>📍 {event.meeting_url ? 'Online' : 'In-person'}</span>
								<span>👥 {event.max_attendees ? `${event.max_attendees} seats` : 'Unlimited'}</span>
							</div>
						</div>
						<a href="/events/{event._id}" class="text-sm whitespace-nowrap ml-4" style="color: var(--color-orange);">View →</a>
					</div>
				</div>
			{/each}
		</div>
	{/if}
</div>
