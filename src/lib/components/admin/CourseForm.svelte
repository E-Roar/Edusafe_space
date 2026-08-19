<script lang="ts">
	let {
		title = $bindable(''),
		slug = $bindable(''),
		description = $bindable(''),
		track = $bindable('engineering'),
		format = $bindable('b2c'),
		language = $bindable('en'),
		price_mad = $bindable<number | undefined>(undefined),
		price_eur = $bindable<number | undefined>(undefined),
		max_students = $bindable<number | undefined>(undefined),
		submitLabel = 'Save',
		onSubmit = () => {},
	}: {
		title?: string;
		slug?: string;
		description?: string;
		track?: string;
		format?: string;
		language?: string;
		price_mad?: number | undefined;
		price_eur?: number | undefined;
		max_students?: number | undefined;
		submitLabel?: string;
		onSubmit?: (e: SubmitEvent) => void;
	} = $props();

	let id = 0;
	function uid() { return `cf-${++id}`; }

	function generateSlug(val: string) {
		slug = val.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
	}
</script>

<form onsubmit={onSubmit} class="space-y-6">
	<div class="grid grid-cols-2 gap-6">
		<div class="space-y-2">
			<label for={uid()} class="text-sm font-medium" style="color: var(--color-ink-muted);">Title</label>
			<input id={uid()}
				bind:value={title}
				oninput={() => generateSlug(title)}
				class="w-full px-3 py-2 text-sm border focus:outline-none"
				style="background: var(--color-paper); border-color: var(--color-border-mid); color: var(--color-ink);"
				required
			/>
		</div>
		<div class="space-y-2">
			<label for={uid()} class="text-sm font-medium" style="color: var(--color-ink-muted);">Slug</label>
			<input id={uid()}
				bind:value={slug}
				class="w-full px-3 py-2 text-sm border focus:outline-none font-mono"
				style="background: var(--color-paper); border-color: var(--color-border-mid); color: var(--color-ink);"
				required
			/>
		</div>
	</div>

	<div class="space-y-2">
		<label for={uid()} class="text-sm font-medium" style="color: var(--color-ink-muted);">Description</label>
		<textarea id={uid()}
			bind:value={description}
			class="w-full px-3 py-2 text-sm border focus:outline-none h-24"
			style="background: var(--color-paper); border-color: var(--color-border-mid); color: var(--color-ink);"
			required
		></textarea>
	</div>

	<div class="grid grid-cols-3 gap-6">
		<div class="space-y-2">
			<label for={uid()} class="text-sm font-medium" style="color: var(--color-ink-muted);">Track</label>
			<select id={uid()}
				bind:value={track}
				class="w-full px-3 py-2 text-sm border focus:outline-none"
				style="background: var(--color-paper); border-color: var(--color-border-mid); color: var(--color-ink);"
			>
				<option value="engineering">Engineering</option>
				<option value="pedagogy">Pedagogy</option>
				<option value="document">Document</option>
			</select>
		</div>
		<div class="space-y-2">
			<label for={uid()} class="text-sm font-medium" style="color: var(--color-ink-muted);">Format</label>
			<select id={uid()}
				bind:value={format}
				class="w-full px-3 py-2 text-sm border focus:outline-none"
				style="background: var(--color-paper); border-color: var(--color-border-mid); color: var(--color-ink);"
			>
				<option value="b2c">B2C</option>
				<option value="b2b">B2B</option>
			</select>
		</div>
		<div class="space-y-2">
			<label for={uid()} class="text-sm font-medium" style="color: var(--color-ink-muted);">Language</label>
			<select id={uid()}
				bind:value={language}
				class="w-full px-3 py-2 text-sm border focus:outline-none"
				style="background: var(--color-paper); border-color: var(--color-border-mid); color: var(--color-ink);"
			>
				<option value="en">English</option>
				<option value="ar">Arabic</option>
			</select>
		</div>
	</div>

	<div class="grid grid-cols-3 gap-6">
		<div class="space-y-2">
			<label for={uid()} class="text-sm font-medium" style="color: var(--color-ink-muted);">Price (MAD)</label>
			<input id={uid()} type="number"
				bind:value={price_mad}
				class="w-full px-3 py-2 text-sm border focus:outline-none"
				style="background: var(--color-paper); border-color: var(--color-border-mid); color: var(--color-ink);"
			/>
		</div>
		<div class="space-y-2">
			<label for={uid()} class="text-sm font-medium" style="color: var(--color-ink-muted);">Price (EUR)</label>
			<input id={uid()} type="number"
				bind:value={price_eur}
				class="w-full px-3 py-2 text-sm border focus:outline-none"
				style="background: var(--color-paper); border-color: var(--color-border-mid); color: var(--color-ink);"
			/>
		</div>
		<div class="space-y-2">
			<label for={uid()} class="text-sm font-medium" style="color: var(--color-ink-muted);">Max Students</label>
			<input id={uid()} type="number"
				bind:value={max_students}
				class="w-full px-3 py-2 text-sm border focus:outline-none"
				style="background: var(--color-paper); border-color: var(--color-border-mid); color: var(--color-ink);"
			/>
		</div>
	</div>

	<div class="flex justify-end gap-3 pt-4">
		<a
			href="/admin/courses"
			class="px-4 py-2 text-sm transition-colors" style="color: var(--color-ink-dim);"
		>
			Cancel
		</a>
		<button
			type="submit"
			class="px-6 py-2 text-sm font-medium transition-colors" style="background: var(--color-orange); color: #fff;"
		>
			{submitLabel}
		</button>
	</div>
</form>
