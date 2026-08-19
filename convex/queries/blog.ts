import { query } from '../_generated/server';
import { v } from 'convex/values';

export const list = query({
	handler: async (ctx) => {
		return await ctx.db.query('blog_posts').order('desc').collect();
	},
});


