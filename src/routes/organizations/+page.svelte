<script lang="ts">
	import { client } from '$lib/convex';
	import { api } from '../../../convex/_generated/api';
	import type { Doc } from '../../../convex/_generated/dataModel';

	let orgs = $state<Doc<'organizations'>[]>([]);

	$effect(() => {
		const unsub = client.subscribe(api.queries.organizations.list, {}).onUpdate((data: Doc<'organizations'>[]) => { orgs = data; });
		return unsub;
	});
</script>

<div class="w-full px-6 py-12 max-w-4xl mx-auto">
	<h1 class="text-2xl font-bold mb-2" style="color: var(--color-ink);">Organizations</h1>
	<p class="text-sm mb-6" style="color: var(--color-ink-muted);">Partner companies and institutions using EduSafe.Space.</p>

	{#if orgs.length === 0}
		<div class="card p-8 text-center">
			<p style="color: var(--color-ink-muted);">No organizations yet.</p>
		</div>
	{:else}
		<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
			{#each orgs as org}
				<div class="card p-5">
					<h3 class="font-semibold">{org.name}</h3>
					<p class="text-sm mt-1" style="color: var(--color-ink-muted);">{org.description}</p>
					<div class="flex gap-3 mt-3 text-xs" style="color: var(--color-ink-dim);">
						{#if org.website}
							<a href={org.website} target="_blank" style="color: var(--color-orange);">Website →</a>
						{/if}
					</div>
				</div>
			{/each}
		</div>
	{/if}
</div>
