import { query } from '../_generated/server';
import { v } from 'convex/values';

export const listByUser = query({
	args: { user_id: v.id('users') },
	handler: async (ctx, args) => {
		return await ctx.db
			.query('certificates')
			.withIndex('by_user', (q) => q.eq('user_id', args.user_id))
			.collect();
	},
});
