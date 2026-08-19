<script lang="ts">
	import { client } from '$lib/convex';
	import { api } from '../../../../convex/_generated/api';
	import type { Doc } from '../../../../convex/_generated/dataModel';
	import { auth } from '$lib/stores/auth';

	let events = $state<Doc<'events'>[]>([]);
	let authUser = $state<unknown>(null);
	let convexUser = $state<any | null>(null);

	$effect(() => {
		const unsub = auth.subscribe(u => authUser = u);
		return unsub;
	});

	$effect(() => {
		const email = (authUser as any)?.email;
		if (!email) { convexUser = null; return; }
		const unsub = client.subscribe(api.queries.users.getByEmail, { email }).onUpdate((u: any) => {
			convexUser = u;
		});
		return unsub;
	});

	$effect(() => {
		const unsub = client.subscribe(api.queries.events.list, {}).onUpdate((data: Doc<'events'>[]) => { events = data; });
		return unsub;
	});

	async function deleteEvent(id: string) {
		if (!confirm('Delete this event?')) return;
		if (!convexUser) { alert('You must be logged in to delete events.'); return; }
		await client.mutation(api.mutations.events.remove, { id: id as any, userId: convexUser._id as any });
	}
</script>

<div class="max-w-5xl">
	<div class="flex items-center justify-between mb-6">
		<div>
			<h1 class="text-2xl font-bold" style="color: var(--color-ink);">Events</h1>
			<p class="text-sm mt-0.5" style="color: var(--color-ink-muted);">Manage workshops, webinars, and live sessions.</p>
		</div>
		<a
			href="/admin/events/new"
			class="px-4 py-2 text-sm font-medium transition-colors"
			style="background: var(--color-orange); color: #fff;"
		>
			+ Create Event
		</a>
	</div>

	<div class="space-y-3">
		{#each events as e}
			<div class="card p-4 flex items-center justify-between">
				<div>
					<h3 class="font-semibold">{e.title}</h3>
					<p class="text-xs mt-0.5" style="color: var(--color-ink-dim);">
						{new Date(e.start_time).toLocaleDateString()} · {e.type} · {e.max_attendees ?? '∞'} spots
					</p>
				</div>
				<div class="flex gap-2">
					<a
						href="/admin/events/{e._id}"
						class="px-3 py-1 text-xs transition-colors"
						style="background: rgba(255, 113, 32, 0.1); color: var(--color-orange);"
					>
						Edit
					</a>
					<button
						onclick={() => deleteEvent(e._id)}
						class="px-3 py-1 text-xs transition-colors"
						style="background: rgba(255, 113, 32, 0.1); color: var(--color-orange);"
					>
						Delete
					</button>
				</div>
			</div>
		{:else}
			<div class="card p-8 text-center">
				<p style="color: var(--color-ink-muted);">No events yet.</p>
				<p class="text-sm mt-1" style="color: var(--color-ink-dim);">Create your first event to get started.</p>
			</div>
		{/each}
	</div>
</div>
