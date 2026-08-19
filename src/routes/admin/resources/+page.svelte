<script lang="ts">
	import { client } from '$lib/convex';
	import { api } from '../../../../convex/_generated/api';
	import type { Doc } from '../../../../convex/_generated/dataModel';

	let resources = $state<Doc<'resources'>[]>([]);
	let courses = $state<Doc<'courses'>[]>([]);
	let users = $state<Doc<'users'>[]>([]);
	let editingId = $state<string | null>(null);
	let creating = $state(false);

	let formTitle = $state(''); let formDesc = $state('');
	let formType: 'article' | 'pdf' | 'video' | 'link' | 'file' = 'link';
	let formUrl = $state(''); let formTags = $state('');
	let formCourse = $state(''); let formAuthor = $state(''); let formPublished = $state(false);

	$effect(() => {
		const unsubs: (() => void)[] = [];
		unsubs.push(client.subscribe(api.queries.resources.list, {}).onUpdate((d: Doc<'resources'>[]) => resources = d));
		unsubs.push(client.subscribe(api.queries.courses.list, {}).onUpdate((d: Doc<'courses'>[]) => courses = d));
		unsubs.push(client.subscribe(api.queries.users.list, {}).onUpdate((d: Doc<'users'>[]) => users = d));
		return () => { for (const fn of unsubs) fn(); };
	});

	function resetForm() {
		formTitle = ''; formDesc = ''; formType = 'link'; formUrl = '';
		formTags = ''; formCourse = ''; formAuthor = ''; formPublished = false;
	}

	function startCreate() { resetForm(); editingId = null; creating = true; }

	function startEdit(r: Doc<'resources'>) {
		creating = false; editingId = r._id;
		formTitle = r.title; formDesc = r.description || ''; formType = r.type;
		formUrl = r.url || ''; formTags = (r.tags || []).join(', ');
		formCourse = r.course_id || ''; formAuthor = r.created_by; formPublished = r.published;
	}

	function cancel() { editingId = null; creating = false; }

	async function save() {
		const payload = {
			title: formTitle, type: formType,
			description: formDesc || undefined, url: formUrl || undefined,
			tags: formTags ? formTags.split(',').map(s => s.trim()).filter(Boolean) : undefined,
			course_id: formCourse || undefined, published: formPublished,
		};
		if (creating) {
			await client.mutation(api.mutations.resources.create, {
				...payload,
				created_by: formAuthor as any,
			});
		} else if (editingId) {
			await client.mutation(api.mutations.resources.update, { id: editingId, ...payload });
		}
		cancel();
	}

	async function handleDelete(id: string) {
		if (!confirm('Delete this resource?')) return;
		await client.mutation(api.mutations.resources.remove, { id });
	}
</script>

<div class="max-w-5xl">
	<div class="flex items-center justify-between mb-6">
		<h1 class="text-2xl font-bold" style="color: var(--color-ink);">Resources</h1>
		<button onclick={startCreate} class="px-3 py-1.5 text-sm font-medium" style="background: var(--color-orange); color: #fff;">+ Add Resource</button>
	</div>

	{#if creating || editingId}
		<div class="card p-4 mb-6 space-y-3">
			<h3 class="text-sm font-semibold" style="color: var(--color-ink);">{creating ? 'New Resource' : 'Edit Resource'}</h3>
			<div class="grid grid-cols-2 gap-3">
				<div class="space-y-1"><label class="text-xs font-medium" style="color: var(--color-ink-muted);">Title</label><input bind:value={formTitle} class="w-full px-2 py-1.5 text-sm border" style="background: var(--color-paper); border-color: var(--color-border-mid);" /></div>
				<div class="space-y-1">
					<label class="text-xs font-medium" style="color: var(--color-ink-muted);">Type</label>
					<select bind:value={formType} class="w-full px-2 py-1.5 text-sm border" style="background: var(--color-paper); border-color: var(--color-border-mid);">
						<option value="article">Article</option><option value="pdf">PDF</option><option value="video">Video</option><option value="link">Link</option><option value="file">File</option>
					</select>
				</div>
				<div class="col-span-2 space-y-1"><label class="text-xs font-medium" style="color: var(--color-ink-muted);">Description</label><textarea bind:value={formDesc} rows="2" class="w-full px-2 py-1.5 text-sm border" style="background: var(--color-paper); border-color: var(--color-border-mid);"></textarea></div>
				<div class="col-span-2 space-y-1"><label class="text-xs font-medium" style="color: var(--color-ink-muted);">URL</label><input bind:value={formUrl} class="w-full px-2 py-1.5 text-sm border" style="background: var(--color-paper); border-color: var(--color-border-mid);" /></div>
				<div class="space-y-1"><label class="text-xs font-medium" style="color: var(--color-ink-muted);">Tags (comma-separated)</label><input bind:value={formTags} class="w-full px-2 py-1.5 text-sm border" style="background: var(--color-paper); border-color: var(--color-border-mid);" /></div>
				<div class="space-y-1"><label class="text-xs font-medium" style="color: var(--color-ink-muted);">Course ID</label><input bind:value={formCourse} class="w-full px-2 py-1.5 text-sm border" style="background: var(--color-paper); border-color: var(--color-border-mid);" /></div>
				{#if creating}
					<div class="space-y-1"><label class="text-xs font-medium" style="color: var(--color-ink-muted);">Created By (user ID)</label><input bind:value={formAuthor} class="w-full px-2 py-1.5 text-sm border" style="background: var(--color-paper); border-color: var(--color-border-mid);" /></div>
				{/if}
				<div class="space-y-1 flex items-center gap-2 pt-4"><input type="checkbox" bind:checked={formPublished} /><label class="text-xs font-medium" style="color: var(--color-ink-muted);">Published</label></div>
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
					<th class="p-3 font-medium" style="color: var(--color-ink-muted);">Title</th>
					<th class="p-3 font-medium" style="color: var(--color-ink-muted);">Type</th>
					<th class="p-3 font-medium" style="color: var(--color-ink-muted);">Published</th>
					<th class="p-3 font-medium" style="color: var(--color-ink-muted);">URL</th>
					<th class="p-3 font-medium" style="color: var(--color-ink-muted);">Actions</th>
				</tr>
			</thead>
			<tbody>
				{#each resources as r}
					<tr class="border-t" style="border-color: rgba(255, 113, 32, 0.08);">
						<td class="p-3">{r.title}</td>
						<td class="p-3"><span class="text-xs px-2 py-0.5" style="background: rgba(255, 113, 32, 0.1); color: var(--color-orange);">{r.type}</span></td>
						<td class="p-3"><span class="text-xs px-2 py-0.5" style="background: {r.published ? 'rgba(39,174,96,0.1)' : 'rgba(255, 113, 32, 0.1)'}; color: {r.published ? '#27ae60' : 'var(--color-orange)'};">{r.published ? 'Yes' : 'No'}</span></td>
						<td class="p-3">{#if r.url}<a href={r.url} target="_blank" style="color: var(--color-orange);">Open</a>{:else}—{/if}</td>
						<td class="p-3 flex gap-2">
							<button onclick={() => startEdit(r)} class="text-xs underline" style="color: var(--color-orange);">Edit</button>
							<button onclick={() => handleDelete(r._id)} class="text-xs" style="color: #c0392b;">Delete</button>
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
</div>
