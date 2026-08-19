<script lang="ts">
	import { client } from '$lib/convex';
	import { api } from '../../../../../convex/_generated/api';
	import { auth } from '$lib/stores/auth';
	import CourseForm from '$lib/components/admin/CourseForm.svelte';
	import ModuleTree from '$lib/components/admin/ModuleTree.svelte';
	import AgentConfigForm from '$lib/components/admin/AgentConfigForm.svelte';
	import ClassroomSceneList from '$lib/components/admin/ClassroomSceneList.svelte';
	import ModalForm from '$lib/components/admin/ModalForm.svelte';
	import LessonEditor from '$lib/components/admin/LessonEditor.svelte';

	let { params }: { params: Record<string, string> } = $props();
	let courseId = $derived(params.id);

	let course = $state<any | null>(null);
	let agentConfig = $state<any | null>(null);
	let authUser = $state<unknown>(null);
	let convexUser = $state<any | null>(null);
	let saving = $state(false);
	let generating = $state(false);
	let genResult = $state('');

	let classroom = $state<any | null>(null);
	let scenesOpen = $state(false);
	let generatingClassroom = $state(false);

	let modules = $state<Array<{ id: string; title: string; description: string; order: number; lessons: Array<{ id: string; title: string; content_type: string; order: number }> }>>([]);

	// Modal state
	let modalShow = $state(false);
	let modalTitle = $state('');
	let modalMessage = $state('');
	let modalFields = $state<Array<{ key: string; label: string; value: string; type?: string; placeholder?: string }>>([]);
	let modalAction = $state<'add-module' | 'edit-module' | 'add-lesson'>('add-module');
	let modalModuleId = $state('');
	let modalConfirmLabel = $state('Save');

	// Lesson editor state
	let editingLessonId = $state('');
	let lessonEditorOpen = $state(false);

	$effect(() => {
		const unsub = auth.subscribe(u => authUser = u);
		return unsub;
	});

	$effect(() => {
		const email = (authUser as any)?.email;
		if (!email) { convexUser = null; return; }
		const unsub = client.subscribe(api.queries.users.getByEmail, { email }).onUpdate((u: any) => {
			convexUser = u;
		});
		return unsub;
	});

	$effect(() => {
		if (!courseId) return;
		const unsub = client.subscribe(api.queries.courses.get, { id: courseId as any }).onUpdate((data: any) => {
			course = data;
			title = data?.title || '';
			slug = data?.slug || '';
			description = data?.description || '';
			track = data?.track || 'engineering';
			format = data?.format || 'b2c';
			language = data?.language || 'en';
			price_mad = data?.price_mad;
			price_eur = data?.price_eur;
			max_students = data?.max_students;
		});
		return unsub;
	});

	$effect(() => {
		if (!courseId) { agentConfig = null; return; }
		const unsub = client.subscribe(api.queries.agents.getCourseAgentConfig, { course_id: courseId as any }).onUpdate((data: any) => {
			agentConfig = data;
			if (data) {
				system_prompt = data.system_prompt || '';
				tone = data.tone || 'friendly';
				style = data.style || 'socratic';
				proactivity = data.proactivity || 'responsive';
				knowledge_boundaries = data.knowledge_boundaries || [];
			}
		});
		return unsub;
	});

	$effect(() => {
		if (!courseId) return;
		const unsub = client.subscribe(api.queries.openmaic.getByCourse, { course_id: courseId as any }).onUpdate((data: any) => {
			classroom = data;
		});
		return unsub;
	});

	$effect(() => {
		if (!courseId) return;
		const unsub = client.subscribe(api.queries.modules.list, { course_id: courseId as any }).onUpdate((data: any) => {
			if (!data) { modules = []; return; }
			modules = data.map((m: any) => ({
				id: m._id,
				title: m.title,
				description: m.description,
				order: m.order,
				lessons: [] as Array<{ id: string; title: string; content_type: string; order: number }>,
			}));
			for (const mod of data) {
				client.subscribe(api.queries.lessons.list, { module_id: mod._id as any }).onUpdate((lessonData: any) => {
					if (lessonData) {
						modules = modules.map((m: any) =>
							m.id === mod._id ? { ...m, lessons: lessonData.map((l: any) => ({ id: l._id, title: l.title, content_type: l.content_type, order: l.order })) } : m
						);
					}
				});
			}
		});
		return unsub;
	});

	let title = $state('');
	let slug = $state('');
	let description = $state('');
	let track = $state('engineering');
	let format = $state('b2c');
	let language = $state('en');
	let price_mad = $state<number | undefined>(undefined);
	let price_eur = $state<number | undefined>(undefined);
	let max_students = $state<number | undefined>(undefined);

	let system_prompt = $state('');
	let tone = $state<string>('friendly');
	let style = $state<string>('socratic');
	let proactivity = $state<string>('responsive');
	let knowledge_boundaries = $state<string[]>([]);

	async function handleSubmit(e: Event) {
		e.preventDefault();
		saving = true;
		await client.mutation(api.mutations.courses.update, {
			id: courseId as any,
			userId: convexUser._id as any,
			title, slug, description,
			track: track as any,
			format: format as any,
			language: language as any,
			price_mad, price_eur, max_students,
		});
		saving = false;
	}

	async function handleSaveAgent() {
		await client.mutation(api.mutations.agents.upsertAgentConfig, {
			course_id: courseId as any,
			system_prompt,
			tone: tone as any,
			style: style as any,
			proactivity: proactivity as any,
			knowledge_boundaries,
		});
	}

	async function handleGenerate() {
		if (!description.trim()) {
			genResult = 'Course description is required before generating.';
			return;
		}
		generating = true;
		genResult = 'Generating course outline...';
		try {
			const result = await client.action(api.generateCourse.generateOutline, {
				course_id: courseId as any,
				target_modules: 5,
			});
			genResult = `Generated ${(result as any).modules.length} modules with ${(result as any).modules.reduce((a: number, m: any) => a + m.lesson_count, 0)} lessons.`;
		} catch (err: any) {
			genResult = `Error: ${err.message || err}`;
		}
		generating = false;
	}

	async function handleGenerateClassroom() {
		generatingClassroom = true;
		genResult = 'Generating AI classroom scenes...';
		try {
			let classId = classroom?._id;
			if (!classId) {
				classId = await client.mutation(api.mutations.openmaic.createClassroom, {
					course_id: courseId as any,
				});
			}
			const result = await client.action(api.actions.openmaic.generateClassroom, {
				classroom_id: classId,
				course_id: courseId as any,
			});
			genResult = `Generated ${(result as any).scenes_created} interactive scenes.`;
		} catch (err: any) {
			genResult = `Error: ${err.message || err}`;
		}
		generatingClassroom = false;
	}

	async function handlePublish() {
		await client.mutation(api.mutations.courses.publish, { id: courseId as any, userId: convexUser._id as any });
	}

	function openAddModule() {
		modalTitle = 'Add Module';
		modalMessage = '';
		modalFields = [
			{ key: 'title', label: 'Module Title', value: '', placeholder: 'Introduction to...' },
			{ key: 'description', label: 'Description', value: '', type: 'textarea', placeholder: 'What will this module cover?' },
		];
		modalConfirmLabel = 'Add Module';
		modalAction = 'add-module';
		modalShow = true;
	}
	function openEditModule(id: string) {
		const m = modules.find(x => x.id === id);
		if (!m) return;
		modalModuleId = id;
		modalTitle = 'Edit Module';
		modalMessage = '';
		modalFields = [
			{ key: 'title', label: 'Module Title', value: m.title },
			{ key: 'description', label: 'Description', value: m.description, type: 'textarea' },
		];
		modalConfirmLabel = 'Save';
		modalAction = 'edit-module';
		modalShow = true;
	}
	function openAddLesson(moduleId: string) {
		modalModuleId = moduleId;
		modalTitle = 'Add Lesson';
		modalMessage = '';
		modalFields = [
			{ key: 'title', label: 'Lesson Title', value: '', placeholder: 'Getting Started...' },
			{ key: 'description', label: 'Description', value: '', type: 'textarea', placeholder: 'Lesson overview...' },
			{ key: 'content_type', label: 'Content Type', value: 'text' },
			{ key: 'duration_minutes', label: 'Duration (minutes)', value: '15' },
		];
		modalConfirmLabel = 'Add Lesson';
		modalAction = 'add-lesson';
		modalShow = true;
	}
	async function handleModalConfirm(values: Record<string, string>) {
		modalShow = false;
		if (modalAction === 'add-module') {
			await client.mutation(api.mutations.modules.create, {
				course_id: courseId as any,
				title: values.title,
				description: values.description || '',
			});
		} else if (modalAction === 'edit-module') {
			await client.mutation(api.mutations.modules.update, {
				id: modalModuleId as any,
				title: values.title,
				description: values.description || '',
			});
		} else if (modalAction === 'add-lesson') {
			await client.mutation(api.mutations.lessons.create, {
				module_id: modalModuleId as any,
				title: values.title,
				description: values.description || '',
				content_type: values.content_type as any,
				duration_minutes: parseInt(values.duration_minutes) || 15,
			});
		}
	}
	async function handleDeleteModule(id: string) {
		if (!confirm('Delete this module and all its lessons?')) return;
		await client.mutation(api.mutations.modules.remove, { id: id as any });
	}
	async function handleDeleteLesson(id: string) {
		if (!confirm('Delete this lesson?')) return;
		await client.mutation(api.mutations.lessons.remove, { id: id as any });
	}
	function openLessonEditor(id: string) {
		editingLessonId = id;
		lessonEditorOpen = true;
	}
