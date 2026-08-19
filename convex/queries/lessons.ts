import { query } from '../_generated/server';
import { v } from 'convex/values';

export const list = query({
	args: { module_id: v.id('modules') },
	handler: async (ctx, args) => {
		return await ctx.db
			.query('lessons')
			.withIndex('by_module', (q) => q.eq('module_id', args.module_id))
			.order('asc')
			.collect();
	},
});

export const get = query({
	args: { id: v.id('lessons') },
	handler: async (ctx, args) => {
		return await ctx.db.get(args.id);
	},
});
