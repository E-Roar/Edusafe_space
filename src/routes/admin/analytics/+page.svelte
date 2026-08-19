<script lang="ts">
	import { client } from '$lib/convex';
	import { api } from '../../../../convex/_generated/api';

	let userCount = $state(0);
	let courseCount = $state(0);
	let certCount = $state(0);
	let activeEnrollments = $state(0);

	$effect(() => {
		const unsubs: (() => void)[] = [];
		unsubs.push(client.subscribe(api.queries.users.list, {}).onUpdate((data: {length: number}) => { userCount = data.length; }));
		// Will subscribe to real queries as they become available
		return () => { for (const fn of unsubs) fn(); };
	});
</script>

<div class="max-w-5xl">
	<h1 class="text-2xl font-bold mb-6" style="color: var(--color-ink);">Analytics</h1>

	<div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
		<div class="card p-5">
			<p class="text-xs uppercase tracking-wider" style="color: var(--color-ink-dim);">Total Users</p>
			<p class="text-3xl font-bold mt-1" style="color: var(--color-orange);">{userCount}</p>
		</div>
		<div class="card p-5">
			<p class="text-xs uppercase tracking-wider" style="color: var(--color-ink-dim);">Courses</p>
			<p class="text-3xl font-bold mt-1" style="color: var(--color-orange);">{courseCount}</p>
		</div>
		<div class="card p-5">
			<p class="text-xs uppercase tracking-wider" style="color: var(--color-ink-dim);">Certificates</p>
			<p class="text-3xl font-bold mt-1" style="color: var(--color-orange);">{certCount}</p>
		</div>
		<div class="card p-5">
			<p class="text-xs uppercase tracking-wider" style="color: var(--color-ink-dim);">Active Enrollments</p>
			<p class="text-3xl font-bold mt-1" style="color: var(--color-orange);">{activeEnrollments}</p>
		</div>
	</div>

	<div class="card p-6">
		<h2 class="text-lg font-semibold mb-2" style="color: var(--color-ink);">Coming Soon</h2>
		<p class="text-sm" style="color: var(--color-ink-muted);">Detailed analytics — completion rates, engagement trends, certification progress, and org-level reports — will appear here in an upcoming update.</p>
	</div>
</div>