</script>

<div class="max-w-4xl">
	<div class="flex items-center justify-between mb-6">
		<h2 class="text-2xl font-bold" style="color: var(--color-ink);">Edit Course</h2>
		<div class="flex gap-2">
			<button
				onclick={handlePublish}
				class="px-4 py-2 text-sm font-medium transition-colors"
				style="background: rgba(255, 113, 32, 0.1); color: var(--color-orange);"
			>
				Publish
			</button>
			<button
				onclick={handleGenerate}
				disabled={generating}
				class="px-4 py-2 text-sm font-medium transition-colors disabled:opacity-50"
				style="background: var(--color-orange); color: #fff;"
			>
				{generating ? 'Generating...' : 'Generate Outline'}
			</button>
		</div>
	</div>

	{#if genResult}
		<div class="mb-6 px-4 py-3 text-sm" style="background: rgba(255, 113, 32, 0.05); border: 1px solid rgba(255, 113, 32, 0.15); color: var(--color-ink);">
			{genResult}
		</div>
	{/if}

	<div class="space-y-8">
		<div class="card p-6">
			<h3 class="text-lg font-semibold mb-4">Course Details</h3>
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
				submitLabel={saving ? 'Saving...' : 'Save Changes'}
				onSubmit={handleSubmit}
			/>
		</div>

		<div class="card p-6">
			<ModuleTree
				bind:modules
				onAddModule={openAddModule}
				onEditModule={openEditModule}
				onDeleteModule={handleDeleteModule}
				onAddLesson={openAddLesson}
				onEditLesson={openLessonEditor}
				onDeleteLesson={handleDeleteLesson}
			/>
		</div>

		<div class="card p-6">
			<div class="flex items-center justify-between mb-4">
				<h3 class="text-lg font-semibold">AI Classroom</h3>
				<button
					onclick={handleGenerateClassroom}
					disabled={generatingClassroom}
					class="px-4 py-2 text-sm font-medium transition-colors disabled:opacity-50"
					style="background: var(--color-orange); color: #fff;"
				>
					{generatingClassroom ? 'Generating...' : 'Generate Classroom'}
				</button>
			</div>
			{#if classroom}
				<div class="flex items-center gap-3 mb-3">
					<span class="text-sm">Status:</span>
					<span class="text-xs px-2 py-0.5" style={classroom.status === 'ready' ? 'background: rgba(255, 113, 32, 0.1); color: var(--color-orange);' : classroom.status === 'failed' ? 'background: rgba(255, 113, 32, 0.1); color: var(--color-orange);' : 'background: rgba(42,42,42,0.08); color: var(--color-ink-muted);'}>
						{classroom.status}
					</span>
					{#if classroom.status === 'ready'}
						<button
							onclick={() => scenesOpen = !scenesOpen}
							class="text-xs" style="color: var(--color-orange);"
						>
							{scenesOpen ? 'Hide Scenes' : 'View Scenes'}
						</button>
					{/if}
				</div>
				{#if classroom.error_message}
					<p class="text-sm mb-2" style="color: var(--color-orange);">{classroom.error_message}</p>
				{/if}
				{#if classroom.status === 'ready' && scenesOpen}
					<ClassroomSceneList classroomId={classroom._id} />
				{/if}
			{:else}
				<p class="text-sm" style="color: var(--color-ink-muted);">No AI classroom generated yet. Click "Generate Classroom" to create interactive learning scenes.</p>
			{/if}
		</div>

		<div class="card p-6">
			<h3 class="text-lg font-semibold mb-4">Agent Configuration</h3>
			<AgentConfigForm
				bind:system_prompt
				bind:tone
				bind:style
				bind:proactivity
				bind:knowledge_boundaries
				onSave={handleSaveAgent}
			/>
		</div>
	</div>
</div>

<ModalForm
	bind:show={modalShow}
	title={modalTitle}
	message={modalMessage}
	fields={modalFields}
	confirmLabel={modalConfirmLabel}
	onConfirm={handleModalConfirm}
	onCancel={() => modalShow = false}
/>

<LessonEditor
	lessonId={editingLessonId}
	bind:show={lessonEditorOpen}
	onClose={() => lessonEditorOpen = false}
/>
