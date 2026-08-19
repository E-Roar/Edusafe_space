<script lang="ts">
	import { page } from '$app/stores';
	import { goto } from '$app/navigation';
	import { auth, type AuthUser } from '$lib/stores/auth';

	let { children } = $props();

	let user: AuthUser | null = $state(null);
	$effect(() => {
		const unsub = auth.subscribe(u => {
			user = u;
			if (u === null) {
				const currentPath = $page.url.pathname + $page.url.search;
				goto('/login?redirect=' + encodeURIComponent(currentPath));
			} else if (u.role !== 'admin') {
				goto('/');
			}
		});
		return unsub;
	});

	const sections = [
		{
			label: 'Management',
			links: [
				{ href: '/admin', label: 'Dashboard', icon: '📊' },
				{ href: '/admin/courses', label: 'Courses', icon: '📚' },
				{ href: '/admin/users', label: 'Users', icon: '👥' },
				{ href: '/admin/organizations', label: 'Organizations', icon: '🏢' },
				{ href: '/admin/events', label: 'Events', icon: '📅' },
				{ href: '/admin/spaces', label: 'Spaces & Agents', icon: '🧠' },
			],
		},
		{
			label: 'Content',
			links: [
				{ href: '/admin/badges', label: 'Badges & Certs', icon: '🏅' },
				{ href: '/admin/blog', label: 'Blog', icon: '✍️' },
				{ href: '/admin/resources', label: 'Resources', icon: '📎' },
				{ href: '/admin/consultations', label: 'Consultations', icon: '📋' },
			],
		},
	];
</script>

{#if !user}
	<div class="flex h-screen paper-bg items-center justify-center">
		<p style="color: var(--color-ink-dim);">Checking access...</p>
	</div>
{:else if user.role !== 'admin'}
	<div class="flex h-screen paper-bg items-center justify-center">
		<div class="text-center">
			<p style="color: var(--color-orange); font-size: 1.25rem; font-weight: 600;">Access Denied</p>
			<p class="mt-2" style="color: var(--color-ink-muted);">You do not have admin privileges.</p>
			<a href="/" class="inline-block mt-4 px-4 py-2 text-sm font-medium" style="background: var(--color-orange); color: #fff;">Back to Home</a>
		</div>
	</div>
{:else}
<div class="flex h-screen paper-bg">
	<aside class="w-64 card border-r p-6 flex flex-col flex-shrink-0" style="border-color: var(--color-border);">
		<div class="mb-8">
			<h1 class="display-heading text-2xl uppercase leading-none" style="color: var(--color-orange);">Atlas</h1>
			<p class="sys-label mt-0.5" style="color: var(--color-ink-dim);">Admin Panel</p>
		</div>
		<nav class="flex flex-col gap-4">
			{#each sections as section}
				<div>
					<p class="sidebar-link active" style="padding: 0 16px 4px; opacity: 0.4; cursor: default;">{section.label}</p>
					<div class="flex flex-col gap-0.5">
						{#each section.links as item}
							<a
								href={item.href}
								class="sidebar-link"
								class:active={$page.url.pathname === item.href}
							>
								<span class="text-xs">{item.icon}</span>
								<span>{item.label}</span>
							</a>
						{/each}
					</div>
				</div>
			{/each}
		</nav>
		<div class="mt-auto pt-6 border-t" style="border-color: var(--color-border);">
			<a href="/admin" class="sidebar-link" style="padding: 8px 0;">← Dashboard</a>
			<a href="/" class="sidebar-link" style="padding: 8px 0;">← Back to site</a>
		</div>
	</aside>
	<main class="flex-1 overflow-auto p-8">
		{@render children()}
	</main>
</div>
{/if}
