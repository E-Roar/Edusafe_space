<script lang="ts">
	interface Module {
		id: string;
		title: string;
		description: string;
		order: number;
		lessons: Lesson[];
	}

	interface Lesson {
		id: string;
		title: string;
		content_type: string;
		order: number;
	}

	let {
		modules = $bindable<Module[]>([]),
		onAddModule = () => {},
		onEditModule = (_id: string) => {},
		onDeleteModule = (_id: string) => {},
		onAddLesson = (_moduleId: string) => {},
		onEditLesson = (_id: string) => {},
		onDeleteLesson = (_id: string) => {},
	}: {
		modules?: Module[];
		onAddModule?: () => void;
		onEditModule?: (id: string) => void;
		onDeleteModule?: (id: string) => void;
		onAddLesson?: (moduleId: string) => void;
		onEditLesson?: (id: string) => void;
		onDeleteLesson?: (id: string) => void;
	} = $props();

	const typeLabels: Record<string, string> = {
		text: 'Text',
		video: 'Video',
		slides: 'Slides',
		quiz: 'Quiz',
		simulation: 'Simulation',
	};

	const typeColors: Record<string, string> = {
		text: 'color: var(--color-orange); background: rgba(255, 113, 32, 0.1)',
		video: 'color: var(--color-orange); background: rgba(255, 113, 32, 0.1)',
		slides: 'color: var(--color-ink); background: rgba(42,42,42,0.08)',
		quiz: 'color: var(--color-orange); background: rgba(255, 113, 32, 0.1)',
		simulation: 'color: var(--color-orange); background: rgba(255, 113, 32, 0.1)',
	};
</script>

<div class="space-y-4">
	<div class="flex items-center justify-between">
		<h3 class="text-lg font-semibold">Modules</h3>
		<button
			onclick={onAddModule}
			class="text-sm font-medium transition-colors" style="color: var(--color-orange);"
		>
			+ Add Module
		</button>
	</div>

	{#if modules.length === 0}
		<div class="text-center py-8" style="color: var(--color-ink-muted); background: var(--color-paper-warm);">
			<p class="text-sm">No modules yet. Add your first module.</p>
		</div>
	{/if}

	{#each modules as module, i}
		<div class="card overflow-hidden">
			<div class="flex items-center justify-between px-4 py-3 border-b" style="border-color: var(--color-border);">
				<div class="flex items-center gap-3">
					<span class="text-xs font-mono" style="color: var(--color-ink-dim);">M{i + 1}</span>
					<span class="font-medium text-sm">{module.title || 'Untitled Module'}</span>
				</div>
				<div class="flex items-center gap-2">
					<button
						onclick={() => onAddLesson(module.id)}
						class="text-xs" style="color: var(--color-orange);"
					>
						+ Lesson
					</button>
					<button
						onclick={() => onEditModule(module.id)}
						class="text-xs" style="color: var(--color-ink-dim);"
					>
						Edit
					</button>
					<button
						onclick={() => onDeleteModule(module.id)}
						class="text-xs" style="color: var(--color-orange);"
					>
						Delete
					</button>
				</div>
			</div>

			{#if module.lessons.length > 0}
				<div class="divide-y" style="border-color: rgba(255, 113, 32, 0.08);">
					{#each module.lessons as lesson, j}
						<div class="flex items-center justify-between px-4 py-2.5 pl-10">
							<div class="flex items-center gap-3">
								<span class="text-xs font-mono" style="color: var(--color-ink-dim);">{i + 1}.{j + 1}</span>
								<span class="text-sm" style="color: var(--color-ink-muted);">{lesson.title || 'Untitled Lesson'}</span>
								<span class="text-xs px-2 py-0.5" style={typeColors[lesson.content_type] || 'color: var(--color-ink-dim); background: rgba(0,0,0,0.05)'}>
									{typeLabels[lesson.content_type] || lesson.content_type}
								</span>
							</div>
							<div class="flex items-center gap-2">
								<button
									onclick={() => onEditLesson(lesson.id)}
									class="text-xs" style="color: var(--color-ink-dim);"
								>
									Edit
								</button>
								<button
									onclick={() => onDeleteLesson(lesson.id)}
									class="text-xs" style="color: var(--color-orange);"
								>
									Delete
								</button>
							</div>
						</div>
					{/each}
				</div>
			{:else}
				<div class="px-4 py-3 pl-10 text-sm" style="color: var(--color-ink-dim);">
					No lessons yet
				</div>
			{/if}
		</div>
	{/each}
</div>
