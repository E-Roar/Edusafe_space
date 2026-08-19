<script lang="ts">
	import { client } from '$lib/convex';
	import { api } from '../../../../convex/_generated/api';
	import type { Doc } from '../../../../convex/_generated/dataModel';

	let users = $state<Doc<'users'>[]>([]);
	let orgs = $state<Doc<'organizations'>[]>([]);
	let editingId = $state<string | null>(null);
	let creating = $state(false);

	let formName = $state('');
	let formEmail = $state('');
	let formRole = $state<'student' | 'instructor' | 'admin'>('student');
	let formLocale = $state<'en' | 'ar'>('en');
	let formProfession = $state('');
	let formJobTitle = $state('');
	let formOrg = $state('');
	let formIndustry = $state('');
	let formPhone = $state('');
	let formEmailVerified = $state(false);

	$effect(() => {
		const unsubs: (() => void)[] = [];
		unsubs.push(client.subscribe(api.queries.users.list, {}).onUpdate((d: Doc<'users'>[]) => users = d));
		unsubs.push(client.subscribe(api.queries.organizations.list, {}).onUpdate((d: Doc<'organizations'>[]) => orgs = d));
		return () => { for (const fn of unsubs) fn(); };
	});

	function resetForm() {
		formName = ''; formEmail = ''; formRole = 'student'; formLocale = 'en';
		formProfession = ''; formJobTitle = ''; formOrg = ''; formIndustry = ''; formPhone = ''; formEmailVerified = false;
	}

	function startCreate() {
		resetForm();
		editingId = null;
		creating = true;
	}

	function startEdit(u: Doc<'users'>) {
		creating = false;
		editingId = u._id;
		formName = u.name; formEmail = u.email; formRole = u.role; formLocale = u.locale;
		formProfession = u.profession || ''; formJobTitle = u.job_title || '';
		formOrg = u.organization_id || ''; formIndustry = u.industry || ''; formPhone = u.phone || '';
		formEmailVerified = u.email_verified || false;
	}

	function cancel() { editingId = null; creating = false; }

	async function save() {
		if (creating) {
			await client.mutation(api.mutations.users.create, {
				email: formEmail, name: formName, role: formRole, locale: formLocale,
				profession: formProfession || undefined, job_title: formJobTitle || undefined,
				organization_id: orgs.find(o => o.name === formOrg)?._id || formOrg as any || undefined,
				industry: formIndustry || undefined, phone: formPhone || undefined,
			});
		} else if (editingId) {
			await client.mutation(api.mutations.users.update, {
				id: editingId, name: formName, role: formRole, locale: formLocale,
				profession: formProfession || undefined, job_title: formJobTitle || undefined,
				organization_id: orgs.find(o => o.name === formOrg)?._id || formOrg as any || undefined,
				industry: formIndustry || undefined, phone: formPhone || undefined,
				email_verified: formEmailVerified || undefined,
			});
		}
		cancel();
	}

	async function handleDelete(id: string) {
		if (!confirm('Delete this user?')) return;
		await client.mutation(api.mutations.users.remove, { id });
	}

	async function toggleRole(uid: string, currentRole: string) {
		const newRole = currentRole === 'admin' ? 'student' : 'admin';
		await client.mutation(api.mutations.users.update, { id: uid, role: newRole as 'student' | 'admin' });
	}
</script>

