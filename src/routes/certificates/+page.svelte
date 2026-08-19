<script lang="ts">
	import { client } from '$lib/convex';
	import { api } from '../../../convex/_generated/api';
	import type { Doc } from '../../../convex/_generated/dataModel';
	import { auth, type AuthUser } from '$lib/stores/auth';

	let authUser = $state<AuthUser | null>(null);
	$effect(() => {
		const unsub = auth.subscribe(u => authUser = u);
		return unsub;
	});

	let convexUser = $state<Doc<'users'> | null>(null);
	let certificates = $state<Doc<'certificates'>[]>([]);

	$effect(() => {
		const email = authUser?.email;
		if (!email) {
			convexUser = null;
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
			certificates = [];
			return;
		}
		const unsub = client.subscribe(api.queries.certificates.listByUser, { user_id: uid }).onUpdate((data: Doc<'certificates'>[]) => {
			certificates = data;
		});
		return unsub;
	});
</script>

<div class="w-full px-6 py-12">
	<h1 class="text-3xl font-bold mb-2" style="color: var(--color-ink);">My Certificates</h1>
	<p class="mb-8" style="color: var(--color-ink-muted);">Course completion certificates.</p>

	{#if !authUser}
		<div class="text-center py-20">
			<p style="color: var(--color-ink-muted);">Sign in to view your certificates.</p>
			<a href="/login" class="text-sm font-medium mt-2 inline-block" style="color: var(--color-orange);">Sign In →</a>
		</div>
	{:else if certificates.length === 0}
		<div class="text-center py-20">
			<p style="color: var(--color-ink-muted);">No certificates yet.</p>
			<a href="/courses" class="text-sm font-medium mt-2 inline-block" style="color: var(--color-orange);">Complete a course →</a>
		</div>
	{:else}
		<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
			{#each certificates as cert}
				<div class="card p-6">
					<div class="text-center">
						<div class="w-16 h-16 mx-auto mb-4 flex items-center justify-center" style="background: rgba(255, 113, 32, 0.1);">
							<span style="color: var(--color-orange); font-size: 24px;">🏅</span>
						</div>
						<h3 class="font-semibold mb-1">{cert.course_id}</h3>
						<p class="text-xs" style="color: var(--color-ink-dim);">{new Date(cert.issued_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
						<p class="text-xs mt-1 font-mono" style="color: var(--color-ink-faint);">{cert.verification_code}</p>
					</div>
				</div>
			{/each}
		</div>
	{/if}
</div>
