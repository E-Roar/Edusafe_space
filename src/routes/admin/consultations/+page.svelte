<script lang="ts">
	import { client } from '$lib/convex';
	import { api } from '../../../../convex/_generated/api';
	import { auth, type AuthUser } from '$lib/stores/auth';
	import type { Doc } from '../../../../convex/_generated/dataModel';

	let consultations = $state<Doc<'consultations'>[]>([]);
	let user: AuthUser | null = $state(null);
	let filterStatus = $state<string>('all');
	let searchQuery = $state('');
	let expandedId = $state<string | null>(null);
	let showEditModal = $state(false);
	let editingConsultation = $state<Doc<'consultations'> | null>(null);
	let editNotes = $state('');
	let editName = $state('');
	let editEmail = $state('');
	let editPhone = $state('');
	let editCompany = $state('');
	let editMessage = $state('');
	let editServices = $state<string[]>([]);
	let editStatus = $state<string>('new');
	let saving = $state(false);
	let deleteConfirmId = $state<string | null>(null);

	$effect(() => {
		auth.subscribe(u => user = u);
	});

	$effect(() => {
		const unsub = client.subscribe(api.queries.consultations.listAll, {}).onUpdate((data: Doc<'consultations'>[]) => {
			consultations = data;
		});
		return unsub;
	});

	let filtered = $derived.by(() => {
		let list = consultations;
		if (filterStatus !== 'all') {
			list = list.filter(c => c.status === filterStatus);
		}
		if (searchQuery.trim()) {
			const q = searchQuery.toLowerCase();
			list = list.filter(c =>
				c.name.toLowerCase().includes(q) ||
				c.email.toLowerCase().includes(q) ||
				(c.company || '').toLowerCase().includes(q)
			);
		}
		return list;
	});

	let newCount = $derived(consultations.filter(c => c.status === 'new').length);

	function statusColor(s: string) {
		if (s === 'new') return '#FF7120';
		if (s === 'contacted') return '#0E0E0E';
		return '#9E9E9E';
	}

	async function markStatus(id: string, status: 'new' | 'contacted' | 'closed') {
		await client.mutation(api.mutations.consultations.updateStatus, { id: id as any, status, userId: user?._id || '' });
	}

	async function removeConsultation(id: string) {
		deleteConfirmId = null;
		await client.mutation(api.mutations.consultations.remove, { id: id as any, userId: user?._id || '' });
	}

	function openEdit(c: Doc<'consultations'>) {
		editingConsultation = c;
		editName = c.name;
		editEmail = c.email;
		editPhone = c.phone || '';
		editCompany = c.company || '';
		editMessage = c.message || '';
		editServices = [...c.services];
		editNotes = c.notes || '';
		editStatus = c.status;
		showEditModal = true;
	}

	function toggleService(svc: string) {
		if (editServices.includes(svc)) {
			editServices = editServices.filter(s => s !== svc);
		} else {
			editServices = [...editServices, svc];
		}
	}

	async function saveEdit() {
		if (!editingConsultation) return;
		saving = true;
		try {
			await client.mutation(api.mutations.consultations.update, {
				id: editingConsultation._id as any,
				userId: user?._id || '',
				name: editName || undefined,
				email: editEmail || undefined,
				phone: editPhone || undefined,
				company: editCompany || undefined,
				message: editMessage || undefined,
				services: editServices.length > 0 ? editServices : undefined,
				notes: editNotes || undefined,
				status: editStatus as any,
			});
			showEditModal = false;
		} catch (e) {
			console.error('Update failed', e);
		} finally {
			saving = false;
		}
	}

	const availableServices = [
		'Workflow Audit',
		'Team Training',
		'Agent System Build',
		'Strategy Consulting',
		'Data Sovereignty Setup',
		'Governance & Compliance',
	];
</script>

