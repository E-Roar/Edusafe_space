<script lang="ts">
	import { page } from '$app/stores';
	import { client } from '$lib/convex';
	import { api } from '../../../convex/_generated/api';
	import type { Doc } from '../../../convex/_generated/dataModel';
	import { auth, type AuthUser } from '$lib/stores/auth';

	let profileSaved = $state(false);

	let authUser = $state<AuthUser | null>(null);
	$effect(() => {
		const unsub = auth.subscribe(u => authUser = u);
		return unsub;
	});

	let convexUser = $state<Doc<'users'> | null>(null);
	let enrollments = $state<Doc<'enrollments'>[]>([]);
	let certificates = $state<Doc<'certificates'>[]>([]);
	let userBadges = $state<Doc<'user_badges'>[]>([]);
	let userMilestones = $state<Doc<'user_milestones'>[]>([]);
	let userCerts = $state<Doc<'user_certification_tracks'>[]>([]);
	let orgs = $state<Doc<'organizations'>[]>([]);
	let courses = $state<Map<string, string>>(new Map());

	// Edit state
	let editName = $state('');
	let editProfession = $state('');
	let editJobTitle = $state('');
	let editIndustry = $state('');
	let editPhone = $state('');
	let editOrgId = $state('');
	let editNotifEmail = $state(true);
	let editNotifPush = $state(true);

	$effect(() => {
		const u = convexUser;
		if (!u) return;
		editName = u.name;
		editProfession = u.profession || '';
		editJobTitle = u.job_title || '';
		editIndustry = u.industry || '';
		editPhone = u.phone || '';
		editOrgId = u.organization_id || '';
		editNotifEmail = u.notif_email ?? true;
		editNotifPush = u.notif_push ?? true;
	});

	$effect(() => {
		const email = authUser?.email;
		if (!email) {
			convexUser = null;
			enrollments = [];
			certificates = [];
			return;
		}
		const unsub1 = client.subscribe(api.queries.users.getByEmail, { email }).onUpdate((u: Doc<'users'> | null) => {
			convexUser = u;
		});
		return unsub1;
	});

	$effect(() => {
		const uid = convexUser?._id;
		if (!uid) {
			enrollments = [];
			certificates = [];
			return;
		}
		const unsubs: (() => void)[] = [];
		unsubs.push(
			client.subscribe(api.queries.enrollments.listByUser, { user_id: uid }).onUpdate((data: Doc<'enrollments'>[]) => { enrollments = data; }),
		);
		unsubs.push(
			client.subscribe(api.queries.certificates.listByUser, { user_id: uid }).onUpdate((data: Doc<'certificates'>[]) => { certificates = data; }),
		);
		unsubs.push(
			client.subscribe(api.queries.courses.list, {}).onUpdate((data: Doc<'courses'>[]) => {
				courses = new Map(data.map(c => [c._id, c.title]));
			}),
		);
		unsubs.push(
			client.subscribe(api.queries.certifications.getUserBadges, { user_id: uid }).onUpdate((data: Doc<'user_badges'>[]) => { userBadges = data; }),
		);
		unsubs.push(
			client.subscribe(api.queries.certifications.getUserMilestones, { user_id: uid }).onUpdate((data: Doc<'user_milestones'>[]) => { userMilestones = data; }),
		);
		unsubs.push(
			client.subscribe(api.queries.certifications.getUserTracks, { user_id: uid }).onUpdate((data: Doc<'user_certification_tracks'>[]) => { userCerts = data; }),
		);
		return () => { for (const fn of unsubs) fn(); };
	});

	async function saveProfile() {
		const uid = convexUser?._id;
		if (!uid) return;
		try {
			await client.action(api.auth.updateProfile, {
				userId: uid,
				name: editName,
				profession: editProfession || undefined,
				job_title: editJobTitle || undefined,
				industry: editIndustry || undefined,
				phone: editPhone || undefined,
				organization_id: editOrgId || undefined,
				notif_email: editNotifEmail,
				notif_push: editNotifPush,
			});
			profileSaved = true;
			setTimeout(() => profileSaved = false, 2000);
		} catch (e) {
			console.error('Failed to save profile', e);
		}
	}

</script>

