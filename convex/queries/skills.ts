import { query } from '../_generated/server';
import { v } from 'convex/values';

export const listForRole = query({
	args: { role: v.string(), route: v.string() },
	handler: async (ctx, args) => {
		return await ctx.db
			.query('agent_skills')
			.filter((q) =>
				q.and(
					q.or(q.eq(q.field('role'), args.role), q.eq(q.field('role'), 'both')),
					q.eq(q.field('when_condition'), args.route)
				)
			)
			.collect();
	},
});

export const getSkill = query({
	args: { skill_id: v.string() },
	handler: async (ctx, args) => {
		return await ctx.db
			.query('agent_skills')
			.filter((q) => q.eq(q.field('skill_id'), args.skill_id))
			.first();
	},
});

export const listAll = query({
	handler: async (ctx) => {
		return await ctx.db.query('agent_skills').collect();
	},
});
