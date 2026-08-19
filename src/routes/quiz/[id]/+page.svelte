<script lang="ts">
	import { page } from '$app/stores';

	const quizId = $page.params.id;

	let questions = $state<Array<{
		id: string; question: string; options: string[]; correct: number
	}>>([
		{
			id: '1',
			question: 'Sample question for this quiz?',
			options: ['Option A', 'Option B', 'Option C', 'Option D'],
			correct: 0,
		},
	]);

	let current = $state(0);
	let score = $state(0);
	let selected = $state<number | null>(null);
	let submitted = $state(false);
	let done = $state(false);

	function handleSelect(idx: number) {
		if (submitted) return;
		selected = idx;
	}

	function handleSubmit() {
		if (selected === null) return;
		submitted = true;
		if (selected === questions[current].correct) {
			score++;
		}
	}

	function handleNext() {
		if (current < questions.length - 1) {
			current++;
			selected = null;
			submitted = false;
		} else {
			done = true;
		}
	}
</script>

<div class="max-w-2xl mx-auto px-6 py-12">
	{#if done}
		<div class="card p-8 text-center">
			<div class="w-16 h-16 flex items-center justify-center mx-auto mb-4" style="background: rgba(255, 113, 32, 0.1);">
				<span class="text-2xl" style="color: var(--color-orange);">✓</span>
			</div>
			<h2 class="text-2xl font-bold mb-2">Quiz Complete</h2>
			<p class="text-lg mb-2" style="color: var(--color-ink-muted);">
				Score: <span class="font-bold" style="color: var(--color-orange);">{score}/{questions.length}</span>
			</p>
			<p class="text-sm mb-6" style="color: var(--color-ink-dim);">
				{score === questions.length ? 'Perfect score!' : score >= questions.length / 2 ? 'Good job!' : 'Keep practicing.'}
			</p>
			<a href="/courses" class="inline-block px-6 py-2 text-sm font-medium transition-colors" style="background: var(--color-orange); color: #fff;">
				Back to Courses
			</a>
		</div>
	{:else if questions.length === 0}
		<div class="card p-8 text-center">
			<p style="color: var(--color-ink-muted);">No questions in this quiz.</p>
		</div>
	{:else}
		<div class="flex items-center justify-between mb-6">
			<h1 class="text-2xl font-bold" style="color: var(--color-ink);">Quiz</h1>
			<span class="text-sm" style="color: var(--color-ink-dim);">Question {current + 1} of {questions.length}</span>
		</div>

		<div class="w-full h-1.5 mb-8" style="background: var(--color-paper-warm);">
			<div class="h-1.5 transition-all" style="background: var(--color-orange); width: {((current + 1) / questions.length) * 100}%"></div>
		</div>

		<div class="card p-6 mb-6">
			<h2 class="text-lg font-semibold mb-6">{questions[current].question}</h2>
			<div class="space-y-3">
				{#each questions[current].options as option, idx}
					<button
						onclick={() => handleSelect(idx)}
						disabled={submitted}
						class="w-full text-left px-4 py-3 text-sm border transition-all"
						style={(() => {
							if (submitted && idx === questions[current].correct) return 'border-color: var(--color-orange); background: rgba(255, 113, 32, 0.1);';
							if (submitted && idx === selected && idx !== questions[current].correct) return 'border-color: var(--color-orange); background: rgba(255, 113, 32, 0.1);';
							if (selected === idx) return 'border-color: var(--color-orange); background: rgba(255, 113, 32, 0.05);';
							return 'border-color: rgba(255, 113, 32, 0.15); background: rgba(244,239,230,0.5);';
						})()}
					>
						<div class="flex items-center gap-3">
							<span class="w-6 h-6 flex items-center justify-center text-xs border"
								style={selected === idx ? 'border-color: var(--color-orange); background: rgba(255, 113, 32, 0.1);' : 'border-color: var(--color-border-mid);'}
							>
								{String.fromCharCode(65 + idx)}
							</span>
							<span style="color: var(--color-ink);">{option}</span>
						</div>
					</button>
				{/each}
			</div>
		</div>

		<div class="flex justify-between">
			<button
				onclick={handleSubmit}
				disabled={selected === null || submitted}
				class="px-6 py-2 text-sm font-medium disabled:opacity-30 transition-colors" style="background: var(--color-orange); color: #fff;"
			>
				{!submitted ? 'Submit Answer' : 'Answer Submitted'}
			</button>
			<button
				onclick={handleNext}
				disabled={!submitted}
				class="px-6 py-2 text-sm font-medium disabled:opacity-30 transition-colors" style="background: var(--color-orange); color: #fff;"
			>
				{current < questions.length - 1 ? 'Next Question' : 'See Results'}
			</button>
		</div>
	{/if}
</div>
