import { query } from '../_generated/server';
import { v } from 'convex/values';

export const list = query({
	args: { course_id: v.id('courses') },
	handler: async (ctx, args) => {
		return await ctx.db
			.query('modules')
			.withIndex('by_course', (q) => q.eq('course_id', args.course_id))
			.order('asc')
			.collect();
	},
});
