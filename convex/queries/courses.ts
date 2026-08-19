import { query } from '../_generated/server';
import { v } from 'convex/values';

export const list = query({
	handler: async (ctx) => {
		return await ctx.db.query('courses').order('desc').collect();
	},
});

export const get = query({
	args: { id: v.id('courses') },
	handler: async (ctx, args) => {
		return await ctx.db.get(args.id);
	},
});


