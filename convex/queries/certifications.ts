import { query } from '../_generated/server';
import { v } from 'convex/values';

export const listTracks = query({
	handler: async (ctx) => {
		return await ctx.db.query('certification_tracks').collect();
	},
});

export const listBadges = query({
	handler: async (ctx) => {
		return await ctx.db.query('badges').collect();
	},
});

export const getUserBadges = query({
	args: { user_id: v.id('users') },
	handler: async (ctx, args) => {
		return await ctx.db.query('user_badges').withIndex('by_user', q => q.eq('user_id', args.user_id)).collect();
	},
});

export const getUserMilestones = query({
	args: { user_id: v.id('users') },
	handler: async (ctx, args) => {
		return await ctx.db.query('user_milestones').withIndex('by_user', q => q.eq('user_id', args.user_id)).collect();
	},
});

export const getUserTracks = query({
	args: { user_id: v.id('users') },
	handler: async (ctx, args) => {
		return await ctx.db.query('user_certification_tracks').withIndex('by_user', q => q.eq('user_id', args.user_id)).collect();
	},
});
