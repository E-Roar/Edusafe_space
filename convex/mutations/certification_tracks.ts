import { mutation } from '../_generated/server';
import { v } from 'convex/values';

export const create = mutation({
	args: {
		title: v.string(),
		slug: v.string(),
		description: v.string(),
		icon_url: v.optional(v.string()),
		required_courses: v.array(v.id('courses')),
		elective_courses: v.optional(v.array(v.id('courses'))),
		min_score_percentage: v.number(),
		requires_capstone: v.boolean(),
		capstone_lesson_id: v.optional(v.id('lessons')),
		cpe_credits: v.optional(v.number()),
		is_published: v.boolean(),
	},
	handler: async (ctx, args) => {
		const now = Date.now();
		return await ctx.db.insert('certification_tracks', {
			...args,
			created_at: now,
			updated_at: now,
		});
	},
});

export const update = mutation({
	args: {
		id: v.id('certification_tracks'),
		title: v.optional(v.string()),
		slug: v.optional(v.string()),
		description: v.optional(v.string()),
		icon_url: v.optional(v.string()),
		required_courses: v.optional(v.array(v.id('courses'))),
		elective_courses: v.optional(v.array(v.id('courses'))),
		min_score_percentage: v.optional(v.number()),
		requires_capstone: v.optional(v.boolean()),
		capstone_lesson_id: v.optional(v.id('lessons')),
		cpe_credits: v.optional(v.number()),
		is_published: v.optional(v.boolean()),
	},
	handler: async (ctx, args) => {
		const { id, ...fields } = args;
		const cleaned = Object.fromEntries(
			Object.entries(fields).filter(([_, v]) => v !== undefined)
		);
		await ctx.db.patch(id, { ...cleaned, updated_at: Date.now() });
	},
});

export const remove = mutation({
	args: { id: v.id('certification_tracks') },
	handler: async (ctx, args) => {
		await ctx.db.delete(args.id);
	},
});
