<script lang="ts">
	import { client } from '$lib/convex';
	import { api } from '../../../../convex/_generated/api';
	import type { Doc } from '../../../../convex/_generated/dataModel';

	let courses = $state<Doc<'courses'>[]>([]);

	$effect(() => {
		const unsub = client.subscribe(api.queries.courses.list).onUpdate((data: Doc<'courses'>[]) => {
			courses = data;
		});
		return unsub;
	});
</script>

<div class="flex items-center justify-between mb-6">
	<h2 class="text-2xl font-bold" style="color: var(--color-ink);">Courses</h2>
	<a
		href="/admin/courses/new"
		class="px-4 py-2 text-sm font-medium transition-colors" style="background: var(--color-orange); color: #fff;"
	>
		+ Create Course
	</a>
</div>

<div class="space-y-3">
	{#each courses as course}
		<a href="/admin/courses/{course._id}" class="block card p-4 transition-all">
			<div class="flex items-center justify-between">
				<div>
					<h3 class="font-semibold">{course.title}</h3>
					<p class="text-xs mt-0.5" style="color: var(--color-ink-dim);">{course.track} · {course.language}</p>
				</div>
				<span class="text-xs px-2 py-0.5" style="background: rgba(255, 113, 32, 0.1); color: var(--color-orange);">{course.status}</span>
			</div>
		</a>
	{:else}
		<div class="card">
			<div class="p-8 text-center">
				<p style="color: var(--color-ink-muted);">No courses yet</p>
				<p class="text-sm mt-1" style="color: var(--color-ink-dim);">Create your first course to get started.</p>
			</div>
		</div>
	{/each}
</div>
