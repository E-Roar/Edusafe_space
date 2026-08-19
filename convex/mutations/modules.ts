import { mutation } from '../_generated/server';
import { v } from 'convex/values';

export const create = mutation({
	args: {
		course_id: v.id('courses'),
		title: v.string(),
		description: v.string(),
		estimated_hours: v.optional(v.number()),
	},
	handler: async (ctx, args) => {
		const { course_id, ...fields } = args;
		const existing = await ctx.db
			.query('modules')
			.withIndex('by_course', (q) => q.eq('course_id', course_id))
			.collect();
		const now = Date.now();
		return await ctx.db.insert('modules', {
			course_id,
			...fields,
			order: existing.length,
			created_at: now,
			updated_at: now,
		});
	},
});

export const update = mutation({
	args: {
		id: v.id('modules'),
		title: v.optional(v.string()),
		description: v.optional(v.string()),
		estimated_hours: v.optional(v.number()),
	},
	handler: async (ctx, args) => {
		const { id, ...fields } = args;
		await ctx.db.patch(id, { ...fields, updated_at: Date.now() });
	},
});

export const remove = mutation({
	args: { id: v.id('modules') },
	handler: async (ctx, args) => {
		await ctx.db.delete(args.id);
	},
});


