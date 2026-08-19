<script lang="ts">
	import { goto } from '$app/navigation';
	import { client } from '$lib/convex';
	import { api } from '../../../../../convex/_generated/api';
	import { auth } from '$lib/stores/auth';
	import CourseForm from '$lib/components/admin/CourseForm.svelte';

	let title = $state('');
	let slug = $state('');
	let description = $state('');
	let track = $state('engineering');
	let format = $state('b2c');
	let language = $state('en');
	let price_mad = $state<number | undefined>(undefined);
	let price_eur = $state<number | undefined>(undefined);
	let max_students = $state<number | undefined>(undefined);
	let saving = $state(false);

	async function handleSubmit(e: Event) {
		e.preventDefault();
		saving = true;
		let user: any = null;
		auth.subscribe(u => user = u)();
		if (!user) { saving = false; return; }
		const id = await client.mutation(api.mutations.courses.create, {
			title, slug, description,
			track, format, language,
			price_mad, price_eur, max_students,
			created_by: user._id,
		});
		goto(`/admin/courses/${id}`);
	}
</script>

<div class="max-w-3xl">
	<h2 class="text-2xl font-bold mb-6" style="color: var(--color-ink);">Create Course</h2>
	<div class="card p-6">
		<CourseForm
			bind:title
			bind:slug
			bind:description
			bind:track
			bind:format
			bind:language
			bind:price_mad
			bind:price_eur
			bind:max_students
			submitLabel={saving ? 'Saving...' : 'Create Course'}
			onSubmit={handleSubmit}
		/>
	</div>
</div>