<div class="w-full px-6 py-12 max-w-4xl mx-auto">
	{#if !authUser}
		<div class="text-center py-20">
			<p style="color: var(--color-ink-muted);">Sign in to view your profile.</p>
			<a href="/login?redirect={encodeURIComponent($page.url.pathname)}" class="text-sm font-medium mt-2 inline-block" style="color: var(--color-orange);">Sign In →</a>
		</div>
	{:else}
	<div class="flex items-center gap-4 mb-2">
		<div class="w-12 h-12 flex items-center justify-center text-lg font-bold" style="background: var(--color-orange); color: #fff;">
			{convexUser?.name?.[0] || '?'}
		</div>
		<div>
			<h1 class="page-heading" style="margin-bottom: 0;">{convexUser?.name || 'Dashboard'}</h1>
			<p class="text-sm" style="color: var(--color-ink-muted);">{convexUser?.profession || convexUser?.email || ''}</p>
		</div>
	</div>

	<div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10 mt-6">
		<div class="card p-4">
			<p class="card-label">Active Courses</p>
			<p class="card-value mt-1">{enrollments.filter(e => e.status === 'active').length}</p>
		</div>
		<div class="card p-4">
			<p class="card-label">Completed</p>
			<p class="card-value mt-1">{enrollments.filter(e => e.status === 'completed').length}</p>
		</div>
		<div class="card p-4">
			<p class="card-label">Certificates</p>
			<p class="card-value mt-1">{certificates.length}</p>
		</div>
		<div class="card p-4">
			<p class="card-label">Milestones</p>
			<p class="card-value mt-1">{userMilestones.length}</p>
		</div>
	</div>

	<div class="space-y-8">
		{#if convexUser}
			<div class="card p-6">
				<h2 class="page-sub" style="margin-bottom: 20px;">Edit Profile</h2>
				<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
					<div class="space-y-1.5">
						<label for="edit-name" class="card-label">Name</label>
						<input id="edit-name" type="text" bind:value={editName}
							class="w-full form-input"
						/>
					</div>
					<div class="space-y-1.5">
						<label for="edit-profession" class="card-label">Profession</label>
						<input id="edit-profession" type="text" bind:value={editProfession}
							class="w-full form-input"
							placeholder="AI Engineer, Teacher..."
						/>
					</div>
					<div class="space-y-1.5">
						<label for="edit-job-title" class="card-label">Job Title</label>
						<input id="edit-job-title" type="text" bind:value={editJobTitle}
							class="w-full form-input"
							placeholder="ML Engineer, Professor..."
						/>
					</div>
					<div class="space-y-1.5">
						<label for="edit-industry" class="card-label">Industry</label>
						<select id="edit-industry" bind:value={editIndustry}
							class="w-full form-input"
						>
							<option value="">Select</option>
							<option value="technology">Technology</option>
							<option value="education">Education</option>
							<option value="healthcare">Healthcare</option>
							<option value="finance">Finance</option>
							<option value="government">Government</option>
							<option value="manufacturing">Manufacturing</option>
							<option value="consulting">Consulting</option>
							<option value="other">Other</option>
						</select>
					</div>
					<div class="space-y-1.5">
						<label for="edit-phone" class="card-label">Phone</label>
						<input id="edit-phone" type="tel" bind:value={editPhone}
							class="w-full form-input"
							placeholder="+212 6XX XXX XXX"
						/>
					</div>
					<div class="space-y-1.5">
						<label class="card-label">Notifications</label>
						<div class="flex gap-4 pt-1">
							<label for="edit-notif-email" class="flex items-center gap-1.5 text-sm cursor-pointer">
								<input id="edit-notif-email" type="checkbox" bind:checked={editNotifEmail} />
								<span>Email</span>
							</label>
							<label for="edit-notif-push" class="flex items-center gap-1.5 text-sm cursor-pointer">
								<input id="edit-notif-push" type="checkbox" bind:checked={editNotifPush} />
								<span>Push</span>
							</label>
						</div>
					</div>
				</div>
				<button onclick={saveProfile}
					class="mt-4 px-6 py-2 text-sm font-medium transition-colors"
					style="background: var(--color-orange); color: #fff;"
				>
					{profileSaved ? 'Saved!' : 'Save Profile'}
				</button>
			</div>
		{/if}

		<div class="card p-6">
			<h2 class="page-sub" style="margin-bottom: 20px;">My Enrollments</h2>
			{#if enrollments.length === 0}
				<div class="text-center py-8">
					<p style="color: var(--color-ink-muted);">No enrollments yet.</p>
					<a href="/courses" class="text-sm font-medium mt-2 inline-block" style="color: var(--color-orange);">Browse courses →</a>
				</div>
			{:else}
				<div class="space-y-2">
					{#each enrollments as e}
						<a href="/learn/{e.course_id}" class="block card p-3 transition-all">
							<div class="flex items-center justify-between">
								<div class="flex-1 min-w-0 mr-4">
									<p class="font-medium text-sm">{courses.get(e.course_id) || e.course_id}</p>
									<div class="w-full max-w-xs h-1.5 mt-1.5" style="background: var(--color-paper-warm);">
										<div class="h-1.5" style="background: var(--color-orange); width: {e.progress_percent}%;"></div>
									</div>
								</div>
								<span class="text-xs px-2 py-0.5 shrink-0" style="background: rgba(255, 113, 32, 0.1); color: var(--color-orange);">{e.progress_percent}% · {e.status}</span>
							</div>
						</a>
					{/each}
				</div>
			{/if}
		</div>

		<div class="card p-6">
			<h2 class="page-sub" style="margin-bottom: 20px;">Certificates & Badges</h2>
			{#if certificates.length === 0}
				<p style="color: var(--color-ink-muted);">No certificates yet. Complete a course to earn one.</p>
			{:else}
				<div class="grid grid-cols-1 md:grid-cols-2 gap-3">
					{#each certificates as cert}
						<div class="card p-3 border" style="border-color: rgba(255, 113, 32, 0.15);">
							<p class="text-sm font-medium">{courses.get(cert.course_id) || cert.course_id}</p>
							<p class="text-xs" style="color: var(--color-ink-dim);">Code: {cert.verification_code}</p>
						</div>
					{/each}
				</div>
			{/if}
		</div>


	</div>
	{/if}
</div>
