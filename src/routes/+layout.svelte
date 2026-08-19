<script lang="ts">
	import '../app.css';
	import { page } from '$app/stores';
	import { client } from '$lib/convex';
	import { api } from '../../convex/_generated/api';
	import { auth, type AuthUser } from '$lib/stores/auth';
	import space from '$lib/services/space';
	import AgentWidget from '$lib/components/student/AgentWidget.svelte';

	let { children } = $props();

	const isAdmin = $derived($page.url.pathname.startsWith('/admin'));
	const isKG = $derived($page.url.pathname.startsWith('/graph'));
	const currentPath = $derived($page.url.pathname);
	let menuOpen = $state(false);
	let user: AuthUser | null = $state(null);
	let scrolled = $state(false);

	$effect(() => {
		function onScroll() {
			scrolled = window.scrollY > 60;
		}
		onScroll();
		window.addEventListener('scroll', onScroll, { passive: true });
		return () => window.removeEventListener('scroll', onScroll);
	});

	let spaceManifest: any = $state(null);
	let spaceSkills: any = $state([]);
	let platformConfig: any = $state(null);
	let globalInstanceId = $state('');

	$effect(() => {
		if (!user || !currentPath || currentPath.startsWith('/learn/') || currentPath.startsWith('/admin')) return;
		const uid = user._id;
		client.query(api.queries.agents.getGlobalInstance, { user_id: uid as any })
			.then((instance: any) => {
				if (instance) {
					globalInstanceId = instance._id;
				} else {
					client.mutation(api.mutations.agents.createGlobalInstance, {
						user_id: uid as any,
					}).then((id: any) => globalInstanceId = id);
				}
			}).catch(() => {});
	});

	$effect(() => {
		const unsub = auth.subscribe(u => user = u);
		return unsub;
	});

	$effect(() => {
		if (!currentPath) return;
		space.init(currentPath);
		const unsub = space.subscribe((s) => {
			spaceManifest = s.manifest;
			spaceSkills = s.skills;
		});
		return unsub;
	});

	$effect(() => {
		const unsub = client.subscribe(api.queries.platform_config.get, {}).onUpdate((data: any) => {
			platformConfig = data;
		});
		return unsub;
	});

	const showAgent = $derived(!!user && !!currentPath && !currentPath.startsWith('/admin') && !currentPath.startsWith('/learn/'));

	function logout() {
		auth.logout();
	}
</script>

<svelte:head>
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
	<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Bebas+Neue&family=JetBrains+Mono:wght@400;500;700&display=swap" rel="stylesheet" />
	<link rel="icon" type="image/svg+xml" href="/favicon.svg" />
</svelte:head>

