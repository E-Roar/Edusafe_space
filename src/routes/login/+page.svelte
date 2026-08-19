<script lang="ts">
	import { page } from '$app/stores';
	import { goto } from '$app/navigation';
	import { client } from '$lib/convex';
	import { api } from '../../../convex/_generated/api';
	import { auth } from '$lib/stores/auth';

	let email = $state('');
	let password = $state('');
	let name = $state('');
	let error = $state('');
	let isLoading = $state(false);
	let isSignUp = $state(false);
	let showExtras = $state(false);
	let redirectTo = $derived($page.url.searchParams.get('redirect') || '/profile');

	// Extended registration fields
	let profession = $state('');
	let job_title = $state('');
	let industry = $state('');
	let phone = $state('');

	async function handleSubmit() {
		error = '';
		if (!email || !password) {
			error = 'Please fill in all fields.';
			return;
		}
		if (isSignUp && !name) {
			error = 'Please enter your name.';
			return;
		}
		if (password.length < 6) {
			error = 'Password must be at least 6 characters.';
			return;
		}
		isLoading = true;
		try {
			if (isSignUp) {
				const user = await client.action(api.auth.register, {
					email, password, name, locale: 'en',
					profession: profession || undefined,
					job_title: job_title || undefined,
					industry: industry || undefined,
					phone: phone || undefined,
				});
				auth.login(user);
			} else {
				const user = await client.action(api.auth.login, {
					email, password,
				});
				auth.login(user);
			}
			goto(redirectTo);
		} catch (e: unknown) {
			error = e instanceof Error ? e.message : 'Something went wrong.';
		} finally {
			isLoading = false;
		}
	}
</script>

<div class="max-w-sm mx-auto px-6 py-24">
	<h1 class="page-heading text-center">
		{isSignUp ? 'Create Account' : 'Sign In'}
	</h1>
	<div class="card p-6">
		<div class="space-y-4">
			{#if error}
				<p class="text-sm" style="color: var(--color-orange);">{error}</p>
			{/if}

			{#if isSignUp}
				<div class="space-y-2">
					<label for="signup-name" class="card-label">Full name *</label>
					<input id="signup-name" type="text"
						bind:value={name}
						class="w-full form-input"
						placeholder="Your full name"
					/>
				</div>
			{/if}

			<div class="space-y-2">
				<label for="login-email" class="card-label">Email *</label>
				<input id="login-email" type="email"
					bind:value={email}
					class="w-full form-input"
					placeholder="you@example.com"
				/>
			</div>

			<div class="space-y-2">
				<label for="login-password" class="card-label">Password *</label>
				<input id="login-password" type="password"
					bind:value={password}
					class="w-full form-input"
					placeholder="Min 6 characters"
				/>
			</div>

			{#if isSignUp}
				<button
					onclick={() => showExtras = !showExtras}
					class="sys-label underline"
					style="color: var(--color-orange); background: none; border: none; cursor: pointer;"
				>
					{showExtras ? '- Hide optional details' : '+ Add professional details (optional)'}
				</button>

				{#if showExtras}
					<div class="space-y-3 border-l-2 pl-4" style="border-color: var(--color-border);">
						<div class="space-y-2">
							<label for="reg-profession" class="card-label">Profession</label>
							<input id="reg-profession" type="text"
								bind:value={profession}
								class="w-full form-input"
								placeholder="e.g. AI Engineer, Teacher"
							/>
						</div>
						<div class="space-y-2">
							<label for="reg-jobtitle" class="card-label">Job title</label>
							<input id="reg-jobtitle" type="text"
								bind:value={job_title}
								class="w-full form-input"
								placeholder="e.g. ML Engineer, Professor"
							/>
						</div>
						<div class="space-y-2">
							<label for="reg-industry" class="card-label">Industry</label>
							<select id="reg-industry"
								bind:value={industry}
								class="w-full form-input"
							>
								<option value="">Select industry</option>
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
						<div class="space-y-2">
							<label for="reg-phone" class="card-label">Phone (for event notifications)</label>
							<input id="reg-phone" type="tel"
								bind:value={phone}
								class="w-full form-input"
								placeholder="+212 6XX XXX XXX"
							/>
						</div>
					</div>
				{/if}
			{/if}

			<button
				onclick={handleSubmit}
				disabled={isLoading}
				class="w-full py-2.5 font-medium transition-colors disabled:opacity-50"
				style="background: var(--color-orange); color: #fff;"
			>
				{isLoading ? 'Please wait...' : isSignUp ? 'Create Account' : 'Sign In'}
			</button>

			<div class="flex justify-between sys-label">
				<button
					class="underline hover:opacity-70"
					style="color: var(--color-orange); background: none; border: none; cursor: pointer;"
					onclick={() => { isSignUp = !isSignUp; error = ''; showExtras = false; }}
				>
					{isSignUp ? 'Already have an account? Sign in' : "Don't have an account? Sign up"}
				</button>
				{#if !isSignUp}
					<button
						class="underline hover:opacity-70"
						style="color: var(--color-ink-dim); background: none; border: none; cursor: pointer;"
						onclick={() => goto('/auth/reset-password')}
					>
						Forgot password?
					</button>
				{/if}
			</div>
		</div>
	</div>
</div>
