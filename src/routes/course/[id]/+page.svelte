<script lang="ts">
	import { client } from '$lib/convex';
	import { api } from '../../../../convex/_generated/api';
	import { auth } from '$lib/stores/auth';

	let { params }: { params: Record<string, string> } = $props();
	let courseId = $derived(params.id);

	let course = $state<any | null>(null);
	let enrolled = $state(false);
	let user = $state<any>(null);

	$effect(() => {
		const unsub = auth.subscribe(u => user = u);
		return unsub;
	});

	$effect(() => {
		const unsub = client.subscribe(api.queries.courseFull.getWithModules, { course_id: courseId }).onUpdate((data: any) => {
			course = data;
		});
		return unsub;
	});

	$effect(() => {
		if (!user || !courseId) { enrolled = false; return; }
		const unsub = client.subscribe(api.queries.enrollments.listByUser, { user_id: user._id }).onUpdate((list: any) => {
			enrolled = list?.some((e: any) => e.course_id === courseId) ?? false;
		});
		return unsub;
	});

	async function toggleEnroll() {
		if (!user) { alert('Sign in to enroll.'); return; }
		if (enrolled) {
			await client.mutation(api.mutations.enrollments.remove, { user_id: user._id, course_id: courseId });
			enrolled = false;
		} else {
			await client.mutation(api.mutations.enrollments.create, { user_id: user._id, course_id: courseId });
			enrolled = true;
		}
	}
</script>

<div class="w-full px-6 py-12">
	{#if !course}
		<div class="text-center py-20">
			<p style="color: var(--color-ink-muted);">Course not found.</p>
			<a href="/courses" class="text-sm font-medium mt-2 inline-block" style="color: var(--color-orange);">← Back to courses</a>
		</div>
	{:else}
		<div class="flex items-start justify-between mb-8 flex-wrap gap-4">
			<div>
				<div class="flex items-center gap-2 mb-2">
					<p class="text-sm font-mono" style="color: var(--color-orange);">Course</p>
					<span class="text-xs px-2 py-0.5" style="background: rgba(255, 113, 32, 0.1); color: var(--color-orange);">{course.track}</span>
				</div>
				<h1 class="text-4xl font-bold" style="color: var(--color-ink);">{course.title}</h1>
			</div>
			<button
				onclick={toggleEnroll}
				class="px-6 py-2.5 font-medium transition-all shrink-0"
				style={enrolled ? 'background: rgba(255, 113, 32, 0.1); color: var(--color-orange);' : 'background: var(--color-orange); color: #fff;'}
			>
				{enrolled ? 'Enrolled ✓' : 'Enroll Now'}
			</button>
		</div>

		<div class="card p-6 mb-8">
			<p style="color: var(--color-ink-muted);">{course.description}</p>
		</div>

		<div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
			<div class="card p-4 text-center">
				<p class="text-xs uppercase tracking-wider" style="color: var(--color-ink-dim);">Track</p>
				<p class="font-semibold mt-1 capitalize">{course.track}</p>
			</div>
			<div class="card p-4 text-center">
				<p class="text-xs uppercase tracking-wider" style="color: var(--color-ink-dim);">Format</p>
				<p class="font-semibold mt-1">{course.format === 'b2b' ? 'Institutional' : 'Self-paced'}</p>
			</div>
			<div class="card p-4 text-center">
				<p class="text-xs uppercase tracking-wider" style="color: var(--color-ink-dim);">Language</p>
				<p class="font-semibold mt-1 capitalize">{course.language === 'ar' ? 'العربية' : 'English'}</p>
			</div>
		</div>

		{#if enrolled}
			<a href="/learn/{course._id}" class="inline-block mb-8 px-6 py-2.5 font-medium" style="background: var(--color-orange); color: #fff;">
				Start Learning →
			</a>
		{/if}

		{#if course.modules}
			<div class="card overflow-hidden">
				<div class="px-6 py-4 border-b" style="border-color: var(--color-border);">
					<h2 class="font-semibold">Syllabus · {course.modules.length} modules</h2>
				</div>
				<div class="divide-y" style="border-color: rgba(255, 113, 32, 0.08);">
					{#each course.modules as mod}
						<div class="p-4">
							<div class="flex items-center justify-between">
								<div>
									<h3 class="font-medium text-sm">{mod.title}</h3>
									<p class="text-xs mt-0.5" style="color: var(--color-ink-faint);">{mod.description}</p>
								</div>
								<span class="text-xs" style="color: var(--color-ink-dim);">{mod.lessons.length} lessons</span>
							</div>
							{#if mod.lessons.length}
								<div class="mt-2 space-y-1">
									{#each mod.lessons as lesson}
										<div class="flex items-center gap-2 text-xs" style="color: var(--color-ink-muted);">
											<span>·</span>
											<span>{lesson.title}</span>
											<span style="color: var(--color-ink-faint);">({lesson.duration_minutes}min)</span>
										</div>
									{/each}
								</div>
							{/if}
						</div>
					{/each}
				</div>
			</div>
		{/if}
	{/if}
</div>
