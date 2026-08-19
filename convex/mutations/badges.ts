import { mutation } from '../_generated/server';
import { v } from 'convex/values';

export const create = mutation({
	args: {
		name: v.string(),
		slug: v.string(),
		description: v.string(),
		icon_url: v.optional(v.string()),
		type: v.union(v.literal('course'), v.literal('module'), v.literal('assessment'), v.literal('streak'), v.literal('community'), v.literal('certification')),
		criteria: v.any(),
		course_id: v.optional(v.id('courses')),
		certification_track_id: v.optional(v.id('certification_tracks')),
		is_published: v.boolean(),
	},
	handler: async (ctx, args) => {
		return await ctx.db.insert('badges', { ...args, created_at: Date.now() });
	},
});

export const update = mutation({
	args: {
		id: v.id('badges'),
		name: v.optional(v.string()),
		slug: v.optional(v.string()),
		description: v.optional(v.string()),
		icon_url: v.optional(v.string()),
		type: v.optional(v.union(v.literal('course'), v.literal('module'), v.literal('assessment'), v.literal('streak'), v.literal('community'), v.literal('certification'))),
		criteria: v.optional(v.any()),
		course_id: v.optional(v.id('courses')),
		certification_track_id: v.optional(v.id('certification_tracks')),
		is_published: v.optional(v.boolean()),
	},
	handler: async (ctx, args) => {
		const { id, ...fields } = args;
		const cleaned = Object.fromEntries(
			Object.entries(fields).filter(([_, v]) => v !== undefined)
		);
		await ctx.db.patch(id, cleaned);
	},
});

export const remove = mutation({
	args: { id: v.id('badges') },
	handler: async (ctx, args) => {
		await ctx.db.delete(args.id);
	},
});
