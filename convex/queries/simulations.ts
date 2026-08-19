import { query } from '../_generated/server';
import { v } from 'convex/values';

export const getRun = query({
	args: { run_id: v.id('simulation_runs') },
	handler: async (ctx, args) => {
		return await ctx.db.get(args.run_id);
	},
});

export const getScenario = query({
	args: { scenario_id: v.id('simulation_scenarios') },
	handler: async (ctx, args) => {
		return await ctx.db.get(args.scenario_id);
	},
});

export const listByEnrollment = query({
	args: { enrollment_id: v.id('enrollments') },
	handler: async (ctx, args) => {
		return await ctx.db
			.query('simulation_runs')
			.withIndex('by_enrollment', (q) => q.eq('enrollment_id', args.enrollment_id))
			.collect();
	},
});
