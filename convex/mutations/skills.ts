import { mutation } from '../_generated/server';
import { v } from 'convex/values';

export const upsert = mutation({
	args: {
		skill_id: v.string(),
		course_id: v.optional(v.id('courses')),
		role: v.union(v.literal('student'), v.literal('admin'), v.literal('both')),
		when_condition: v.string(),
		content: v.string(),
	},
	handler: async (ctx, args) => {
		const existing = await ctx.db
			.query('agent_skills')
			.filter((q) => q.eq(q.field('skill_id'), args.skill_id))
			.filter((q) => q.eq(q.field('when_condition'), args.when_condition))
			.first();

		const now = Date.now();
		if (existing) {
			await ctx.db.patch(existing._id, {
				content: args.content,
				role: args.role,
				version: existing.version + 1,
				updated_at: now,
			});
			return existing._id;
		}

		return await ctx.db.insert('agent_skills', {
			skill_id: args.skill_id,
			course_id: args.course_id,
			role: args.role,
			when_condition: args.when_condition,
			content: args.content,
			version: 1,
			created_at: now,
			updated_at: now,
		});
	},
});

export const remove = mutation({
	args: { skill_id: v.string() },
	handler: async (ctx, args) => {
		const existing = await ctx.db
			.query('agent_skills')
			.filter((q) => q.eq(q.field('skill_id'), args.skill_id))
			.first();
		if (existing) {
			await ctx.db.delete(existing._id);
		}
	},
});
