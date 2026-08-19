import { mutation } from '../_generated/server';
import { v } from 'convex/values';
import { requireUser } from '../authGuard';

export const create = mutation({
	args: {
		title: v.string(),
		slug: v.string(),
		description: v.string(),
		track: v.union(v.literal('engineering'), v.literal('pedagogy'), v.literal('document')),
		format: v.union(v.literal('b2c'), v.literal('b2b')),
		price_mad: v.optional(v.number()),
		price_eur: v.optional(v.number()),
		max_students: v.optional(v.number()),
		language: v.union(v.literal('en'), v.literal('ar')),
		created_by: v.id('users'),
	},
	handler: async (ctx, args) => {
		const { created_by, ...fields } = args;
		const now = Date.now();
		return await ctx.db.insert('courses', {
			...fields,
			status: 'draft',
			created_by,
			created_at: now,
			updated_at: now,
		});
	},
});

export const update = mutation({
	args: {
		id: v.id('courses'),
		userId: v.id('users'),
		title: v.optional(v.string()),
		slug: v.optional(v.string()),
		description: v.optional(v.string()),
		track: v.optional(v.union(v.literal('engineering'), v.literal('pedagogy'), v.literal('document'))),
		format: v.optional(v.union(v.literal('b2c'), v.literal('b2b'))),
		price_mad: v.optional(v.number()),
		price_eur: v.optional(v.number()),
		max_students: v.optional(v.number()),
		language: v.optional(v.union(v.literal('en'), v.literal('ar'))),
		status: v.optional(v.union(v.literal('draft'), v.literal('published'), v.literal('archived'))),
	},
	handler: async (ctx, args) => {
		const { id, userId, ...fields } = args;
		await requireUser(ctx, userId);
		await ctx.db.patch(id, { ...fields, updated_at: Date.now() });
	},
});

export const publish = mutation({
	args: { id: v.id('courses'), userId: v.id('users') },
	handler: async (ctx, args) => {
		const { id, userId } = args;
		await requireUser(ctx, userId);
		await ctx.db.patch(args.id, { status: 'published', updated_at: Date.now() });
	},
});
