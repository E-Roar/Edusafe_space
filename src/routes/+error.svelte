<script lang="ts">
	import { page } from '$app/stores';
</script>

<svelte:head>
	<title>Error — EduSafe.Space</title>
</svelte:head>

<div class="min-h-screen flex items-center justify-center px-6">
	<div class="text-center max-w-md">
		<h1 class="text-5xl font-bold" style="color: var(--color-orange);">
			{$page.status}
		</h1>
		<p class="mt-2 text-lg" style="color: var(--color-ink-muted);">
			{$page.error?.message || 'Something went wrong'}
		</p>
		<a href="/" class="mt-6 inline-block px-6 py-2 text-sm font-medium transition-colors" style="background: var(--color-orange); color: #fff;">
			Go Home
		</a>
	</div>
</div>
