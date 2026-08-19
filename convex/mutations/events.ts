import { mutation } from '../_generated/server';
import { v } from 'convex/values';
import { requireUser } from '../authGuard';

export const create = mutation({
	args: {
		title: v.string(),
		description: v.string(),
		type: v.union(v.literal('live_session'), v.literal('workshop'), v.literal('webinar'), v.literal('social')),
		start_time: v.number(),
		end_time: v.number(),
		meeting_url: v.optional(v.string()),
		max_attendees: v.optional(v.number()),
		whatsapp_enabled: v.optional(v.boolean()),
		qr_enabled: v.optional(v.boolean()),
		price_cents: v.optional(v.number()),
		max_subscriptions: v.optional(v.number()),
		recording_url: v.optional(v.string()),
		cover_image: v.optional(v.string()),
		created_by: v.id('users'),
	},
	handler: async (ctx, args) => {
		const { created_by, ...fields } = args;
		const now = Date.now();
		return await ctx.db.insert('events', {
			...fields,
			created_by,
			created_at: now,
		});
	},
});

export const update = mutation({
	args: {
		id: v.id('events'),
		userId: v.id('users'),
		title: v.optional(v.string()),
		description: v.optional(v.string()),
		type: v.optional(v.union(v.literal('live_session'), v.literal('workshop'), v.literal('webinar'), v.literal('social'))),
		start_time: v.optional(v.number()),
		end_time: v.optional(v.number()),
		meeting_url: v.optional(v.string()),
		max_attendees: v.optional(v.number()),
		whatsapp_enabled: v.optional(v.boolean()),
		qr_enabled: v.optional(v.boolean()),
		price_cents: v.optional(v.number()),
		max_subscriptions: v.optional(v.number()),
		recording_url: v.optional(v.string()),
		cover_image: v.optional(v.string()),
	},
	handler: async (ctx, args) => {
		const { id, userId, ...fields } = args;
		await requireUser(ctx, userId);
		await ctx.db.patch(id, { ...fields });
	},
});

export const remove = mutation({
	args: { id: v.id('events'), userId: v.id('users') },
	handler: async (ctx, args) => {
		const { id, userId } = args;
		await requireUser(ctx, userId);
		await ctx.db.delete(args.id);
	},
});
