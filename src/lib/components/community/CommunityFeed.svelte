<script lang="ts">
	import type { Doc } from '../../../../convex/_generated/dataModel';

	let {
		groupId = undefined,
		showHeader = true,
		posts = [] as Doc<'posts'>[],
	}: {
		groupId?: string;
		showHeader?: boolean;
		posts?: Doc<'posts'>[];
	} = $props();

	let tab = $state('latest');
</script>

<div class="space-y-6">
	{#if showHeader}
		<div class="flex items-center justify-between">
			<div class="flex gap-4">
				<button
					onclick={() => tab = 'latest'}
					class="text-sm font-medium transition-colors"
					style={tab === 'latest' ? 'color: var(--color-orange);' : 'color: var(--color-ink-dim);'}
				>
					Latest
				</button>
				<button
					onclick={() => tab = 'trending'}
					class="text-sm font-medium transition-colors"
					style={tab === 'trending' ? 'color: var(--color-orange);' : 'color: var(--color-ink-dim);'}
				>
					Trending
				</button>
				<button
					onclick={() => tab = 'questions'}
					class="text-sm font-medium transition-colors"
					style={tab === 'questions' ? 'color: var(--color-orange);' : 'color: var(--color-ink-dim);'}
				>
					Questions
				</button>
			</div>
			<button class="card px-4 py-2 text-sm font-medium transition-colors">
				+ New Post
			</button>
		</div>
	{/if}

	{#if posts.length === 0}
		<div class="text-center py-16">
			<p style="color: var(--color-ink-muted);">No posts yet. Be the first to start a discussion!</p>
		</div>
	{:else}
		{#each posts as post}
			<article class="card p-5 transition-all">
				<div class="flex items-start gap-3">
					<div class="flex-1 min-w-0">
						<div class="flex items-center gap-2 mb-1">
							{#if post.pinned}
								<span class="text-xs px-2 py-0.5" style="background: rgba(255, 113, 32, 0.1); color: var(--color-orange);">Pinned</span>
							{/if}
							<span class="text-xs uppercase tracking-wider" style="color: var(--color-ink-dim);">{post.content_type}</span>
						</div>
						<h3 class="font-semibold text-base">{post.title}</h3>
						<p class="text-sm mt-1 line-clamp-2" style="color: var(--color-ink-muted);">{post.content}</p>
						<div class="flex items-center gap-4 mt-3 text-xs" style="color: var(--color-ink-dim);">
							<span>{post.author_id}</span>
							<span>{new Date(post.created_at).toLocaleDateString()}</span>
							<span>{post.comment_count} comments</span>
							<span>{post.reaction_count} reactions</span>
						</div>
						{#if post.tags && post.tags.length > 0}
							<div class="flex gap-2 mt-2">
								{#each post.tags as tag}
									<span class="text-xs px-2 py-0.5" style="background: rgba(255, 113, 32, 0.1); color: var(--color-orange);">
										#{tag}
									</span>
								{/each}
							</div>
						{/if}
					</div>
				</div>
			</article>
		{/each}
	{/if}
</div>
