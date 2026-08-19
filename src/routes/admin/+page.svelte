<script lang="ts">
	import { client } from '$lib/convex';
	import { api } from '../../../convex/_generated/api';
	import type { Doc } from '../../../convex/_generated/dataModel';

	let users = $state<Doc<'users'>[]>([]);
	let courses = $state<Doc<'courses'>[]>([]);
	let enrollments = $state<Doc<'enrollments'>[]>([]);
	let events = $state<Doc<'events'>[]>([]);
	let consultations = $state<Doc<'consultations'>[]>([]);

	$effect(() => {
		const unsubs: (() => void)[] = [];
		unsubs.push(client.subscribe(api.queries.users.list, {}).onUpdate((data: Doc<'users'>[]) => { users = data; }));
		unsubs.push(client.subscribe(api.queries.courses.list, {}).onUpdate((data: Doc<'courses'>[]) => { courses = data; }));
		unsubs.push(client.subscribe(api.queries.events.listAll, {}).onUpdate((data: Doc<'events'>[]) => { events = data; }));
		unsubs.push(client.subscribe(api.queries.consultations.listAll, {}).onUpdate((data: Doc<'consultations'>[]) => { consultations = data; }));
		return () => { for (const fn of unsubs) fn(); };
	});
</script>

<h2 class="page-heading">Dashboard</h2>

	<div class="grid grid-cols-5 gap-4 mb-8">
		<div class="card p-5">
			<p class="card-label">Total Users</p>
			<p class="card-value mt-1">{users.length}</p>
		</div>
		<div class="card p-5">
			<p class="card-label">Courses</p>
			<p class="card-value mt-1">{courses.length}</p>
		</div>
		<div class="card p-5">
			<p class="card-label">Events</p>
			<p class="card-value mt-1">{events.length}</p>
		</div>
		<div class="card p-5">
			<p class="card-label">Admin Users</p>
			<p class="card-value mt-1">{users.filter(u => u.role === 'admin').length}</p>
		</div>
		<a href="/admin/consultations" class="card p-5" style="text-decoration:none;display:block;">
			<p class="card-label">Consultations</p>
			<p class="card-value mt-1">{consultations.filter(c => c.status === 'new').length}<span class="sys-label" style="font-weight:400;margin-left:4px;">/ {consultations.length}</span></p>
		</a>
	</div>

<div class="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
	<div class="card p-6">
		<h3 class="card-label mb-3">Quick Actions</h3>
		<div class="flex flex-wrap gap-3">
			<a href="/admin/courses/new" class="px-4 py-2 text-sm sys-label" style="background: var(--color-orange); color: #fff;">Create Course</a>
			<a href="/admin/users" class="px-4 py-2 card text-sm sys-label">Manage Users</a>
			<a href="/admin/events" class="px-4 py-2 card text-sm sys-label">Manage Events</a>
			<a href="/admin/consultations" class="px-4 py-2 card text-sm sys-label">Consultations</a>
			<a href="/admin/spaces" class="px-4 py-2 card text-sm sys-label">Spaces & Agents</a>
		</div>
	</div>

	<div class="card p-6">
		<h3 class="card-label mb-3">Latest Users</h3>
		{#if users.length === 0}
			<p class="text-sm" style="color: var(--color-ink-muted);">No users yet.</p>
		{:else}
			<div class="space-y-2">
				{#each users.slice(0, 5) as u}
					<div class="flex items-center justify-between text-sm">
						<span>{u.name}</span>
						<span class="text-xs" style="color: var(--color-ink-dim);">{u.email}</span>
					</div>
				{/each}
			</div>
		{/if}
	</div>
</div>
