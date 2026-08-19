import { mutation } from '../_generated/server';
import { v } from 'convex/values';

export const create = mutation({
	args: {
		title: v.string(),
		description: v.optional(v.string()),
		type: v.union(v.literal('article'), v.literal('pdf'), v.literal('video'), v.literal('link'), v.literal('file')),
		url: v.optional(v.string()),
		file_storage_id: v.optional(v.string()),
		tags: v.optional(v.array(v.string())),
		course_id: v.optional(v.id('courses')),
		created_by: v.id('users'),
		published: v.boolean(),
	},
	handler: async (ctx, args) => {
		const now = Date.now();
		return await ctx.db.insert('resources', {
			...args,
			created_at: now,
			updated_at: now,
		});
	},
});

export const update = mutation({
	args: {
		id: v.id('resources'),
		title: v.optional(v.string()),
		description: v.optional(v.string()),
		type: v.optional(v.union(v.literal('article'), v.literal('pdf'), v.literal('video'), v.literal('link'), v.literal('file'))),
		url: v.optional(v.string()),
		file_storage_id: v.optional(v.string()),
		tags: v.optional(v.array(v.string())),
		course_id: v.optional(v.id('courses')),
		published: v.optional(v.boolean()),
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
	args: { id: v.id('resources') },
	handler: async (ctx, args) => {
		await ctx.db.delete(args.id);
	},
});
