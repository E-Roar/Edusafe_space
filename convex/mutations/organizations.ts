import { mutation } from '../_generated/server';
import { v } from 'convex/values';

export const create = mutation({
	args: {
		name: v.string(),
		slug: v.string(),
		type: v.union(v.literal('school'), v.literal('business'), v.literal('institute'), v.literal('other')),
		domain: v.optional(v.string()),
		logo_url: v.optional(v.string()),
		website: v.optional(v.string()),
		description: v.optional(v.string()),
		status: v.union(v.literal('active'), v.literal('inactive')),
	},
	handler: async (ctx, args) => {
		const now = Date.now();
		return await ctx.db.insert('organizations', {
			...args,
			created_at: now,
			updated_at: now,
		});
	},
});

export const update = mutation({
	args: {
		id: v.id('organizations'),
		name: v.optional(v.string()),
		slug: v.optional(v.string()),
		type: v.optional(v.union(v.literal('school'), v.literal('business'), v.literal('institute'), v.literal('other'))),
		domain: v.optional(v.string()),
		logo_url: v.optional(v.string()),
		website: v.optional(v.string()),
		description: v.optional(v.string()),
		status: v.optional(v.union(v.literal('active'), v.literal('inactive'))),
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
	args: { id: v.id('organizations') },
	handler: async (ctx, args) => {
		await ctx.db.delete(args.id);
	},
});
