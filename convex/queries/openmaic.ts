import { query } from '../_generated/server';
import { v } from 'convex/values';

export const getByCourse = query({
	args: { course_id: v.id('courses') },
	handler: async (ctx, args) => {
		return await ctx.db
			.query('openmaic_classrooms')
			.withIndex('by_course', (q) => q.eq('course_id', args.course_id))
			.first();
	},
});

export const listScenes = query({
	args: { classroom_id: v.id('openmaic_classrooms') },
	handler: async (ctx, args) => {
		return await ctx.db
			.query('openmaic_scenes')
			.withIndex('by_classroom', (q) => q.eq('classroom_id', args.classroom_id))
			.order('asc')
			.collect();
	},
});
