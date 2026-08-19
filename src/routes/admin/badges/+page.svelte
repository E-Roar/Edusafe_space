<script lang="ts">
	import { client } from '$lib/convex';
	import { api } from '../../../../convex/_generated/api';
	import type { Doc } from '../../../../convex/_generated/dataModel';

	let tracks = $state<Doc<'certification_tracks'>[]>([]);
	let badges = $state<Doc<'badges'>[]>([]);
	let courses = $state<Doc<'courses'>[]>([]);

	let editingTrack = $state<string | null>(null);
	let creatingTrack = $state(false);
	let editingBadge = $state<string | null>(null);
	let creatingBadge = $state(false);

	let tTitle = $state(''); let tSlug = $state(''); let tDesc = $state('');
	let tMinScore = $state(70); let tRequireCapstone = $state(false); let tPublished = $state(false);
	let tCpe = $state(0); let tReqCourses = $state<string[]>([]);
	let tElectiveCourses = $state<string[]>([]);

	let bName = $state(''); let bSlug = $state(''); let bDesc = $state('');
	let bType: 'course' | 'module' | 'assessment' | 'streak' | 'community' | 'certification' = 'course';
	let bPublished = $state(false); let bCourse = $state(''); let bTrack = $state('');

	$effect(() => {
		const unsubs: (() => void)[] = [];
		unsubs.push(client.subscribe(api.queries.certifications.listTracks, {}).onUpdate((d: Doc<'certification_tracks'>[]) => tracks = d));
		unsubs.push(client.subscribe(api.queries.certifications.listBadges, {}).onUpdate((d: Doc<'badges'>[]) => badges = d));
		unsubs.push(client.subscribe(api.queries.courses.list, {}).onUpdate((d: Doc<'courses'>[]) => courses = d));
		return () => { for (const fn of unsubs) fn(); };
	});

	function resetTrackForm() {
		tTitle = ''; tSlug = ''; tDesc = ''; tMinScore = 70; tRequireCapstone = false; tPublished = false; tCpe = 0;
		tReqCourses = []; tElectiveCourses = [];
	}

	function resetBadgeForm() {
		bName = ''; bSlug = ''; bDesc = ''; bType = 'course'; bPublished = false; bCourse = ''; bTrack = '';
	}

	function startCreateTrack() { resetTrackForm(); editingTrack = null; creatingTrack = true; editingBadge = null; creatingBadge = false; }
	function startEditTrack(t: Doc<'certification_tracks'>) {
		creatingTrack = false; editingTrack = t._id; creatingBadge = false; editingBadge = null;
		tTitle = t.title; tSlug = t.slug; tDesc = t.description; tMinScore = t.min_score_percentage;
		tRequireCapstone = t.requires_capstone; tPublished = t.is_published; tCpe = t.cpe_credits || 0;
		tReqCourses = [...t.required_courses]; tElectiveCourses = [...(t.elective_courses || [])];
	}
	function cancelTrack() { editingTrack = null; creatingTrack = false; }

	async function saveTrack() {
		const payload = {
			title: tTitle, slug: tSlug, description: tDesc,
			required_courses: tReqCourses, elective_courses: tElectiveCourses.length ? tElectiveCourses : undefined,
			min_score_percentage: tMinScore, requires_capstone: tRequireCapstone,
			cpe_credits: tCpe || undefined, is_published: tPublished,
		};
		if (creatingTrack) await client.mutation(api.mutations.certification_tracks.create, payload);
		else if (editingTrack) await client.mutation(api.mutations.certification_tracks.update, { id: editingTrack, ...payload });
		cancelTrack();
	}

	async function deleteTrack(id: string) {
		if (!confirm('Delete this track?')) return;
		await client.mutation(api.mutations.certification_tracks.remove, { id });
	}

	function startCreateBadge() { resetBadgeForm(); editingBadge = null; creatingBadge = true; editingTrack = null; creatingTrack = false; }
	function startEditBadge(b: Doc<'badges'>) {
		creatingBadge = false; editingBadge = b._id; creatingTrack = false; editingTrack = null;
		bName = b.name; bSlug = b.slug; bDesc = b.description; bType = b.type;
		bPublished = b.is_published; bCourse = b.course_id || ''; bTrack = b.certification_track_id || '';
	}
	function cancelBadge() { editingBadge = null; creatingBadge = false; }

	async function saveBadge() {
		const payload = {
			name: bName, slug: bSlug, description: bDesc, type: bType,
			is_published: bPublished,
			course_id: bCourse || undefined, certification_track_id: bTrack || undefined,
			criteria: {},
		};
		if (creatingBadge) await client.mutation(api.mutations.badges.create, payload);
		else if (editingBadge) await client.mutation(api.mutations.badges.update, { id: editingBadge, ...payload });
		cancelBadge();
	}

	async function deleteBadge(id: string) {
		if (!confirm('Delete this badge?')) return;
		await client.mutation(api.mutations.badges.remove, { id });
	}