<div class="max-w-5xl">
	<div class="flex items-center justify-between mb-6">
		<h1 class="text-2xl font-bold" style="color: var(--color-ink);">Users</h1>
		<button onclick={startCreate} class="px-3 py-1.5 text-sm font-medium" style="background: var(--color-orange); color: #fff;">+ Add User</button>
	</div>

	{#if creating || editingId}
		<div class="card p-4 mb-6 space-y-3">
			<h3 class="text-sm font-semibold" style="color: var(--color-ink);">{creating ? 'New User' : 'Edit User'}</h3>
			<div class="grid grid-cols-2 gap-3">
				<div class="space-y-1">
					<label class="text-xs font-medium" style="color: var(--color-ink-muted);">Name</label>
					<input bind:value={formName} class="w-full px-2 py-1.5 text-sm border" style="background: var(--color-paper); border-color: var(--color-border-mid);" />
				</div>
				<div class="space-y-1">
					<label class="text-xs font-medium" style="color: var(--color-ink-muted);">Email</label>
					<input bind:value={formEmail} class="w-full px-2 py-1.5 text-sm border" style="background: var(--color-paper); border-color: var(--color-border-mid);" />
				</div>
				<div class="space-y-1">
					<label class="text-xs font-medium" style="color: var(--color-ink-muted);">Role</label>
					<select bind:value={formRole} class="w-full px-2 py-1.5 text-sm border" style="background: var(--color-paper); border-color: var(--color-border-mid);">
						<option value="student">Student</option><option value="instructor">Instructor</option><option value="admin">Admin</option>
					</select>
				</div>
				<div class="space-y-1">
					<label class="text-xs font-medium" style="color: var(--color-ink-muted);">Locale</label>
					<select bind:value={formLocale} class="w-full px-2 py-1.5 text-sm border" style="background: var(--color-paper); border-color: var(--color-border-mid);">
						<option value="en">English</option><option value="ar">Arabic</option>
					</select>
				</div>
				<div class="space-y-1">
					<label class="text-xs font-medium" style="color: var(--color-ink-muted);">Profession</label>
					<input bind:value={formProfession} class="w-full px-2 py-1.5 text-sm border" style="background: var(--color-paper); border-color: var(--color-border-mid);" />
				</div>
				<div class="space-y-1">
					<label class="text-xs font-medium" style="color: var(--color-ink-muted);">Job Title</label>
					<input bind:value={formJobTitle} class="w-full px-2 py-1.5 text-sm border" style="background: var(--color-paper); border-color: var(--color-border-mid);" />
				</div>
				<div class="space-y-1">
					<label class="text-xs font-medium" style="color: var(--color-ink-muted);">Organization</label>
					<select bind:value={formOrg} class="w-full px-2 py-1.5 text-sm border" style="background: var(--color-paper); border-color: var(--color-border-mid);">
						<option value="">None</option>
						{#each orgs as o}<option value={o.name}>{o.name}</option>{/each}
					</select>
				</div>
				<div class="space-y-1">
					<label class="text-xs font-medium" style="color: var(--color-ink-muted);">Industry</label>
					<input bind:value={formIndustry} class="w-full px-2 py-1.5 text-sm border" style="background: var(--color-paper); border-color: var(--color-border-mid);" />
				</div>
				<div class="space-y-1">
					<label class="text-xs font-medium" style="color: var(--color-ink-muted);">Phone</label>
					<input bind:value={formPhone} class="w-full px-2 py-1.5 text-sm border" style="background: var(--color-paper); border-color: var(--color-border-mid);" />
				</div>
				<div class="space-y-1 flex items-center gap-2 pt-4">
					<input type="checkbox" id="email-verified-cb" bind:checked={formEmailVerified} />
					<label for="email-verified-cb" class="text-xs font-medium" style="color: var(--color-ink-muted);">Email Verified</label>
				</div>
			</div>
			<div class="flex justify-end gap-2 pt-2">
				<button onclick={cancel} class="px-3 py-1.5 text-xs" style="color: var(--color-ink-dim);">Cancel</button>
				<button onclick={save} class="px-3 py-1.5 text-xs font-medium" style="background: var(--color-orange); color: #fff;">{creating ? 'Create' : 'Save'}</button>
			</div>
		</div>
	{/if}

	<div class="card overflow-hidden">
		<table class="w-full text-sm">
			<thead>
				<tr class="text-left" style="background: rgba(255, 113, 32, 0.06);">
					<th class="p-3 font-medium" style="color: var(--color-ink-muted);">Name</th>
					<th class="p-3 font-medium" style="color: var(--color-ink-muted);">Email</th>
					<th class="p-3 font-medium" style="color: var(--color-ink-muted);">Role</th>
					<th class="p-3 font-medium" style="color: var(--color-ink-muted);">Locale</th>
					<th class="p-3 font-medium" style="color: var(--color-ink-muted);">Org</th>
					<th class="p-3 font-medium" style="color: var(--color-ink-muted);">Actions</th>
				</tr>
			</thead>
			<tbody>
				{#each users as u}
					<tr class="border-t" style="border-color: rgba(255, 113, 32, 0.08);">
						<td class="p-3">{u.name}</td>
						<td class="p-3" style="color: var(--color-ink-muted);">{u.email}</td>
						<td class="p-3">
							<span class="text-xs px-2 py-0.5" style="background: {u.role === 'admin' ? 'rgba(255, 113, 32, 0.1)' : 'rgba(255, 113, 32, 0.1)'}; color: {u.role === 'admin' ? 'var(--color-orange)' : 'var(--color-orange)'};">
								{u.role}
							</span>
						</td>
						<td class="p-3" style="color: var(--color-ink-muted);">{u.locale}</td>
						<td class="p-3" style="color: var(--color-ink-muted);">{u.organization_id?.slice(0, 8) || '—'}</td>
						<td class="p-3 flex gap-2">
							<button onclick={() => startEdit(u)} class="text-xs underline" style="color: var(--color-orange); background: none; border: none; cursor: pointer;">Edit</button>
							<button onclick={() => toggleRole(u._id, u.role)} class="text-xs underline" style="color: var(--color-orange); background: none; border: none; cursor: pointer;">Toggle role</button>
							<button onclick={() => handleDelete(u._id)} class="text-xs" style="color: #c0392b; background: none; border: none; cursor: pointer;">Delete</button>
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
</div>
