import { mutation } from '../_generated/server';
import { v } from 'convex/values';
import { requireAdmin } from '../authGuard';

export const create = mutation({
	args: {
		name: v.string(),
		email: v.string(),
		phone: v.optional(v.string()),
		company: v.optional(v.string()),
		services: v.array(v.string()),
		message: v.optional(v.string()),
	},
	handler: async (ctx, args) => {
		const now = Date.now();
		return await ctx.db.insert('consultations', {
			...args,
			status: 'new',
			created_at: now,
			updated_at: now,
		});
	},
});

export const updateStatus = mutation({
	args: {
		id: v.id('consultations'),
		status: v.union(v.literal('new'), v.literal('contacted'), v.literal('closed')),
		userId: v.string(),
	},
	handler: async (ctx, args) => {
		await requireAdmin(ctx, args.userId);
		const { id, status, userId: _u, ..._rest } = args;
		await ctx.db.patch(id, { status, updated_at: Date.now() });
	},
});

export const remove = mutation({
	args: { id: v.id('consultations'), userId: v.string() },
	handler: async (ctx, args) => {
		await requireAdmin(ctx, args.userId);
		await ctx.db.delete(args.id);
	},
});

export const update = mutation({
	args: {
		id: v.id('consultations'),
		userId: v.string(),
		name: v.optional(v.string()),
		email: v.optional(v.string()),
		phone: v.optional(v.string()),
		company: v.optional(v.string()),
		services: v.optional(v.array(v.string())),
		message: v.optional(v.string()),
		notes: v.optional(v.string()),
		status: v.optional(v.union(v.literal('new'), v.literal('contacted'), v.literal('closed'))),
	},
	handler: async (ctx, args) => {
		await requireAdmin(ctx, args.userId);
		const { id, userId: _u, ...fields } = args;
		const patch: any = { updated_at: Date.now() };
		for (const [k, v] of Object.entries(fields)) {
			if (v !== undefined) patch[k] = v;
		}
		await ctx.db.patch(id, patch);
	},
});
