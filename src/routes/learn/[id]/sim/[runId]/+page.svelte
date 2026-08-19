<script lang="ts">
	import { client } from '$lib/convex';
	import { api } from '../../../../../../convex/_generated/api';
	import { page } from '$app/stores';
	import { auth } from '$lib/stores/auth';

	let { params }: { params: Record<string, string> } = $props();
	let enrollmentId = $derived(params.id);
	let runId = $derived(params.runId);

	let run = $state<any | null>(null);
	let scenario = $state<any | null>(null);
	let decisions = $state<any[]>([]);
	let submitting = $state(false);
	let completed = $state(false);
	let authUser = $state<unknown>(null);
	let convexUser = $state<any | null>(null);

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
		if (!runId) return;
		const unsub = client.subscribe(api.queries.simulations.getRun, { run_id: runId as any }).onUpdate((data: any) => {
			run = data;
			decisions = Array.isArray(data?.decisions) ? data.decisions : [];
			completed = data?.status === 'completed' || data?.status === 'abandoned';
		});
		return unsub;
	});

	$effect(() => {
		if (!run?.simulation_scenario_id) return;
		const unsub = client.subscribe(api.queries.simulations.getScenario, { scenario_id: run.simulation_scenario_id as any }).onUpdate((data: any) => {
			scenario = data;
		});
		return unsub;
	});

	let currentStepIndex = $derived(
		scenario?.decision_tree?.steps
			? Math.min(run?.step_count || 0, Object.keys(scenario.decision_tree.steps).length - 1)
			: 0
	);

	let stepKeys = $derived(
		scenario?.decision_tree?.steps
			? Object.keys(scenario.decision_tree.steps).sort()
			: []
	);

	let currentStepKey = $derived(stepKeys[currentStepIndex] || '');

	let currentStep = $derived(
		currentStepKey && scenario?.decision_tree?.steps?.[currentStepKey]
			? scenario.decision_tree.steps[currentStepKey]
			: null
	);

	let selectedOption = $state('');

	async function submitDecision() {
		if (!selectedOption || !scenario || !run) return;
		submitting = true;
		try {
			const result = await client.mutation(api.mutations.simulations.runSimulationStep, {
				run_id: run._id,
				decision: selectedOption,
			});
			decisions = [...decisions, {
				step: result.step,
				option: selectedOption,
				points_earned: result.points_earned,
				max_points: result.max_points,
				correct: result.correct,
				feedback: result.feedback,
				timestamp: Date.now(),
			}];
			completed = result.is_complete;
			selectedOption = '';
		} finally {
			submitting = false;
		}
	}

	function stepFeedback(stepIdx: number): string {
		const d = decisions.find(dd => dd.step === stepIdx + 1);
		return d?.feedback || '';
	}

	function isStepCorrect(stepIdx: number): boolean | null {
		const d = decisions.find(dd => dd.step === stepIdx + 1);
		return d ? d.correct : null;
	}
</script>

