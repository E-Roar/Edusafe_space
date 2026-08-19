<script lang="ts">
	import { client } from '$lib/convex';
	import { api } from '../../../convex/_generated/api';
	import type { Doc } from '../../../convex/_generated/dataModel';
	import CommunityFeed from '$lib/components/community/CommunityFeed.svelte';

	let posts = $state<Doc<'posts'>[]>([]);
	let events = $state<Doc<'events'>[]>([]);

	$effect(() => {
		const unsubs: (() => void)[] = [];
		unsubs.push(
			client.subscribe(api.queries.posts.list).onUpdate((data: Doc<'posts'>[]) => {
				posts = data;
			}),
		);
		unsubs.push(
			client.subscribe(api.queries.events.list).onUpdate((data: Doc<'events'>[]) => {
				events = data;
			}),
		);
		return () => { for (const fn of unsubs) fn(); };
	});
</script>

<div class="w-full px-6 py-12">
	<h1 class="text-3xl font-bold mb-2" style="color: var(--color-ink);">Community</h1>
	<p class="mb-8" style="color: var(--color-ink-muted);">Discuss courses, share resources, and connect with fellow learners.</p>

	<div class="grid grid-cols-1 md:grid-cols-4 gap-8">
		<aside class="md:col-span-1 space-y-4">
			<div class="card p-4">
				<h3 class="text-sm font-semibold mb-3 uppercase tracking-wider" style="color: var(--color-ink-muted);">Groups</h3>
				<nav class="space-y-2">
					<a href="/community" class="block text-sm font-medium" style="color: var(--color-orange);">All Posts</a>
					<a href="/graph" class="block text-sm" style="color: var(--color-ink-dim);">Knowledge Graph</a>
				</nav>
			</div>
			<div class="card p-4">
				<h3 class="text-sm font-semibold mb-3 uppercase tracking-wider" style="color: var(--color-ink-muted);">Events</h3>
				{#if events.length === 0}
					<p class="text-xs" style="color: var(--color-ink-dim);">No upcoming events.</p>
				{:else}
					<div class="space-y-3">
						{#each events as event}
							<div>
								<p class="text-sm font-medium">{event.title}</p>
								<p class="text-xs mt-0.5" style="color: var(--color-ink-dim);">{new Date(event.start_time).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
							</div>
						{/each}
						<a href="/community/events" class="block text-xs font-medium" style="color: var(--color-orange);">View all →</a>
					</div>
				{/if}
			</div>
		</aside>

		<div class="md:col-span-3">
			<CommunityFeed showHeader={true} posts={posts} />
		</div>
	</div>
</div>
