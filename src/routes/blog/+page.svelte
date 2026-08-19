<script lang="ts">
	import { client } from '$lib/convex';
	import { api } from '../../../convex/_generated/api';
	import type { Doc } from '../../../convex/_generated/dataModel';

	let posts = $state<Doc<'blog_posts'>[]>([]);

	$effect(() => {
		const unsub = client.subscribe(api.queries.blog.list, {}).onUpdate((data: Doc<'blog_posts'>[]) => { posts = data; });
		return unsub;
	});
</script>

<div class="w-full px-6 py-12 max-w-4xl mx-auto">
	<h1 class="text-2xl font-bold mb-2" style="color: var(--color-ink);">Blog</h1>
	<p class="text-sm mb-6" style="color: var(--color-ink-muted);">Articles, tutorials, and insights from the EduSafe.Space team.</p>

	{#if posts.length === 0}
		<div class="card p-8 text-center">
			<p style="color: var(--color-ink-muted);">No articles yet. Check back soon.</p>
		</div>
	{:else}
		<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
			{#each posts as post}
				<a href="/blog/{post._id}" class="card p-5 block transition-all">
					<p class="text-xs" style="color: var(--color-ink-dim);">{post.published_at ? new Date(post.published_at).toLocaleDateString() : 'Draft'}</p>
					<h3 class="font-semibold mt-1">{post.title}</h3>
					<p class="text-sm mt-2" style="color: var(--color-ink-muted);">{post.excerpt}</p>
					{#if post.tags}
						<div class="flex gap-1 mt-3">
							{#each post.tags as tag}
								<span class="text-xs px-2 py-0.5" style="background: rgba(255, 113, 32, 0.08); color: var(--color-orange);">{tag}</span>
							{/each}
						</div>
					{/if}
				</a>
			{/each}
		</div>
	{/if}
</div>
