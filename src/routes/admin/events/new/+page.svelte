<script lang="ts">
	import { goto } from '$app/navigation';
	import { client } from '$lib/convex';
	import { api } from '../../../../../convex/_generated/api';
	import { auth } from '$lib/stores/auth';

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

	async function handleSubmit(e: Event) {
		e.preventDefault();
		saving = true;
		error = '';
		let user: any = null;
		auth.subscribe(u => user = u)();
		if (!user) { error = 'Not logged in'; saving = false; return; }

		const start = new Date(`${startDate}T${startTime}`).getTime();
		const end = new Date(`${endDate}T${endTime}`).getTime();
		if (!start || !end || end <= start) { error = 'Invalid dates'; saving = false; return; }

		try {
			const id = await client.mutation(api.mutations.events.create, {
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
				created_by: user._id,
			});
			goto(`/admin/events/${id}`);
		} catch (e: any) {
			error = e.message || 'Failed to create event';
		}
		saving = false;
	}
</script>

<div class="max-w-3xl">
	<h2 class="text-2xl font-bold mb-6" style="color: var(--color-ink);">Create Event</h2>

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
			<div class="space-y-1.5">
				<label class="text-xs" style="color: var(--color-ink-muted);">Max Attendees</label>
				<input type="number" bind:value={max_attendees}
					class="w-full px-3 py-2 text-sm border focus:outline-none"
					style="background: var(--color-paper); border-color: var(--color-border-mid); color: var(--color-ink);"
				/>
			</div>
		</div>

		<div class="grid grid-cols-2 gap-4">
			<div class="space-y-1.5">
				<label class="text-xs" style="color: var(--color-ink-muted);">Start Date</label>
				<input type="date" bind:value={startDate} required
					class="w-full px-3 py-2 text-sm border focus:outline-none"
					style="background: var(--color-paper); border-color: var(--color-border-mid); color: var(--color-ink);"
				/>
			</div>
			<div class="space-y-1.5">
				<label class="text-xs" style="color: var(--color-ink-muted);">Start Time</label>
				<input type="time" bind:value={startTime} required
					class="w-full px-3 py-2 text-sm border focus:outline-none"
					style="background: var(--color-paper); border-color: var(--color-border-mid); color: var(--color-ink);"
				/>
			</div>
		</div>

		<div class="grid grid-cols-2 gap-4">
			<div class="space-y-1.5">
				<label class="text-xs" style="color: var(--color-ink-muted);">End Date</label>
				<input type="date" bind:value={endDate} required
					class="w-full px-3 py-2 text-sm border focus:outline-none"
					style="background: var(--color-paper); border-color: var(--color-border-mid); color: var(--color-ink);"
				/>
			</div>
			<div class="space-y-1.5">
				<label class="text-xs" style="color: var(--color-ink-muted);">End Time</label>
				<input type="time" bind:value={endTime} required
					class="w-full px-3 py-2 text-sm border focus:outline-none"
					style="background: var(--color-paper); border-color: var(--color-border-mid); color: var(--color-ink);"
				/>
			</div>
		</div>

		<div class="space-y-1.5">
			<label class="text-xs" style="color: var(--color-ink-muted);">Meeting URL (optional)</label>
			<input type="url" bind:value={meeting_url}
				class="w-full px-3 py-2 text-sm border focus:outline-none"
				style="background: var(--color-paper); border-color: var(--color-border-mid); color: var(--color-ink);"
				placeholder="https://meet.google.com/..."
			/>
		</div>

		<div class="grid grid-cols-2 gap-4">
			<div class="space-y-1.5">
				<label class="text-xs" style="color: var(--color-ink-muted);">Price (cents, optional)</label>
				<input type="number" bind:value={price_cents}
					class="w-full px-3 py-2 text-sm border focus:outline-none"
					style="background: var(--color-paper); border-color: var(--color-border-mid); color: var(--color-ink);"
				/>
			</div>
			<div class="space-y-1.5">
				<label class="text-xs" style="color: var(--color-ink-muted);">Max Subscriptions</label>
				<input type="number" bind:value={max_subscriptions}
					class="w-full px-3 py-2 text-sm border focus:outline-none"
					style="background: var(--color-paper); border-color: var(--color-border-mid); color: var(--color-ink);"
				/>
			</div>
		</div>

		<div class="flex gap-4 pt-2">
			<label class="flex items-center gap-1.5 text-sm cursor-pointer">
				<input type="checkbox" bind:checked={whatsapp_enabled} />
				<span>Enable WhatsApp</span>
			</label>
			<label class="flex items-center gap-1.5 text-sm cursor-pointer">
				<input type="checkbox" bind:checked={qr_enabled} />
				<span>Enable QR Check-in</span>
			</label>
		</div>

		<button type="submit" disabled={saving}
			class="w-full mt-4 px-6 py-2 text-sm font-medium transition-colors disabled:opacity-50"
			style="background: var(--color-orange); color: #fff;"
		>
			{saving ? 'Creating...' : 'Create Event'}
		</button>
	</form>
</div>