<div class="paper-bg retro-grad">
	{#if !isAdmin}
		<header class="header-main" class:header-scrolled={scrolled}>
			<div class="header-inner">
				<a href="/" class="header-logo">
					Optim<div class="logo-accent">Atlas</div>
				</a>
				<button
					onclick={() => menuOpen = !menuOpen}
					class="menu-toggle"
					aria-label="Toggle menu"
				>
					<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#0E0E0E" stroke-width="2">
						<path d="M3 6h18M3 12h18M3 18h18" />
					</svg>
				</button>
				<nav class="nav-desktop">
					<a href="/courses" class="nav-link">Courses</a>
					<a href="/portfolio" class="nav-link">Portfolio</a>
					<a href="/community" class="nav-link">Community</a>
					<a href="/blog" class="nav-link">Blog</a>
					<a href="/graph" class="nav-link">Graph</a>
					<div class="nav-actions">
						<a href="/ecosystem" class="nav-link nav-eco">Our Ecosystem</a>
						{#if user}
							<a href={user.role === 'admin' ? '/admin' : '/profile'} class="nav-link">Dashboard</a>
							<button onclick={logout} class="btn-primary-text btn-signout">Sign Out</button>
						{:else}
							<a href="/login" class="btn-primary">Sign In</a>
						{/if}
					</div>
				</nav>
			</div>
			{#if menuOpen}
				<div class="mobile-menu">
					<div class="mobile-menu-inner">
						<a href="/courses" class="mobile-link" onclick={() => menuOpen = false}>Courses</a>
						<a href="/portfolio" class="mobile-link" onclick={() => menuOpen = false}>Portfolio</a>
						<a href="/community" class="mobile-link" onclick={() => menuOpen = false}>Community</a>
						<a href="/blog" class="mobile-link" onclick={() => menuOpen = false}>Blog</a>
						<a href="/graph" class="mobile-link" onclick={() => menuOpen = false}>Graph</a>
						<a href="/resources" class="mobile-link" onclick={() => menuOpen = false}>Resources</a>
						<a href="/organizations" class="mobile-link" onclick={() => menuOpen = false}>Orgs</a>
						<a href="/ecosystem" class="mobile-link" onclick={() => menuOpen = false}>Ecosystem</a>
						{#if user}
							<a href={user.role === 'admin' ? '/admin' : '/profile'} class="mobile-link" onclick={() => menuOpen = false}>Dashboard</a>
							<a href="/certificates" class="mobile-link" onclick={() => menuOpen = false}>Certificates</a>
							<button onclick={() => { logout(); menuOpen = false; }} class="mobile-link mobile-signout">Sign Out</button>
						{:else}
							<a href="/login" class="btn-primary mobile-signin" onclick={() => menuOpen = false}>Sign In</a>
						{/if}
					</div>
				</div>
			{/if}
		</header>
	{/if}

	{@render children()}

	{#if showAgent && globalInstanceId}
		<AgentWidget
			userName={user?.name || 'Student'}
			userId={user?._id || ''}
			agentInstanceId={globalInstanceId}
			spaceManifest={spaceManifest}
			spaceSkills={spaceSkills}
			provider={platformConfig?.provider || 'openrouter'}
		/>
	{/if}
</div>

<style>
	.header-main {
		position: sticky;
		top: 0;
		z-index: 50;
		background: transparent;
		transition: background 0.25s ease;
	}

	.header-scrolled {
		background: rgba(228,228,228,0.75);
		backdrop-filter: blur(8px);
		-webkit-backdrop-filter: blur(8px);
	}

	.header-inner {
		display: flex;
		align-items: center;
		justify-content: space-between;
		max-width: 1200px;
		margin: 0 auto;
		padding: 16px 24px;
	}

	.header-logo {
		display: flex;
		align-items: baseline;
		gap: 0;
		font-family: 'Inter', 'Helvetica Neue', sans-serif;
		font-size: 22px;
		font-weight: 700;
		color: var(--color-ink);
		text-decoration: none;
	}

	.logo-accent {
		color: var(--color-orange);
	}

	.menu-toggle {
		display: none;
		background: none;
		border: none;
		cursor: pointer;
		padding: 4px;
	}

	.nav-desktop {
		display: flex;
		align-items: center;
		gap: 28px;
	}

	.nav-link {
		font-family: var(--font-mono);
		font-size: 14px;
		color: var(--color-ink);
		text-decoration: none;
		text-transform: uppercase;
		letter-spacing: 0.02em;
		transition: opacity 0.2s ease;
		background: none;
		border: none;
		cursor: pointer;
		padding: 0;
	}

	.nav-link:hover {
		opacity: 0.6;
	}

	.nav-actions {
		display: flex;
		align-items: center;
		gap: 20px;
		margin-left: 12px;
	}

	.nav-eco {
		color: var(--color-orange);
	}

	.btn-signout {
		background: transparent;
		color: var(--color-orange);
		font-size: 13px;
		padding: 8px 18px;
	}

	@media (max-width: 768px) {
		.nav-desktop {
			display: none;
		}

		.menu-toggle {
			display: block;
		}

		.header-inner {
			padding: 12px 16px;
		}

		.mobile-menu {
			background: var(--color-paper);
			border-bottom: 1px solid var(--color-border);
		}

		.mobile-menu-inner {
			display: flex;
			flex-direction: column;
			gap: 4px;
			padding: 12px 16px 20px;
		}

		.mobile-link {
			font-family: var(--font-mono);
			font-size: 13px;
			color: var(--color-ink);
			text-decoration: none;
			padding: 10px 0;
			text-transform: uppercase;
			letter-spacing: 0.02em;
			background: none;
			border: none;
			cursor: pointer;
			text-align: left;
		}

		.mobile-signout {
			color: var(--color-orange);
		}

		.mobile-signin {
			margin-top: 8px;
			text-align: center;
			font-size: 13px;
			padding: 10px 20px;
		}
	}
</style>
