import { query } from '../_generated/server';
import { v } from 'convex/values';

export const getWithModules = query({
	args: { course_id: v.id('courses') },
	handler: async (ctx, args) => {
		const course = await ctx.db.get(args.course_id);
		if (!course) return null;

		const modules = await ctx.db
			.query('modules')
			.withIndex('by_course', (q) => q.eq('course_id', args.course_id))
			.order('asc')
			.collect();

		const fullModules = await Promise.all(
			modules.map(async (mod) => {
				const lessons = await ctx.db
					.query('lessons')
					.withIndex('by_module', (q) => q.eq('module_id', mod._id))
					.order('asc')
					.collect();
				return { ...mod, lessons };
			}),
		);

		return { ...course, modules: fullModules };
	},
});
