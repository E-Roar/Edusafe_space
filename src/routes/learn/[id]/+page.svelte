<script lang="ts">
	import { page } from '$app/stores';
	import { browser } from '$app/environment';
	import { client } from '$lib/convex';
	import { api } from '../../../../convex/_generated/api';
	import type { Doc } from '../../../../convex/_generated/dataModel';
	import { auth } from '$lib/stores/auth';
	import space from '$lib/services/space';
	import AgentWidget from '$lib/components/student/AgentWidget.svelte';

	let { params }: { params: Record<string, string> } = $props();
	let courseId = $derived(params.id);

	let course = $state<any | null>(null);
	let enrollmentId = $state<string>('');
	let agentConfig = $state<Doc<'agent_configs'> | null>(null);
	let spaceManifest = $state<Doc<'space_manifests'> | null>(null);
	let agentInstanceId = $state<string>('');
	let authUser = $state<unknown>(null);
	let convexUser = $state<any | null>(null);
	let isEnrolling = $state(false);

	$effect(() => {
		const unsub = auth.subscribe(u => authUser = u);
		return unsub;
	});

	$effect(() => {
		const email = (authUser as any)?.email;
		if (!email) { convexUser = null; return; }
		const unsub = client.subscribe(api.queries.users.getByEmail, { email }).onUpdate((u: Doc<'users'> | null) => {
			convexUser = u;
		});
		return unsub;
	});

	async function ensureEnrollment() {
		if (!convexUser?._id || !courseId || enrollmentId) return;
		isEnrolling = true;
		try {
			const existing = await client.query(api.queries.enrollments.getByUserAndCourse, {
				user_id: convexUser._id,
				course_id: courseId as any,
			});
			if (existing) {
				enrollmentId = existing._id;
			} else {
				const id = await client.mutation(api.mutations.enrollments.create, {
					user_id: convexUser._id,
					course_id: courseId as any,
				});
				enrollmentId = id;
			}
		} finally {
			isEnrolling = false;
		}
	}

	$effect(() => {
		const unsub = client.subscribe(api.queries.courseFull.getWithModules, { course_id: courseId as any }).onUpdate((data: any) => {
			course = data as any;
			if (data?.modules) {
				modules = data.modules.map((m: any) => ({
					id: m._id,
					title: m.title,
					lessons: (m.lessons || []).map((l: any) => ({
						id: l._id, title: l.title, content_type: l.content_type,
						duration_minutes: l.duration_minutes, completed: false, content: l.content || '',
					})),
				}));
			}
		});
		return unsub;
	});

	$effect(() => {
		if (!course?._id) { agentConfig = null; return; }
		const unsub = client.subscribe(api.queries.agents.getCourseAgentConfig, { course_id: courseId as any }).onUpdate((data: Doc<'agent_configs'> | null) => {
			agentConfig = data;
		});
		return unsub;
	});

	$effect(() => {
		if (!courseId) return;
		const unsub = client.subscribe(api.queries.spaces.getByRoute, { route: '/learn/[id]' }).onUpdate((data: Doc<'space_manifests'> | null) => {
			spaceManifest = data;
		});
		const unsubSpace = space.subscribe((s) => {
			spaceSkills = s.skills;
		});
		return () => { unsub(); unsubSpace(); };
	});

	$effect(() => {
		if (!convexUser || !course || enrollmentId) return;
		ensureEnrollment();
	});

	$effect(() => {
		if (!enrollmentId || !course || !agentConfig) return;
		const initAgent = async () => {
			const existing = await client.query(api.queries.agents.getAgentInstance, { enrollment_id: enrollmentId as any });
			if (existing) {
				agentInstanceId = existing._id;
				return;
			}
			const id = await client.mutation(api.mutations.agents.createAgentInstance, {
				enrollment_id: enrollmentId as any,
				course_id: course._id,
				user_id: convexUser._id,
				config_snapshot: agentConfig || {},
			});
			agentInstanceId = id;
		};
		initAgent();
	});

	$effect(() => {
		if (!agentInstanceId || !enrollmentId || !browser) return;
		const importGlobalChat = async () => {
			const msgs = await client.query(api.queries.agents.getAgentMessages, {
				agent_instance_id: agentInstanceId as any,
			});
			if (msgs.length > 0) return;
			const pending = localStorage.getItem('atlas_global_chat');
			if (!pending) return;
			const globalMessages = JSON.parse(pending);
			for (const m of globalMessages) {
				await client.mutation(api.mutations.agents.saveAgentMessage, {
					agent_instance_id: agentInstanceId as any,
					enrollment_id: enrollmentId as any,
					role: (m.role === 'user' ? 'student' : m.role) as any,
					content: m.content,
				});
			}
			localStorage.removeItem('atlas_global_chat');
		};
		importGlobalChat();
	});

	let modules = $state<Array<{
		id: string; title: string; lessons: Array<{
			id: string; title: string; content_type: string; duration_minutes: number; completed: boolean; content: string
		}>
	}>>([]);

	let currentModuleIdx = $state(0);
	let currentLessonIdx = $state(0);
	let sidebarOpen = $state(true);
	let showAgent = $state(true);
	let spaceSkills = $state<any[]>([]);
	let platformConfig = $state<any>(null);

	$effect(() => {
		const unsub = client.subscribe(api.queries.platform_config.get, {}).onUpdate((data: any) => {
			platformConfig = data;
		});
		return unsub;
	});

	let currentLesson = $derived(modules[currentModuleIdx]?.lessons[currentLessonIdx]);
	let totalLessons = $derived(modules.reduce((acc, m) => acc + m.lessons.length, 0));
	let completedCount = $derived(modules.reduce((acc, m) => acc + m.lessons.filter(l => l.completed).length, 0));
	let progress = $derived(totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0);

	function goToLesson(modIdx: number, lesIdx: number) {
		currentModuleIdx = modIdx;
		currentLessonIdx = lesIdx;
	}

	function markComplete() {
		if (currentLesson) {
			currentLesson.completed = true;
		}
	}

	function goNext() {
		const mod = modules[currentModuleIdx];
		if (currentLessonIdx < mod.lessons.length - 1) {
			currentLessonIdx++;
		} else if (currentModuleIdx < modules.length - 1) {
			currentModuleIdx++;
			currentLessonIdx = 0;
		}
	}

	function goPrev() {
		if (currentLessonIdx > 0) {
			currentLessonIdx--;
		} else if (currentModuleIdx > 0) {
			currentModuleIdx--;
			currentLessonIdx = modules[currentModuleIdx].lessons.length - 1;
		}
	}
