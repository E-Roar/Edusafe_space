<script lang="ts">
	import { page } from '$app/stores';
	import CommunityFeed from '$lib/components/community/CommunityFeed.svelte';

	const groupId = $page.params.id;
</script>

<div class="w-full px-6 py-12">
	<h1 class="text-2xl font-bold mb-6" style="color: var(--color-ink);">Group</h1>
	<div class="card p-6 mb-6">
		<h2 class="text-lg font-semibold">Group #{groupId}</h2>
		<p class="text-sm mt-1" style="color: var(--color-ink-dim);">Group description</p>
	</div>
	<CommunityFeed groupId={groupId} showHeader={true} />
</div>