<div style="max-width: 1200px;">
	<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:24px;flex-wrap:wrap;gap:12px;">
		<h2 style="font-size:1.5rem;font-weight:700;color:#0E0E0E;font-family:var(--font-display);text-transform:uppercase;">
			Consultation Requests
		</h2>
		<span style="font-family:var(--font-mono);font-size:13px;color:#636363;">{consultations.length} total
			{#if newCount > 0}
				<span style="color:#FF7120;"> ({newCount} new)</span>
			{/if}
		</span>
	</div>

	<div style="display:flex;gap:16px;margin-bottom:20px;flex-wrap:wrap;align-items:center;">
		<div style="display:flex;gap:4px;background:#F6F6F6;border:1px solid #9E9E9E;border-radius:8px 2px 10px 2px;overflow:hidden;">
			<button onclick={() => filterStatus = 'all'} style="padding:8px 16px;font-family:var(--font-mono);font-size:12px;border:none;cursor:pointer;background:{filterStatus === 'all' ? '#0E0E0E' : 'transparent'};color:{filterStatus === 'all' ? '#F5F0E8' : '#636363'};text-transform:uppercase;">All</button>
			<button onclick={() => filterStatus = 'new'} style="padding:8px 16px;font-family:var(--font-mono);font-size:12px;border:none;cursor:pointer;background:{filterStatus === 'new' ? '#FF7120' : 'transparent'};color:{filterStatus === 'new' ? '#fff' : '#636363'};text-transform:uppercase;">New</button>
			<button onclick={() => filterStatus = 'contacted'} style="padding:8px 16px;font-family:var(--font-mono);font-size:12px;border:none;cursor:pointer;background:{filterStatus === 'contacted' ? '#0E0E0E' : 'transparent'};color:{filterStatus === 'contacted' ? '#F5F0E8' : '#636363'};text-transform:uppercase;">Contacted</button>
			<button onclick={() => filterStatus = 'closed'} style="padding:8px 16px;font-family:var(--font-mono);font-size:12px;border:none;cursor:pointer;background:{filterStatus === 'closed' ? '#9E9E9E' : 'transparent'};color:{filterStatus === 'closed' ? '#fff' : '#636363'};text-transform:uppercase;">Closed</button>
		</div>
		<input type="text" bind:value={searchQuery} placeholder="Search by name, email, company..." style="padding:8px 14px;font-family:var(--font-mono);font-size:12px;border:1px solid #9E9E9E;background:transparent;outline:none;min-width:280px;border-radius:8px 2px 10px 2px;" />
	</div>

	{#if filtered.length === 0}
		<div style="padding:60px 40px;text-align:center;color:#636363;font-family:var(--font-mono);font-size:13px;">
			{consultations.length === 0 ? 'No consultation requests yet.' : 'No consultations match current filters.'}
		</div>
	{:else}
		<div style="display:flex;flex-direction:column;gap:8px;">
			{#each filtered as c (c._id)}
				<div style="background:#F6F6F6;border:1px solid {statusColor(c.status)};padding:0;">
					<div style="display:grid;grid-template-columns:2fr 2fr 1fr 80px;gap:8px;padding:14px 20px;align-items:center;cursor:pointer;" onclick={() => expandedId = expandedId === c._id ? null : c._id} role="button" tabindex="0">
						<div style="display:flex;align-items:center;gap:10px;">
							<span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:{statusColor(c.status)};flex-shrink:0;"></span>
							<div>
								<div style="font-family:var(--font-mono);font-size:14px;font-weight:500;color:#0E0E0E;">{c.name}</div>
								<div style="font-family:var(--font-mono);font-size:11px;color:#636363;">{c.email}</div>
							</div>
						</div>
						<div style="font-family:var(--font-mono);font-size:12px;color:#636363;">
							{c.company || '—'}
							{#if c.phone}
								<div style="font-size:10px;margin-top:2px;">{c.phone}</div>
							{/if}
						</div>
						<div>
							<span style="display:inline-block;padding:3px 10px;font-family:var(--font-mono);font-size:10px;text-transform:uppercase;background:{statusColor(c.status)}20;color:{statusColor(c.status)};font-weight:500;">{c.status}</span>
						</div>
						<div style="display:flex;gap:6px;justify-content:flex-end;">
							<button onclick={(e) => { e.stopPropagation(); openEdit(c); }} style="padding:6px 10px;font-family:var(--font-mono);font-size:10px;background:transparent;color:#636363;border:1px solid #9E9E9E;cursor:pointer;border-radius:6px 1px 8px 1px;">Edit</button>
							{#if deleteConfirmId === c._id}
								<div style="display:flex;gap:4px;">
									<button onclick={(e) => { e.stopPropagation(); removeConsultation(c._id); }} style="padding:6px 10px;font-family:var(--font-mono);font-size:10px;background:#c00;color:#fff;border:none;cursor:pointer;border-radius:6px 1px 8px 1px;">Confirm</button>
									<button onclick={(e) => { e.stopPropagation(); deleteConfirmId = null; }} style="padding:6px 10px;font-family:var(--font-mono);font-size:10px;background:transparent;color:#636363;border:1px solid #9E9E9E;cursor:pointer;border-radius:6px 1px 8px 1px;">No</button>
								</div>
							{:else}
								<button onclick={(e) => { e.stopPropagation(); deleteConfirmId = c._id; }} style="padding:6px 10px;font-family:var(--font-mono);font-size:10px;background:transparent;color:#c00;border:1px solid #c00;cursor:pointer;border-radius:6px 1px 8px 1px;">Delete</button>
							{/if}
						</div>
					</div>
					{#if expandedId === c._id}
						<div style="border-top:1px solid #9E9E9E;padding:20px 24px;background:#fff;">
							<div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-bottom:16px;">
								<div>
									<p style="font-family:var(--font-mono);font-size:10px;color:#9E9E9E;text-transform:uppercase;margin:0 0 4px;">Services</p>
									<div style="display:flex;flex-wrap:wrap;gap:6px;">
										{#each c.services as s}
											<span style="display:inline-block;padding:3px 10px;font-family:var(--font-mono);font-size:10px;text-transform:uppercase;background:#FF7120;color:#F5F0E8;border-radius:4px;">{s}</span>
										{/each}
									</div>
								</div>
								<div>
									<p style="font-family:var(--font-mono);font-size:10px;color:#9E9E9E;text-transform:uppercase;margin:0 0 4px;">Date</p>
									<p style="font-family:var(--font-mono);font-size:13px;color:#0E0E0E;margin:0;">{new Date(c.created_at).toLocaleDateString()} {new Date(c.created_at).toLocaleTimeString()}</p>
								</div>
							</div>
							{#if c.message}
								<div style="margin-bottom:16px;">
									<p style="font-family:var(--font-mono);font-size:10px;color:#9E9E9E;text-transform:uppercase;margin:0 0 4px;">Message</p>
									<p style="font-family:var(--font-sans);font-size:13px;line-height:1.5;color:#333;margin:0;">{c.message}</p>
								</div>
							{/if}
							{#if c.notes}
								<div style="margin-bottom:16px;">
									<p style="font-family:var(--font-mono);font-size:10px;color:#9E9E9E;text-transform:uppercase;margin:0 0 4px;">Internal Notes</p>
									<p style="font-family:var(--font-mono);font-size:12px;line-height:1.5;color:#636363;margin:0;background:#F6F6F6;padding:12px;border:1px solid #9E9E9E;border-radius:4px;">{c.notes}</p>
								</div>
							{/if}
							<div style="display:flex;gap:8px;margin-top:12px;">
								{#if c.status === 'new'}
									<button onclick={() => markStatus(c._id, 'contacted')} style="padding:8px 18px;font-family:var(--font-mono);font-size:11px;background:#0E0E0E;color:#F5F0E8;border:none;cursor:pointer;border-radius:8px 2px 10px 2px;">Mark Contacted</button>
								{:else if c.status === 'contacted'}
									<button onclick={() => markStatus(c._id, 'closed')} style="padding:8px 18px;font-family:var(--font-mono);font-size:11px;background:#9E9E9E;color:#0E0E0E;border:none;cursor:pointer;border-radius:8px 2px 10px 2px;">Mark Closed</button>
									<button onclick={() => markStatus(c._id, 'new')} style="padding:8px 18px;font-family:var(--font-mono);font-size:11px;background:transparent;color:#FF7120;border:1px solid #FF7120;cursor:pointer;border-radius:8px 2px 10px 2px;">Reopen</button>
								{/if}
							</div>
						</div>
					{/if}
				</div>
			{/each}
		</div>
	{/if}
</div>

{#if showEditModal && editingConsultation}
	<div style="position:fixed;inset:0;z-index:100;background:rgba(14,14,14,0.6);display:flex;align-items:center;justify-content:center;padding:20px;" onclick={() => showEditModal = false}>
		<div style="background:#F5F0E8;border:1px solid #9E9E9E;max-width:600px;width:100%;max-height:90vh;overflow-y:auto;padding:36px;position:relative;" onclick={(e) => e.stopPropagation()}>
			<button onclick={() => showEditModal = false} style="position:absolute;top:12px;right:16px;background:none;border:none;font-size:28px;color:#636363;cursor:pointer;line-height:1;">×</button>
			<h3 style="font-family:var(--font-display);font-size:36px;font-weight:400;line-height:0.9;color:#0E0E0E;text-transform:uppercase;margin:0 0 24px;">Edit Consultation</h3>
			<div style="display:flex;flex-direction:column;gap:14px;">
				<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
					<div style="display:flex;flex-direction:column;gap:4px;">
						<label style="font-family:var(--font-mono);font-size:11px;color:#636363;text-transform:uppercase;">Name</label>
						<input type="text" bind:value={editName} style="padding:8px 12px;font-family:var(--font-sans);font-size:14px;border:1px solid #9E9E9E;background:#fff;outline:none;" />
					</div>
					<div style="display:flex;flex-direction:column;gap:4px;">
						<label style="font-family:var(--font-mono);font-size:11px;color:#636363;text-transform:uppercase;">Email</label>
						<input type="email" bind:value={editEmail} style="padding:8px 12px;font-family:var(--font-sans);font-size:14px;border:1px solid #9E9E9E;background:#fff;outline:none;" />
					</div>
				</div>
				<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
					<div style="display:flex;flex-direction:column;gap:4px;">
						<label style="font-family:var(--font-mono);font-size:11px;color:#636363;text-transform:uppercase;">Phone</label>
						<input type="text" bind:value={editPhone} style="padding:8px 12px;font-family:var(--font-sans);font-size:14px;border:1px solid #9E9E9E;background:#fff;outline:none;" />
					</div>
					<div style="display:flex;flex-direction:column;gap:4px;">
						<label style="font-family:var(--font-mono);font-size:11px;color:#636363;text-transform:uppercase;">Company</label>
						<input type="text" bind:value={editCompany} style="padding:8px 12px;font-family:var(--font-sans);font-size:14px;border:1px solid #9E9E9E;background:#fff;outline:none;" />
					</div>
				</div>
				<div style="display:flex;flex-direction:column;gap:4px;">
					<label style="font-family:var(--font-mono);font-size:11px;color:#636363;text-transform:uppercase;">Status</label>
					<select bind:value={editStatus} style="padding:8px 12px;font-family:var(--font-mono);font-size:13px;border:1px solid #9E9E9E;background:#fff;outline:none;">
						<option value="new">New</option>
						<option value="contacted">Contacted</option>
						<option value="closed">Closed</option>
					</select>
				</div>
				<div style="display:flex;flex-direction:column;gap:4px;">
					<label style="font-family:var(--font-mono);font-size:11px;color:#636363;text-transform:uppercase;">Services</label>
					<div style="display:flex;flex-wrap:wrap;gap:6px;">
						{#each availableServices as svc}
							<label style="display:flex;align-items:center;gap:6px;font-family:var(--font-mono);font-size:11px;color:#0E0E0E;cursor:pointer;padding:4px 8px;background:{editServices.includes(svc) ? '#FF7120' : '#fff'};color:{editServices.includes(svc) ? '#fff' : '#0E0E0E'};border:1px solid #9E9E9E;border-radius:4px;">
								<input type="checkbox" checked={editServices.includes(svc)} onchange={() => toggleService(svc)} style="display:none;" />
								{svc}
							</label>
						{/each}
					</div>
				</div>
				<div style="display:flex;flex-direction:column;gap:4px;">
					<label style="font-family:var(--font-mono);font-size:11px;color:#636363;text-transform:uppercase;">Message</label>
					<textarea bind:value={editMessage} rows="3" style="padding:8px 12px;font-family:var(--font-sans);font-size:13px;border:1px solid #9E9E9E;background:#fff;outline:none;resize:vertical;"></textarea>
				</div>
				<div style="display:flex;flex-direction:column;gap:4px;">
					<label style="font-family:var(--font-mono);font-size:11px;color:#636363;text-transform:uppercase;">Internal Notes</label>
					<textarea bind:value={editNotes} rows="3" style="padding:8px 12px;font-family:var(--font-mono);font-size:12px;border:1px solid #9E9E9E;background:#fff;outline:none;resize:vertical;" placeholder="Admin notes about this consultation..."></textarea>
				</div>
				<div style="display:flex;gap:10px;margin-top:8px;">
					<button onclick={saveEdit} disabled={saving} style="padding:10px 24px;font-family:var(--font-mono);font-size:12px;background:#0E0E0E;color:#F5F0E8;border:none;cursor:pointer;border-radius:8px 2px 10px 2px;">{saving ? 'Saving...' : 'Save Changes'}</button>
					<button onclick={() => showEditModal = false} style="padding:10px 24px;font-family:var(--font-mono);font-size:12px;background:transparent;color:#636363;border:1px solid #9E9E9E;cursor:pointer;border-radius:8px 2px 10px 2px;">Cancel</button>
				</div>
			</div>
		</div>
	</div>
{/if}