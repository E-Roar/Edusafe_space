<script lang="ts">
	import { goto } from '$app/navigation';
	import { client } from '$lib/convex';
	import { api } from '../../../../../convex/_generated/api';
	import type { Doc } from '../../../../../convex/_generated/dataModel';
	import { auth } from '$lib/stores/auth';

	let { params }: { params: Record<string, string> } = $props();
	let eventId = $derived(params.id);

	let event = $state<Doc<'events'> | null>(null);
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

	let title = $state('');
	let description = $state('');
	let type = $state('workshop');
	let startDate = $state('');
	let startTime = $state('');
	let endDate = $state('');
	let endTime = $state('');
	let meeting_url = $state('');
	let max_attendees = $state<number | undefined>(undefined);
	let whatsapp_enabled = $state(false);
	let qr_enabled = $state(false);
	let price_cents = $state<number | undefined>(undefined);
	let max_subscriptions = $state<number | undefined>(undefined);
	let saving = $state(false);
	let error = $state('');

	$effect(() => {
		if (!eventId) return;
		const unsub = client.subscribe(api.queries.events.get, { id: eventId as any }).onUpdate((data: Doc<'events'> | null) => {
			event = data;
			if (data) {
				title = data.title;
				description = data.description;
				type = data.type;
				const s = new Date(data.start_time);
				const e = new Date(data.end_time);
				startDate = s.toISOString().slice(0, 10);
				startTime = s.toISOString().slice(11, 16);
				endDate = e.toISOString().slice(0, 10);
				endTime = e.toISOString().slice(11, 16);
				meeting_url = data.meeting_url || '';
				max_attendees = data.max_attendees;
				whatsapp_enabled = data.whatsapp_enabled || false;
				qr_enabled = data.qr_enabled || false;
				price_cents = data.price_cents;
				max_subscriptions = data.max_subscriptions;
			}
		});
		return unsub;
	});

	async function handleSubmit(e: Event) {
		e.preventDefault();
		saving = true;
		error = '';

		const start = new Date(`${startDate}T${startTime}`).getTime();
		const end = new Date(`${endDate}T${endTime}`).getTime();
		if (!start || !end || end <= start) { error = 'Invalid dates'; saving = false; return; }

		try {
			await client.mutation(api.mutations.events.update, {
				id: eventId as any,
				userId: convexUser._id as any,
				title, description,
				type: type as any,
				start_time: start,
				end_time: end,
				meeting_url: meeting_url || undefined,
				max_attendees,
				whatsapp_enabled,
				qr_enabled,
				price_cents,
				max_subscriptions,
			});
			goto('/admin/events');
		} catch (e: any) {
			error = e.message || 'Failed to update event';
		}
		saving = false;
	}
</script>

<div class="max-w-3xl">
	<h2 class="text-2xl font-bold mb-6" style="color: var(--color-ink);">Edit Event</h2>

	{#if error}
		<div class="mb-4 px-4 py-3 text-sm" style="background: rgba(255, 113, 32, 0.1); border: 1px solid rgba(255, 113, 32, 0.2); color: var(--color-orange);">
			{error}
		</div>
	{/if}

	<form onsubmit={handleSubmit} class="card p-6 space-y-4">
		<div class="space-y-1.5">
			<label class="text-xs" style="color: var(--color-ink-muted);">Title</label>
			<input type="text" bind:value={title} required
				class="w-full px-3 py-2 text-sm border focus:outline-none"
				style="background: var(--color-paper); border-color: var(--color-border-mid); color: var(--color-ink);"
			/>
		</div>

		<div class="space-y-1.5">
			<label class="text-xs" style="color: var(--color-ink-muted);">Description</label>
			<textarea bind:value={description} rows={4}
				class="w-full px-3 py-2 text-sm border focus:outline-none resize-y"
				style="background: var(--color-paper); border-color: var(--color-border-mid); color: var(--color-ink);"
			></textarea>
		</div>

		<div class="grid grid-cols-2 gap-4">
			<div class="space-y-1.5">
				<label class="text-xs" style="color: var(--color-ink-muted);">Type</label>
				<select bind:value={type}
					class="w-full px-3 py-2 text-sm border focus:outline-none"
					style="background: var(--color-paper); border-color: var(--color-border-mid); color: var(--color-ink);"
				>
					<option value="workshop">Workshop</option>
					<option value="live_session">Live Session</option>
					<option value="webinar">Webinar</option>
					<option value="social">Social</option>
				</select>
			</div>
		</div>

		<div class="grid grid-cols-2 gap-4">
			<div class="space-y-1.5">
				<label class="text-xs" style="color: var(--color-ink-muted);">Start Date</label>
				<input type="date" bind:value={startDate}
					class="w-full px-3 py-2 text-sm border focus:outline-none"
					style="background: var(--color-paper); border-color: var(--color-border-mid); color: var(--color-ink);"
				/>
			</div>
			<div class="space-y-1.5">
				<label class="text-xs" style="color: var(--color-ink-muted);">Start Time</label>
				<input type="time" bind:value={startTime}
					class="w-full px-3 py-2 text-sm border focus:outline-none"
					style="background: var(--color-paper); border-color: var(--color-border-mid); color: var(--color-ink);"
				/>
			</div>
		</div>
		<div class="grid grid-cols-2 gap-4">
			<div class="space-y-1.5">
				<label class="text-xs" style="color: var(--color-ink-muted);">End Date</label>
				<input type="date" bind:value={endDate}
					class="w-full px-3 py-2 text-sm border focus:outline-none"
					style="background: var(--color-paper); border-color: var(--color-border-mid); color: var(--color-ink);"
				/>
			</div>
			<div class="space-y-1.5">
				<label class="text-xs" style="color: var(--color-ink-muted);">End Time</label>
				<input type="time" bind:value={endTime}
					class="w-full px-3 py-2 text-sm border focus:outline-none"
					style="background: var(--color-paper); border-color: var(--color-border-mid); color: var(--color-ink);"
				/>
			</div>
		</div>

		<button type="submit" disabled={saving}
			class="w-full mt-4 px-6 py-2 text-sm font-medium transition-colors disabled:opacity-50"
			style="background: var(--color-orange); color: #fff;"
		>
			{saving ? 'Saving...' : 'Save Changes'}
		</button>
	</form>
</div>
