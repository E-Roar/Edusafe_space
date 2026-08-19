import { mutation } from '../_generated/server';
import { v } from 'convex/values';

export const runSimulationStep = mutation({
	args: {
		run_id: v.id('simulation_runs'),
		decision: v.string(),
	},
	handler: async (ctx, args) => {
		const run = await ctx.db.get(args.run_id);
		if (!run) throw new Error('Simulation run not found');
		if (run.status === 'completed' || run.status === 'abandoned') {
			throw new Error('Simulation is already complete');
		}

		const scenario = await ctx.db.get(run.simulation_scenario_id);
		if (!scenario) throw new Error('Scenario not found');

		const currentStep = (run.step_count || 0) + 1;
		const stepKey = `step_${currentStep}`;
		const maxPasses = 20;
		let stepDef = scenario.decision_tree?.steps?.[stepKey];
		let fallbackIdx = 1;
		while (!stepDef && fallbackIdx <= maxPasses) {
			stepDef = scenario.decision_tree?.steps?.[`step_${fallbackIdx}`];
			fallbackIdx++;
		}
		if (!stepDef) {
			throw new Error(`Step ${currentStep} not found in scenario decision tree`);
		}

		const chosenOption = stepDef.options?.find(
			(o: any) =>
				(o.value?.toLowerCase() || '') === args.decision.toLowerCase() ||
				(o.label?.toLowerCase() || '') === args.decision.toLowerCase()
		);

		const maxPoints = stepDef.points || 10;
		const correct = chosenOption?.correct === true;
		const pointsEarned = correct ? maxPoints : (chosenOption?.points || 0);

		const decisionRecord = {
			step: currentStep,
			option: args.decision,
			points_earned: pointsEarned,
			max_points: maxPoints,
			correct,
			feedback: correct ? stepDef.feedback_correct : stepDef.feedback_incorrect,
			timestamp: Date.now(),
		};

		const existingDecisions: any[] = Array.isArray(run.decisions) ? run.decisions : [];
		const newScore = (run.score || 0) + pointsEarned;
		const newStepCount = (run.step_count || 0) + 1;
		const newMax = (run.max_score || 0) + maxPoints;
		const isComplete = newStepCount >= (scenario.max_steps || 10);

		await ctx.db.patch(run._id, {
			decisions: [...existingDecisions, decisionRecord],
			score: newScore,
			max_score: newMax,
			step_count: newStepCount,
			status: isComplete ? 'completed' : 'in_progress',
			completed_at: isComplete ? Date.now() : undefined,
		});

		return {
			step: currentStep,
			correct,
			points_earned: pointsEarned,
			max_points: maxPoints,
			total_score: newScore,
			total_max: newMax,
			step_count: newStepCount,
			is_complete: isComplete,
			feedback: decisionRecord.feedback,
			option_label: chosenOption?.label || chosenOption?.value || args.decision,
		};
	},
});
