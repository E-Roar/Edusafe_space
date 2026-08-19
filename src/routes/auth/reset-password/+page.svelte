<script lang="ts">
	let email = $state('');
	let submitted = $state(false);

	async function handleSubmit() {
		if (!email) return;
		try {
			const { client } = await import('$lib/convex');
			const { api } = await import('../../../../convex/_generated/api');
			await client.action(api.auth.requestPasswordReset, { email });
			submitted = true;
		} catch (e) {
			console.error(e);
		}
	}
</script>

<div class="max-w-sm mx-auto px-6 py-24">
	<h1 class="text-2xl font-bold mb-2 text-center" style="color: var(--color-ink);">Reset Password</h1>

	{#if submitted}
		<div class="card p-6 text-center">
			<p class="text-sm" style="color: var(--color-ink-muted);">If an account with that email exists, you'll receive a reset link shortly.</p>
			<a href="/login" class="text-sm mt-4 inline-block" style="color: var(--color-orange);">Back to sign in</a>
		</div>
	{:else}
		<p class="text-sm text-center mb-8" style="color: var(--color-ink-muted);">Enter your email to receive a password reset link.</p>
		<div class="card p-6">
			<div class="space-y-4">
				<div class="space-y-2">
					<label for="reset-email" class="text-sm" style="color: var(--color-ink-muted);">Email</label>
					<input id="reset-email" type="email" bind:value={email}
						class="w-full px-3 py-2 text-sm border focus:outline-none"
						style="background: var(--color-paper); border-color: var(--color-border-mid); color: var(--color-ink);"
						placeholder="you@example.com"
					/>
				</div>
				<button onclick={handleSubmit}
					class="w-full py-2.5 text-sm font-medium" style="background: var(--color-orange); color: #fff;"
				>
					Send Reset Link
				</button>
				<div class="text-center">
					<a href="/login" class="text-xs" style="color: var(--color-orange);">Back to sign in</a>
				</div>
			</div>
		</div>
	{/if}
</div>
