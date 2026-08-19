<script lang="ts">
	let {
		title = '',
		message = '',
		fields = [] as Array<{ key: string; label: string; value: string; type?: string; placeholder?: string }>,
		show = $bindable(false),
		confirmLabel = 'Save',
		onConfirm = (_values: Record<string, string>) => {},
		onCancel = () => {},
	}: {
		title?: string;
		message?: string;
		fields?: Array<{ key: string; label: string; value: string; type?: string; placeholder?: string }>;
		show?: boolean;
		confirmLabel?: string;
		onConfirm?: (values: Record<string, string>) => void;
		onCancel?: () => void;
	} = $props();

	let values = $state<Record<string, string>>({});

	$effect(() => {
		if (show) {
			values = {};
			for (const f of fields) values[f.key] = f.value;
		}
	});

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Escape') onCancel();
		if (e.key === 'Enter' && !e.shiftKey) {
			e.preventDefault();
			onConfirm(values);
		}
	}
</script>

{#if show}
	<div
		class="fixed inset-0 z-50 flex items-center justify-center"
		style="background: rgba(42,42,42,0.5);"
		onkeydown={handleKeydown}
		role="dialog"
		aria-modal="true"
		aria-label={title}
	>
		<div class="w-full max-w-md mx-4" style="background: #f4efe6; border: 1px solid rgba(255, 113, 32, 0.2);">
			<div class="flex items-center justify-between px-5 py-4 border-b" style="border-color: var(--color-border);">
				<h3 class="font-semibold text-sm" style="color: var(--color-ink);">{title}</h3>
				<button onclick={onCancel} class="text-lg" style="color: var(--color-ink-dim);">✕</button>
			</div>
			<div class="px-5 py-4 space-y-4">
				{#if message}
					<p class="text-sm" style="color: var(--color-ink-muted);">{message}</p>
				{/if}
				{#each fields as field}
					<div class="space-y-1.5">
						<label class="text-xs font-medium" style="color: var(--color-ink-muted);">{field.label}</label>
						{#if field.type === 'textarea'}
							<textarea bind:value={values[field.key]}
								class="w-full px-3 py-2 text-sm border focus:outline-none"
								style="background: var(--color-paper); border-color: var(--color-border-mid); color: var(--color-ink);"
								placeholder={field.placeholder}
							></textarea>
						{:else}
							<input bind:value={values[field.key]}
								type={field.type || 'text'}
								class="w-full px-3 py-2 text-sm border focus:outline-none"
								style="background: var(--color-paper); border-color: var(--color-border-mid); color: var(--color-ink);"
								placeholder={field.placeholder}
							/>
						{/if}
					</div>
				{/each}
			</div>
			<div class="flex justify-end gap-3 px-5 py-4 border-t" style="border-color: var(--color-border);">
				<button onclick={onCancel}
					class="px-4 py-2 text-sm transition-colors" style="color: var(--color-ink-dim);"
				>
					Cancel
				</button>
				<button onclick={() => onConfirm(values)}
					class="px-5 py-2 text-sm font-medium transition-colors"
					style="background: var(--color-orange); color: #fff;"
				>
					{confirmLabel}
				</button>
			</div>
		</div>
	</div>
{/if}
