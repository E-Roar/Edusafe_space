<script lang="ts">
	import { client } from '$lib/convex';
	import { api } from '../../../../convex/_generated/api';
	import type { Doc } from '../../../../convex/_generated/dataModel';

	let posts = $state<Doc<'blog_posts'>[]>([]);
	let users = $state<Doc<'users'>[]>([]);
	let editingId = $state<string | null>(null);
	let creating = $state(false);

	let formTitle = $state(''); let formSlug = $state(''); let formContent = $state('');
	let formExcerpt = $state(''); let formTags = $state(''); let formAuthor = $state('');
	let formPublished = $state(false); let formPublishedAt = $state('');

	$effect(() => {
		const unsubs: (() => void)[] = [];
		unsubs.push(client.subscribe(api.queries.blog.list, {}).onUpdate((d: Doc<'blog_posts'>[]) => posts = d));
		unsubs.push(client.subscribe(api.queries.users.list, {}).onUpdate((d: Doc<'users'>[]) => users = d));
		return () => { for (const fn of unsubs) fn(); };
	});

	function resetForm() {
		formTitle = ''; formSlug = ''; formContent = ''; formExcerpt = '';
		formTags = ''; formAuthor = ''; formPublished = false; formPublishedAt = '';
	}

	function startCreate() { resetForm(); editingId = null; creating = true; }

	function startEdit(p: Doc<'blog_posts'>) {
		creating = false; editingId = p._id;
		formTitle = p.title; formSlug = p.slug; formContent = p.content;
		formExcerpt = p.excerpt || ''; formTags = (p.tags || []).join(', ');
		formAuthor = p.author_id; formPublished = p.published;
		formPublishedAt = p.published_at ? new Date(p.published_at).toISOString().slice(0, 16) : '';
	}

	function cancel() { editingId = null; creating = false; }

	async function save() {
		const payload = {
			title: formTitle, slug: formSlug, content: formContent,
			excerpt: formExcerpt || undefined,
			tags: formTags ? formTags.split(',').map(s => s.trim()).filter(Boolean) : undefined,
			author_id: formAuthor as any, published: formPublished,
			published_at: formPublishedAt ? new Date(formPublishedAt).getTime() : undefined,
		};
		if (creating) await client.mutation(api.mutations.blog.create, payload);
		else if (editingId) await client.mutation(api.mutations.blog.update, { id: editingId, ...payload });
		cancel();
	}

	async function handleDelete(id: string) {
		if (!confirm('Delete this post?')) return;
		await client.mutation(api.mutations.blog.remove, { id });
	}
</script>

<div class="max-w-5xl">
	<div class="flex items-center justify-between mb-6">
		<h1 class="text-2xl font-bold" style="color: var(--color-ink);">Blog</h1>
		<button onclick={startCreate} class="px-3 py-1.5 text-sm font-medium" style="background: var(--color-orange); color: #fff;">+ New Post</button>
	</div>

	{#if creating || editingId}
		<div class="card p-4 mb-6 space-y-3">
			<h3 class="text-sm font-semibold" style="color: var(--color-ink);">{creating ? 'New Post' : 'Edit Post'}</h3>
			<div class="grid grid-cols-2 gap-3">
				<div class="space-y-1"><label class="text-xs font-medium" style="color: var(--color-ink-muted);">Title</label><input bind:value={formTitle} class="w-full px-2 py-1.5 text-sm border" style="background: var(--color-paper); border-color: var(--color-border-mid);" /></div>
				<div class="space-y-1"><label class="text-xs font-medium" style="color: var(--color-ink-muted);">Slug</label><input bind:value={formSlug} class="w-full px-2 py-1.5 text-sm border" style="background: var(--color-paper); border-color: var(--color-border-mid);" /></div>
				<div class="col-span-2 space-y-1"><label class="text-xs font-medium" style="color: var(--color-ink-muted);">Content</label><textarea bind:value={formContent} rows="4" class="w-full px-2 py-1.5 text-sm border" style="background: var(--color-paper); border-color: var(--color-border-mid); font-family: monospace;"></textarea></div>
				<div class="col-span-2 space-y-1"><label class="text-xs font-medium" style="color: var(--color-ink-muted);">Excerpt</label><textarea bind:value={formExcerpt} rows="2" class="w-full px-2 py-1.5 text-sm border" style="background: var(--color-paper); border-color: var(--color-border-mid);"></textarea></div>
				<div class="space-y-1"><label class="text-xs font-medium" style="color: var(--color-ink-muted);">Tags (comma-separated)</label><input bind:value={formTags} class="w-full px-2 py-1.5 text-sm border" style="background: var(--color-paper); border-color: var(--color-border-mid);" /></div>
				<div class="space-y-1"><label class="text-xs font-medium" style="color: var(--color-ink-muted);">Author ID</label><input bind:value={formAuthor} class="w-full px-2 py-1.5 text-sm border" style="background: var(--color-paper); border-color: var(--color-border-mid);" /></div>
				<div class="space-y-1 flex items-center gap-2 pt-4"><input type="checkbox" bind:checked={formPublished} /><label class="text-xs font-medium" style="color: var(--color-ink-muted);">Published</label></div>
				<div class="space-y-1"><label class="text-xs font-medium" style="color: var(--color-ink-muted);">Publish Date</label><input type="datetime-local" bind:value={formPublishedAt} class="w-full px-2 py-1.5 text-sm border" style="background: var(--color-paper); border-color: var(--color-border-mid);" /></div>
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
					<th class="p-3 font-medium" style="color: var(--color-ink-muted);">Status</th>
					<th class="p-3 font-medium" style="color: var(--color-ink-muted);">Published</th>
					<th class="p-3 font-medium" style="color: var(--color-ink-muted);">Actions</th>
				</tr>
			</thead>
			<tbody>
				{#each posts as p}
					<tr class="border-t" style="border-color: rgba(255, 113, 32, 0.08);">
						<td class="p-3">{p.title}</td>
						<td class="p-3">
							<span class="text-xs px-2 py-0.5" style="background: {p.published ? 'rgba(39,174,96,0.1)' : 'rgba(255, 113, 32, 0.1)'}; color: {p.published ? '#27ae60' : 'var(--color-orange)'};">
								{p.published ? 'Published' : 'Draft'}
							</span>
						</td>
						<td class="p-3" style="color: var(--color-ink-muted);">{p.published_at ? new Date(p.published_at).toLocaleDateString() : '—'}</td>
						<td class="p-3 flex gap-2">
							<button onclick={() => startEdit(p)} class="text-xs underline" style="color: var(--color-orange);">Edit</button>
							<button onclick={() => handleDelete(p._id)} class="text-xs" style="color: #c0392b;">Delete</button>
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
</div>
