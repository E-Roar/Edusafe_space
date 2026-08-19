import { mutation } from '../_generated/server';
import { v } from 'convex/values';

export const create = mutation({
	args: {
		user_id: v.id('users'),
		course_id: v.id('courses'),
	},
	handler: async (ctx, args) => {
		const existing = await ctx.db
			.query('enrollments')
			.withIndex('by_user', (q) => q.eq('user_id', args.user_id))
			.collect();
		const already = existing.find(e => e.course_id === args.course_id);
		if (already) return already._id;

		const now = Date.now();
		return await ctx.db.insert('enrollments', {
			user_id: args.user_id,
			course_id: args.course_id,
			status: 'active',
			progress_percent: 0,
			started_at: now,
			created_at: now,
		});
	},
});

export const remove = mutation({
	args: {
		user_id: v.id('users'),
		course_id: v.id('courses'),
	},
	handler: async (ctx, args) => {
		const existing = await ctx.db
			.query('enrollments')
			.withIndex('by_user', (q) => q.eq('user_id', args.user_id))
			.collect();
		const enrollment = existing.find(e => e.course_id === args.course_id);
		if (enrollment) {
			await ctx.db.delete(enrollment._id);
		}
	},
});