{#if !authUser}
	<div class="w-full text-center py-20">
		<p style="color: var(--color-ink-muted);">Sign in to access simulations.</p>
		<a href="/login?redirect={encodeURIComponent($page.url.pathname)}" class="text-sm font-medium mt-2 inline-block" style="color: var(--color-orange);">Sign In →</a>
	</div>
{:else}
<div class="max-w-4xl mx-auto py-8 px-4">
	<div class="flex items-center justify-between mb-6">
		<h2 class="text-2xl font-bold" style="color: var(--color-ink);">
			{scenario?.title || 'Simulation'}
		</h2>
		<a href="/learn/{enrollmentId}" class="text-sm" style="color: var(--color-orange);">
			← Back to Course
		</a>
	</div>

	{#if scenario}
		<div class="grid grid-cols-3 gap-6">
			<div class="col-span-2 space-y-6">
				<div class="card p-6">
					<p class="text-sm mb-4" style="color: var(--color-ink-muted);">{scenario.description}</p>
					<div class="text-sm p-4" style="background: var(--color-paper); color: #4a4a4a; border-left: 3px solid rgba(255, 113, 32, 0.4);">
						{scenario.context}
					</div>
				</div>

				{#if !completed && currentStep}
					<div class="card p-6">
						<div class="flex items-center gap-2 mb-4">
							<span class="text-xs font-medium px-2 py-0.5" style="background: rgba(255, 113, 32, 0.1); color: var(--color-orange);">
								Step {currentStepIndex + 1} of {stepKeys.length}
							</span>
						</div>

						<p class="text-sm font-medium mb-4" style="color: var(--color-ink);">
							{currentStep.description || `Make a decision for step ${currentStepIndex + 1}`}
						</p>

						<div class="space-y-2">
							{#each currentStep.options || [] as opt}
								<button
									onclick={() => selectedOption = opt.value || opt.label}
									class="w-full text-left px-4 py-3 text-sm border transition-all"
									style={selectedOption === (opt.value || opt.label)
										? 'border-color: var(--color-orange); background: rgba(255, 113, 32, 0.08); color: var(--color-orange);'
										: 'border-color: var(--color-border); background: #fff; color: var(--color-ink);'}
								>
									{opt.label || opt.value}
									{#if opt.points !== undefined}
										<span class="text-xs ml-2" style="color: var(--color-ink-dim);">({opt.points} pts)</span>
									{/if}
								</button>
							{/each}
						</div>

						<div class="flex justify-end mt-4">
							<button
								onclick={submitDecision}
								disabled={!selectedOption || submitting}
								class="px-6 py-2 text-sm font-medium disabled:opacity-40 transition-all"
								style="background: var(--color-orange); color: #fff;"
							>
								{submitting ? 'Submitting...' : 'Confirm Decision'}
							</button>
						</div>
					</div>
				{/if}

				{#if completed}
					<div class="card p-6 text-center">
						<h3 class="text-xl font-bold mb-2" style="color: var(--color-orange);">Simulation Complete</h3>
						<p class="text-sm mb-2" style="color: var(--color-ink-muted);">
							Final Score: {decisions.reduce((s, d) => s + (d.points_earned || 0), 0)} / {decisions.reduce((s, d) => s + (d.max_points || 0), 0)}
						</p>
						{#if scenario.debrief_template}
							<div class="mt-4 p-4 text-sm text-left" style="background: var(--color-paper);">
								{scenario.debrief_template}
							</div>
						{/if}
						<a href="/learn/{enrollmentId}" class="inline-block mt-4 px-6 py-2 text-sm font-medium" style="background: var(--color-orange); color: #fff;">
							Return to Course
						</a>
					</div>
				{/if}

				{#if decisions.length > 0}
					<div class="card p-6">
						<h4 class="text-sm font-semibold mb-3" style="color: var(--color-ink);">Decision History</h4>
						<div class="space-y-2">
							{#each decisions as dec, i}
								<div class="flex items-start gap-3 p-2 text-sm" style="border-left: 3px solid {dec.correct ? 'rgba(255, 113, 32, 0.6)' : 'rgba(255, 113, 32, 0.6)'};">
									<span class="flex-shrink-0 w-6 h-6 flex items-center justify-center text-xs font-bold"
										style="background: {dec.correct ? 'rgba(255, 113, 32, 0.1)' : 'rgba(255, 113, 32, 0.1)'}; color: {dec.correct ? 'var(--color-orange)' : 'var(--color-orange)'};">
										{dec.correct ? '✓' : '✗'}
									</span>
									<div>
										<p class="font-medium">
											Step {dec.step}: {dec.option}
											<span class="font-normal ml-1" style="color: var(--color-ink-dim);">
												({dec.points_earned || 0}/{dec.max_points || 10} pts)
											</span>
										</p>
										{#if dec.feedback}
											<p class="text-xs mt-0.5" style="color: var(--color-ink-muted);">{dec.feedback}</p>
										{/if}
									</div>
								</div>
							{/each}
						</div>
					</div>
				{/if}
			</div>

			<div class="space-y-4">
				<div class="card p-4 text-sm">
					<h4 class="font-semibold mb-2" style="color: var(--color-ink);">Progress</h4>
					<p style="color: var(--color-ink-muted);">
						Steps: {run?.step_count || 0}/{scenario.max_steps || stepKeys.length}
					</p>
					<p style="color: var(--color-ink-muted);">
						Score: {decisions.reduce((s, d) => s + (d.points_earned || 0), 0)}/{decisions.reduce((s, d) => s + (d.max_points || 0), 0)}
					</p>
					<p style="color: var(--color-ink-muted);">
						Status: <span style="color: {completed ? 'var(--color-orange)' : 'var(--color-orange)'};">{completed ? 'Complete' : (run?.status || 'In Progress')}</span>
					</p>
				</div>

				<div class="card p-4 text-sm">
					<h4 class="font-semibold mb-2" style="color: var(--color-ink);">Steps</h4>
					<div class="space-y-1">
						{#each stepKeys as key, i}
							{@const done = decisions.find(d => d.step === i + 1)}
							{@const correct = done ? done.correct : null}
							<div class="flex items-center gap-2 px-2 py-1" style="background: {i === currentStepIndex && !done ? 'rgba(255, 113, 32, 0.06)' : ''};">
								<span class="w-4 h-4 flex items-center justify-center text-xs"
									style="background: {correct === true ? 'var(--color-orange)' : correct === false ? 'var(--color-orange)' : 'rgba(255, 113, 32, 0.15)'}; color: #fff;">
									{#if correct === true}✓
									{:else if correct === false}✗
									{:else}{i + 1}
									{/if}
								</span>
								<span class="text-xs truncate" style="color: {i === currentStepIndex ? 'var(--color-orange)' : '#6a6a6a'};">
									{scenario?.decision_tree?.steps?.[key]?.description?.slice(0, 30) || `Step ${i + 1}`}
								</span>
							</div>
						{/each}
					</div>
				</div>
			</div>
		</div>
	{:else if runId}
		<div class="text-center py-12">
			<p style="color: var(--color-ink-dim);">Loading simulation...</p>
		</div>
	{:else}
		<div class="text-center py-12">
			<p style="color: var(--color-ink-muted);">Simulation not found.</p>
		</div>
	{/if}
</div>
{/if}
