import { query } from '../_generated/server';
import { v } from 'convex/values';

export const listByUser = query({
	args: { user_id: v.id('users') },
	handler: async (ctx, args) => {
		return await ctx.db
			.query('enrollments')
			.withIndex('by_user', (q) => q.eq('user_id', args.user_id))
			.collect();
	},
});

export const getByUserAndCourse = query({
	args: { user_id: v.id('users'), course_id: v.id('courses') },
	handler: async (ctx, args) => {
		const enrollments = await ctx.db
			.query('enrollments')
			.withIndex('by_user', (q) => q.eq('user_id', args.user_id))
			.collect();
		return enrollments.find(e => e.course_id === args.course_id) || null;
	},
});
