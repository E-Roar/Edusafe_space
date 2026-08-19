import { mutation } from '../_generated/server';
import { v } from 'convex/values';

export const create = mutation({
	args: {
		email: v.string(),
		name: v.string(),
		role: v.union(v.literal('student'), v.literal('instructor'), v.literal('admin')),
		locale: v.union(v.literal('en'), v.literal('ar')),
		profession: v.optional(v.string()),
		job_title: v.optional(v.string()),
		organization_id: v.optional(v.id('organizations')),
		industry: v.optional(v.string()),
		phone: v.optional(v.string()),
	},
	handler: async (ctx, args) => {
		const now = Date.now();
		return await ctx.db.insert('users', {
			...args,
			email_verified: false,
			created_at: now,
			updated_at: now,
		});
	},
});

export const update = mutation({
	args: {
		id: v.id('users'),
		name: v.optional(v.string()),
		role: v.optional(v.union(v.literal('student'), v.literal('instructor'), v.literal('admin'))),
		locale: v.optional(v.union(v.literal('en'), v.literal('ar'))),
		profession: v.optional(v.string()),
		job_title: v.optional(v.string()),
		organization_id: v.optional(v.id('organizations')),
		industry: v.optional(v.string()),
		phone: v.optional(v.string()),
		email_verified: v.optional(v.boolean()),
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
	args: { id: v.id('users') },
	handler: async (ctx, args) => {
		await ctx.db.delete(args.id);
	},
});