</script>

<div class="max-w-5xl space-y-8">
	<div>
		<h1 class="text-2xl font-bold mb-2" style="color: var(--color-ink);">Badges & Certifications</h1>
		<p class="text-sm mb-4" style="color: var(--color-ink-muted);">Manage certification tracks and badges.</p>
	</div>

	<div>
		<div class="flex items-center justify-between mb-3">
			<h2 class="text-lg font-semibold" style="color: var(--color-ink);">Certification Tracks</h2>
			<button onclick={startCreateTrack} class="px-3 py-1.5 text-sm font-medium" style="background: var(--color-orange); color: #fff;">+ Add Track</button>
		</div>

		{#if creatingTrack || editingTrack}
			<div class="card p-4 mb-4 space-y-3">
				<h3 class="text-sm font-semibold" style="color: var(--color-ink);">{creatingTrack ? 'New Track' : 'Edit Track'}</h3>
				<div class="grid grid-cols-2 gap-3">
					<div class="space-y-1"><label class="text-xs font-medium" style="color: var(--color-ink-muted);">Title</label><input bind:value={tTitle} class="w-full px-2 py-1.5 text-sm border" style="background: var(--color-paper); border-color: var(--color-border-mid);" /></div>
					<div class="space-y-1"><label class="text-xs font-medium" style="color: var(--color-ink-muted);">Slug</label><input bind:value={tSlug} class="w-full px-2 py-1.5 text-sm border" style="background: var(--color-paper); border-color: var(--color-border-mid);" /></div>
					<div class="col-span-2 space-y-1"><label class="text-xs font-medium" style="color: var(--color-ink-muted);">Description</label><textarea bind:value={tDesc} rows="2" class="w-full px-2 py-1.5 text-sm border" style="background: var(--color-paper); border-color: var(--color-border-mid);"></textarea></div>
					<div class="space-y-1"><label class="text-xs font-medium" style="color: var(--color-ink-muted);">Min Score %</label><input type="number" bind:value={tMinScore} class="w-full px-2 py-1.5 text-sm border" style="background: var(--color-paper); border-color: var(--color-border-mid);" /></div>
					<div class="space-y-1"><label class="text-xs font-medium" style="color: var(--color-ink-muted);">CPE Credits</label><input type="number" bind:value={tCpe} class="w-full px-2 py-1.5 text-sm border" style="background: var(--color-paper); border-color: var(--color-border-mid);" /></div>
					<div class="space-y-1 flex items-center gap-2 pt-4">
						<input type="checkbox" bind:checked={tRequireCapstone} /><label class="text-xs font-medium" style="color: var(--color-ink-muted);">Requires Capstone</label>
					</div>
					<div class="space-y-1 flex items-center gap-2 pt-4">
						<input type="checkbox" bind:checked={tPublished} /><label class="text-xs font-medium" style="color: var(--color-ink-muted);">Published</label>
					</div>
				</div>
				<div class="flex justify-end gap-2 pt-2">
					<button onclick={cancelTrack} class="px-3 py-1.5 text-xs" style="color: var(--color-ink-dim);">Cancel</button>
					<button onclick={saveTrack} class="px-3 py-1.5 text-xs font-medium" style="background: var(--color-orange); color: #fff;">{creatingTrack ? 'Create' : 'Save'}</button>
				</div>
			</div>
		{/if}

		<div class="grid grid-cols-1 md:grid-cols-3 gap-4">
			{#each tracks as t}
				<div class="card p-4">
					<div class="flex items-center justify-between">
						<h3 class="font-medium text-sm">{t.title}</h3>
						<div class="flex gap-2">
							<button onclick={() => startEditTrack(t)} class="text-xs underline" style="color: var(--color-orange);">Edit</button>
							<button onclick={() => deleteTrack(t._id)} class="text-xs" style="color: #c0392b;">Del</button>
						</div>
					</div>
					<p class="text-xs mt-1" style="color: var(--color-ink-muted);">{t.required_courses?.length || 0} required courses</p>
					<div class="flex gap-2 mt-2">
						<span class="text-xs px-1.5 py-0.5" style="background: rgba(255, 113, 32, 0.1); color: var(--color-orange);">{t.min_score_percentage}% min</span>
						{#if t.is_published}<span class="text-xs px-1.5 py-0.5" style="background: rgba(39,174,96,0.1); color: #27ae60;">Published</span>{/if}
					</div>
				</div>
			{:else}
				<div class="card p-6 text-center"><p style="color: var(--color-ink-muted);">No tracks yet.</p></div>
			{/each}
		</div>
	</div>

	<div>
		<div class="flex items-center justify-between mb-3">
			<h2 class="text-lg font-semibold" style="color: var(--color-ink);">Badges</h2>
			<button onclick={startCreateBadge} class="px-3 py-1.5 text-sm font-medium" style="background: var(--color-orange); color: #fff;">+ Add Badge</button>
		</div>

		{#if creatingBadge || editingBadge}
			<div class="card p-4 mb-4 space-y-3">
				<h3 class="text-sm font-semibold" style="color: var(--color-ink);">{creatingBadge ? 'New Badge' : 'Edit Badge'}</h3>
				<div class="grid grid-cols-2 gap-3">
					<div class="space-y-1"><label class="text-xs font-medium" style="color: var(--color-ink-muted);">Name</label><input bind:value={bName} class="w-full px-2 py-1.5 text-sm border" style="background: var(--color-paper); border-color: var(--color-border-mid);" /></div>
					<div class="space-y-1"><label class="text-xs font-medium" style="color: var(--color-ink-muted);">Slug</label><input bind:value={bSlug} class="w-full px-2 py-1.5 text-sm border" style="background: var(--color-paper); border-color: var(--color-border-mid);" /></div>
					<div class="col-span-2 space-y-1"><label class="text-xs font-medium" style="color: var(--color-ink-muted);">Description</label><textarea bind:value={bDesc} rows="2" class="w-full px-2 py-1.5 text-sm border" style="background: var(--color-paper); border-color: var(--color-border-mid);"></textarea></div>
					<div class="space-y-1">
						<label class="text-xs font-medium" style="color: var(--color-ink-muted);">Type</label>
						<select bind:value={bType} class="w-full px-2 py-1.5 text-sm border" style="background: var(--color-paper); border-color: var(--color-border-mid);">
							<option value="course">Course</option><option value="module">Module</option><option value="assessment">Assessment</option>
							<option value="streak">Streak</option><option value="community">Community</option><option value="certification">Certification</option>
						</select>
					</div>
					<div class="space-y-1 flex items-center gap-2 pt-4">
						<input type="checkbox" bind:checked={bPublished} /><label class="text-xs font-medium" style="color: var(--color-ink-muted);">Published</label>
					</div>
				</div>
				<div class="flex justify-end gap-2 pt-2">
					<button onclick={cancelBadge} class="px-3 py-1.5 text-xs" style="color: var(--color-ink-dim);">Cancel</button>
					<button onclick={saveBadge} class="px-3 py-1.5 text-xs font-medium" style="background: var(--color-orange); color: #fff;">{creatingBadge ? 'Create' : 'Save'}</button>
				</div>
			</div>
		{/if}

		<div class="grid grid-cols-1 md:grid-cols-4 gap-4">
			{#each badges as b}
				<div class="card p-4 text-center">
					<div class="flex justify-end gap-1 mb-1">
						<button onclick={() => startEditBadge(b)} class="text-xs underline" style="color: var(--color-orange);">Edit</button>
						<button onclick={() => deleteBadge(b._id)} class="text-xs" style="color: #c0392b;">Del</button>
					</div>
					<div class="text-2xl mb-1">🏅</div>
					<h3 class="font-medium text-sm">{b.name}</h3>
					<p class="text-xs mt-1" style="color: var(--color-ink-muted);">{b.description}</p>
					<span class="text-xs px-1.5 py-0.5 mt-2 inline-block" style="background: rgba(255, 113, 32, 0.1); color: var(--color-orange);">{b.type}</span>
				</div>
			{:else}
				<div class="card p-6 text-center"><p style="color: var(--color-ink-muted);">No badges yet.</p></div>
			{/each}
		</div>
	</div>
</div>