</script>

{#if !authUser}
	<div class="w-full text-center py-20">
		<p style="color: var(--color-ink-muted);">Sign in to access lessons.</p>
		<a href="/login?redirect={encodeURIComponent($page.url.pathname)}" class="text-sm font-medium mt-2 inline-block" style="color: var(--color-orange);">Sign In →</a>
	</div>
{:else}
<div class="flex h-[calc(100vh-4rem)]">
	{#if sidebarOpen}
		<aside class="w-72 card border-r overflow-auto flex-shrink-0" style="border-color: var(--color-border);">
			<div class="p-4 border-b" style="border-color: var(--color-border);">
				<div class="flex items-center justify-between mb-1">
					<h3 class="text-sm font-semibold">Course Progress</h3>
					<span class="text-xs" style="color: var(--color-orange);">{progress}%</span>
				</div>
				<div class="w-full h-1.5" style="background: var(--color-paper-warm);">
					<div class="h-1.5 transition-all" style="background: var(--color-orange); width: {progress}%"></div>
				</div>
			</div>
			<div class="p-2 space-y-1">
				{#each modules as mod, modIdx}
					<div class="mb-3">
						<p class="text-xs font-medium uppercase tracking-wider px-3 py-1" style="color: var(--color-ink-dim);">{mod.title}</p>
						{#each mod.lessons as lesson, lesIdx}
							{@const isActive = currentModuleIdx === modIdx && currentLessonIdx === lesIdx}
							<button
								onclick={() => goToLesson(modIdx, lesIdx)}
								class="w-full text-left px-3 py-2 text-sm transition-all flex items-center gap-2 lesson-btn"
								style={isActive ? 'background: rgba(255, 113, 32, 0.1); color: var(--color-orange);' : ''}
							>
								<span
									class="w-4 h-4 flex items-center justify-center flex-shrink-0"
									style={lesson.completed ? 'background: var(--color-orange);' : 'border: 1px solid rgba(255, 113, 32, 0.3);'}
								>
									{#if lesson.completed}
										<span class="text-white text-xs leading-none">✓</span>
									{/if}
								</span>
								<span class="truncate">{lesson.title}</span>
							</button>
						{/each}
					</div>
				{/each}
			</div>
		</aside>
	{/if}

	<div class="flex-1 flex flex-col min-w-0">
		<div class="flex items-center justify-between px-6 py-3 border-b" style="border-color: var(--color-border); background: #fff;">
			<div class="flex items-center gap-3">
				<button
					onclick={() => sidebarOpen = !sidebarOpen}
					class="text-sm" style="color: var(--color-ink-dim);"
				>
					{sidebarOpen ? '◄ Hide' : '► Show'} Sidebar
				</button>
				<span class="text-xs" style="color: var(--color-ink-faint);">|</span>
				{#if currentLesson}
					<span class="text-xs" style="color: var(--color-ink-dim);">{currentLesson.content_type} · {currentLesson.duration_minutes}min</span>
				{/if}
			</div>
			<div class="flex items-center gap-3">
				<button
					onclick={() => showAgent = !showAgent}
					class="px-3 py-1.5 text-xs transition-colors"
					style={showAgent ? 'background: rgba(255, 113, 32, 0.1); color: var(--color-orange); border: 1px solid rgba(255, 113, 32, 0.2);' : 'background: var(--color-paper-warm); color: var(--color-ink-dim);'}
				>
					{showAgent ? 'AI Tutor On' : 'AI Tutor Off'}
				</button>
			</div>
		</div>

		<div class="flex-1 overflow-auto p-8">
			{#if currentLesson}
				<div class="max-w-3xl">
					<h2 class="text-2xl font-bold mb-6" style="color: var(--color-ink);">{currentLesson.title}</h2>
					<div class="prose max-w-none leading-relaxed space-y-4" style="color: var(--color-ink-muted);">
						{#if currentLesson.content}
							{@html currentLesson.content}
						{:else}
							<p>Lesson content will be loaded here based on content type: <span style="color: var(--color-orange);">{currentLesson.content_type}</span>.</p>
							<div class="card p-6 text-center">
								<p class="text-sm" style="color: var(--color-ink-dim);">[{currentLesson.content_type.toUpperCase()} CONTENT PLACEHOLDER]</p>
							</div>
						{/if}
					</div>
				</div>
			{:else if isEnrolling}
				<div class="text-center py-20">
					<p style="color: var(--color-ink-muted);">Setting up your learning environment...</p>
				</div>
			{:else}
				<div class="text-center py-20">
					<p style="color: var(--color-ink-muted);">No lessons in this course yet.</p>
				</div>
			{/if}
		</div>

		<div class="flex items-center justify-between px-6 py-4 border-t" style="border-color: var(--color-border); background: #fff;">
			<button
				onclick={goPrev}
				disabled={currentModuleIdx === 0 && currentLessonIdx === 0}
				class="px-4 py-2 card text-sm disabled:opacity-30 transition-all"
			>
				← Previous
			</button>
			<button
				onclick={markComplete}
				disabled={currentLesson?.completed}
				class="px-4 py-2 text-sm font-medium disabled:opacity-30 transition-all"
				style={currentLesson?.completed ? 'background: rgba(255, 113, 32, 0.1); color: var(--color-orange);' : 'background: var(--color-orange); color: #fff;'}
			>
				{currentLesson?.completed ? 'Completed ✓' : 'Mark Complete'}
			</button>
			<button
				onclick={goNext}
				disabled={currentModuleIdx === modules.length - 1 && currentLessonIdx === (modules[currentModuleIdx]?.lessons.length ?? 1) - 1}
				class="px-4 py-2 text-sm font-medium disabled:opacity-30 transition-all" style="background: var(--color-orange); color: #fff;"
			>
				Next →
			</button>
		</div>
	</div>

	{#if showAgent && agentInstanceId}
		<AgentWidget
			enrollmentId={enrollmentId}
			agentInstanceId={agentInstanceId}
			courseTitle={course?.title || ''}
			lessonTitle={currentLesson?.title || ''}
			lessonContent={currentLesson?.content || ''}
			agentPersonality={agentConfig?.tone || 'friendly'}
			teachingStyle={agentConfig?.style || 'socratic'}
			knowledgeBoundaries={agentConfig?.knowledge_boundaries || []}
			systemPrompt={agentConfig?.system_prompt || ''}
			userName={convexUser?.name || 'Student'}
			spaceManifest={spaceManifest}
			spaceSkills={spaceSkills}
			progressPercent={progress}
			provider={platformConfig?.provider || 'openrouter'}
		/>
	{/if}
</div>
{/if}

<style>
	.lesson-btn:hover { background: rgba(255, 113, 32, 0.05); }
</style>
