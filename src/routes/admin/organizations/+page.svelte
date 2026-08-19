<script lang="ts">
	import { client } from '$lib/convex';
	import { api } from '../../../../convex/_generated/api';
	import type { Doc } from '../../../../convex/_generated/dataModel';

	let orgs = $state<Doc<'organizations'>[]>([]);
	let editingId = $state<string | null>(null);
	let creating = $state(false);

	let formName = $state('');
	let formSlug = $state('');
	let formType: 'school' | 'business' | 'institute' | 'other' = 'school';
	let formStatus: 'active' | 'inactive' = 'active';
	let formDomain = $state('');
	let formWebsite = $state('');
	let formDescription = $state('');

	$effect(() => {
		const unsub = client.subscribe(api.queries.organizations.list, {}).onUpdate((d: Doc<'organizations'>[]) => orgs = d);
		return unsub;
	});

	function resetForm() {
		formName = ''; formSlug = ''; formType = 'school'; formStatus = 'active';
		formDomain = ''; formWebsite = ''; formDescription = '';
	}

	function startCreate() { resetForm(); editingId = null; creating = true; }

	function startEdit(o: Doc<'organizations'>) {
		creating = false; editingId = o._id;
		formName = o.name; formSlug = o.slug; formType = o.type; formStatus = o.status;
		formDomain = o.domain || ''; formWebsite = o.website || ''; formDescription = o.description || '';
	}

	function cancel() { editingId = null; creating = false; }

	async function save() {
		const payload = {
			name: formName, slug: formSlug, type: formType, status: formStatus,
			domain: formDomain || undefined, website: formWebsite || undefined,
			description: formDescription || undefined,
		};
		if (creating) await client.mutation(api.mutations.organizations.create, payload);
		else if (editingId) await client.mutation(api.mutations.organizations.update, { id: editingId, ...payload });
		cancel();
	}

	async function handleDelete(id: string) {
		if (!confirm('Delete this organization?')) return;
		await client.mutation(api.mutations.organizations.remove, { id });
	}
</script>

<div class="max-w-5xl">
	<div class="flex items-center justify-between mb-6">
		<h1 class="text-2xl font-bold" style="color: var(--color-ink);">Organizations</h1>
		<button onclick={startCreate} class="px-3 py-1.5 text-sm font-medium" style="background: var(--color-orange); color: #fff;">+ Add Org</button>
	</div>

	{#if creating || editingId}
		<div class="card p-4 mb-6 space-y-3">
			<h3 class="text-sm font-semibold" style="color: var(--color-ink);">{creating ? 'New Organization' : 'Edit Organization'}</h3>
			<div class="grid grid-cols-2 gap-3">
				<div class="space-y-1">
					<label class="text-xs font-medium" style="color: var(--color-ink-muted);">Name</label>
					<input bind:value={formName} class="w-full px-2 py-1.5 text-sm border" style="background: var(--color-paper); border-color: var(--color-border-mid);" />
				</div>
				<div class="space-y-1">
					<label class="text-xs font-medium" style="color: var(--color-ink-muted);">Slug</label>
					<input bind:value={formSlug} class="w-full px-2 py-1.5 text-sm border" style="background: var(--color-paper); border-color: var(--color-border-mid);" />
				</div>
				<div class="space-y-1">
					<label class="text-xs font-medium" style="color: var(--color-ink-muted);">Type</label>
					<select bind:value={formType} class="w-full px-2 py-1.5 text-sm border" style="background: var(--color-paper); border-color: var(--color-border-mid);">
						<option value="school">School</option><option value="business">Business</option><option value="institute">Institute</option><option value="other">Other</option>
					</select>
				</div>
				<div class="space-y-1">
					<label class="text-xs font-medium" style="color: var(--color-ink-muted);">Status</label>
					<select bind:value={formStatus} class="w-full px-2 py-1.5 text-sm border" style="background: var(--color-paper); border-color: var(--color-border-mid);">
						<option value="active">Active</option><option value="inactive">Inactive</option>
					</select>
				</div>
				<div class="space-y-1">
					<label class="text-xs font-medium" style="color: var(--color-ink-muted);">Domain</label>
					<input bind:value={formDomain} class="w-full px-2 py-1.5 text-sm border" style="background: var(--color-paper); border-color: var(--color-border-mid);" />
				</div>
				<div class="space-y-1">
					<label class="text-xs font-medium" style="color: var(--color-ink-muted);">Website</label>
					<input bind:value={formWebsite} class="w-full px-2 py-1.5 text-sm border" style="background: var(--color-paper); border-color: var(--color-border-mid);" />
				</div>
				<div class="col-span-2 space-y-1">
					<label class="text-xs font-medium" style="color: var(--color-ink-muted);">Description</label>
					<textarea bind:value={formDescription} rows="2" class="w-full px-2 py-1.5 text-sm border" style="background: var(--color-paper); border-color: var(--color-border-mid);"></textarea>
				</div>
			</div>
			<div class="flex justify-end gap-2 pt-2">
				<button onclick={cancel} class="px-3 py-1.5 text-xs" style="color: var(--color-ink-dim);">Cancel</button>
				<button onclick={save} class="px-3 py-1.5 text-xs font-medium" style="background: var(--color-orange); color: #fff;">{creating ? 'Create' : 'Save'}</button>
			</div>
		</div>
	{/if}

	<div class="card overflow-hidden">
		<table class="w-full text-sm">
			<thead>
				<tr class="text-left" style="background: rgba(255, 113, 32, 0.06);">
					<th class="p-3 font-medium" style="color: var(--color-ink-muted);">Name</th>
					<th class="p-3 font-medium" style="color: var(--color-ink-muted);">Type</th>
					<th class="p-3 font-medium" style="color: var(--color-ink-muted);">Domain</th>
					<th class="p-3 font-medium" style="color: var(--color-ink-muted);">Status</th>
					<th class="p-3 font-medium" style="color: var(--color-ink-muted);">Actions</th>
				</tr>
			</thead>
			<tbody>
				{#each orgs as o}
					<tr class="border-t" style="border-color: rgba(255, 113, 32, 0.08);">
						<td class="p-3 font-medium">{o.name}</td>
						<td class="p-3"><span class="text-xs px-2 py-0.5" style="background: rgba(255, 113, 32, 0.1); color: var(--color-orange);">{o.type}</span></td>
						<td class="p-3" style="color: var(--color-ink-muted);">{o.domain || '—'}</td>
						<td class="p-3"><span class="text-xs px-2 py-0.5" style="background: {o.status === 'active' ? 'rgba(39,174,96,0.1)' : 'rgba(192,57,43,0.1)'}; color: {o.status === 'active' ? '#27ae60' : '#c0392b'};">{o.status}</span></td>
						<td class="p-3 flex gap-2">
							<button onclick={() => startEdit(o)} class="text-xs underline" style="color: var(--color-orange);">Edit</button>
							<button onclick={() => handleDelete(o._id)} class="text-xs" style="color: #c0392b;">Delete</button>
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
</div>
