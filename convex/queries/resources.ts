import { query } from '../_generated/server';

export const list = query({
	handler: async (ctx) => {
		return await ctx.db.query('resources').order('desc').collect();
	},
});
