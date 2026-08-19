import { query } from '../_generated/server';
import { v } from 'convex/values';

export const getByEmail = query({
	args: { email: v.string() },
	handler: async (ctx, args) => {
		return await ctx.db
			.query('users')
			.withIndex('by_email', (q) => q.eq('email', args.email))
			.unique();
	},
});

export const list = query({
	handler: async (ctx) => {
		return await ctx.db.query('users').collect();
	},
});
