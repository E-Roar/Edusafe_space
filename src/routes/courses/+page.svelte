<script lang="ts">
	import { client } from '$lib/convex';
	import { api } from '../../../convex/_generated/api';
	import type { Doc } from '../../../convex/_generated/dataModel';

	let courses = $state<Doc<'courses'>[]>([]);

	$effect(() => {
		const unsub = client.subscribe(api.queries.courses.list).onUpdate((data: Doc<'courses'>[]) => {
			courses = data;
		});
		return unsub;
	});

	let selectedTrack = $state<string | null>(null);
	let search = $state('');

	const tracks = [
		{ id: 'engineering', label: 'Engineering' },
		{ id: 'pedagogy', label: 'Pedagogy' },
		{ id: 'document', label: 'Document' },
	];

	let filtered = $derived(
		courses.filter(c => {
			if (selectedTrack && c.track !== selectedTrack) return false;
			if (search && !c.title.toLowerCase().includes(search.toLowerCase()) && !c.description.toLowerCase().includes(search.toLowerCase())) return false;
			return true;
		})
	);
</script>

<div class="w-full px-6 py-12">
	<h1 class="text-3xl font-bold mb-2" style="color: var(--color-ink);">Courses</h1>
	<p class="mb-8" style="color: var(--color-ink-muted);">Explore our AI-assisted simulation training courses.</p>

	<div class="flex items-center gap-4 mb-8 flex-wrap">
		<div class="relative flex-1 max-w-md">
			<input id="search-courses"
				bind:value={search}
				placeholder="Search courses..."
				class="w-full px-4 py-2 text-sm border focus:outline-none"
				style="background: var(--color-paper); border-color: var(--color-border-mid); color: var(--color-ink);"
			/>
		</div>
		<div class="flex gap-2">
			<button
				onclick={() => selectedTrack = null}
				class="px-3 py-1.5 text-sm transition-colors"
				style={selectedTrack === null ? 'background: var(--color-orange); color: #fff;' : 'background: var(--color-paper-warm); color: var(--color-ink-muted);'}
			>
				All
			</button>
			{#each tracks as track}
				<button
					onclick={() => selectedTrack = track.id}
					class="px-3 py-1.5 text-sm transition-colors"
					style={selectedTrack === track.id ? 'background: var(--color-orange); color: #fff;' : 'background: var(--color-paper-warm); color: var(--color-ink-muted);'}
				>
					{track.label}
				</button>
			{/each}
		</div>
	</div>

	{#if filtered.length === 0}
		<div class="text-center py-20">
			<p style="color: var(--color-ink-muted);">No courses match your filters.</p>
		</div>
	{:else}
		<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
			{#each filtered as course}
				<a href="/course/{course._id}" class="card p-6 block transition-all">
					<div class="flex items-center gap-2 mb-3">
						<span class="text-xs px-2 py-0.5" style="background: rgba(255, 113, 32, 0.1); color: var(--color-orange);">
							{course.track}
						</span>
						<span class="text-xs" style="color: var(--color-ink-dim);">{course.language === 'ar' ? 'عربي' : 'EN'}</span>
					</div>
					<h2 class="text-lg font-bold" style="color: var(--color-ink);">{course.title}</h2>
					<p class="text-sm mt-2 leading-relaxed" style="color: var(--color-ink-muted);">{course.description}</p>
					<div class="flex items-center justify-between mt-4 pt-4 border-t" style="border-color: var(--color-border);">
						<span class="text-xs" style="color: var(--color-ink-dim);">{course.format === 'b2b' ? 'Institutional' : 'Self-paced'}</span>
						<span class="text-xs font-medium" style="color: var(--color-orange);">View course →</span>
					</div>
				</a>
			{/each}
		</div>
	{/if}
</div>
