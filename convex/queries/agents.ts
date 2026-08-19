import { query } from '../_generated/server';
import { v } from 'convex/values';

export const getCourseAgentConfig = query({
	args: { course_id: v.id('courses') },
	handler: async (ctx, args) => {
		return await ctx.db
			.query('agent_configs')
			.withIndex('by_course', (q) => q.eq('course_id', args.course_id))
			.first();
	},
});

export const getAgentInstance = query({
	args: { enrollment_id: v.id('enrollments') },
	handler: async (ctx, args) => {
		return await ctx.db
			.query('agent_instances')
			.withIndex('by_enrollment', (q) => q.eq('enrollment_id', args.enrollment_id))
			.first();
	},
});

export const getAgentMessages = query({
	args: { agent_instance_id: v.id('agent_instances') },
	handler: async (ctx, args) => {
		return await ctx.db
			.query('agent_messages')
			.withIndex('by_instance', (q) => q.eq('agent_instance_id', args.agent_instance_id))
			.order('asc')
			.collect();
	},
});

export const getGlobalInstance = query({
	args: { user_id: v.id('users') },
	handler: async (ctx, args) => {
		return await ctx.db
			.query('agent_instances')
			.filter(q => q.and(
				q.eq(q.field('user_id'), args.user_id),
				q.eq(q.field('is_global'), true)
			))
			.first();
	},
});
