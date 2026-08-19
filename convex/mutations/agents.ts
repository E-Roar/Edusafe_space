import { mutation } from '../_generated/server';
import { v } from 'convex/values';

export const upsertAgentConfig = mutation({
	args: {
		course_id: v.id('courses'),
		system_prompt: v.string(),
		tone: v.union(v.literal('formal'), v.literal('friendly'), v.literal('encouraging'), v.literal('challenging')),
		style: v.union(v.literal('socratic'), v.literal('direct'), v.literal('example-first')),
		proactivity: v.union(v.literal('passive'), v.literal('responsive'), v.literal('proactive')),
		knowledge_boundaries: v.array(v.string()),
		simulation_defaults: v.optional(v.any()),
	},
	handler: async (ctx, args) => {
		const existing = await ctx.db
			.query('agent_configs')
			.withIndex('by_course', (q) => q.eq('course_id', args.course_id))
			.first();

		const data = {
			course_id: args.course_id,
			system_prompt: args.system_prompt,
			tone: args.tone,
			style: args.style,
			proactivity: args.proactivity,
			knowledge_boundaries: args.knowledge_boundaries,
			simulation_defaults: args.simulation_defaults,
			updated_at: Date.now(),
		};

		if (existing) {
			await ctx.db.patch(existing._id, { ...data, created_at: existing.created_at });
			return existing._id;
		}

		return await ctx.db.insert('agent_configs', {
			...data,
			created_at: Date.now(),
		});
	},
});

export const createAgentInstance = mutation({
	args: {
		enrollment_id: v.id('enrollments'),
		course_id: v.id('courses'),
		user_id: v.id('users'),
		config_snapshot: v.any(),
	},
	handler: async (ctx, args) => {
		const existing = await ctx.db
			.query('agent_instances')
			.withIndex('by_enrollment', (q) => q.eq('enrollment_id', args.enrollment_id))
			.first();

		if (existing) {
			await ctx.db.patch(existing._id, { last_active_at: Date.now() });
			return existing._id;
		}

		return await ctx.db.insert('agent_instances', {
			enrollment_id: args.enrollment_id,
			course_id: args.course_id,
			user_id: args.user_id,
			config_snapshot: args.config_snapshot,
			state: 'active',
			session_context: {},
			created_at: Date.now(),
			last_active_at: Date.now(),
		});
	},
});



export const saveAgentMessage = mutation({
	args: {
		agent_instance_id: v.id('agent_instances'),
		enrollment_id: v.optional(v.id('enrollments')),
		role: v.union(v.literal('agent'), v.literal('student'), v.literal('system'), v.literal('tool')),
		content: v.string(),
		metadata: v.optional(v.any()),
	},
	handler: async (ctx, args) => {
		return await ctx.db.insert('agent_messages', {
			agent_instance_id: args.agent_instance_id,
			enrollment_id: args.enrollment_id,
			role: args.role,
			content: args.content,
			metadata: args.metadata,
			created_at: Date.now(),
		});
	},
});

export const createGlobalInstance = mutation({
	args: {
		user_id: v.id('users'),
	},
	handler: async (ctx, args) => {
		const existing = await ctx.db
			.query('agent_instances')
			.filter(q => q.and(
				q.eq(q.field('user_id'), args.user_id),
				q.eq(q.field('is_global'), true)
			))
			.first();

		if (existing) {
			await ctx.db.patch(existing._id, { last_active_at: Date.now() });
			return existing._id;
		}

		return await ctx.db.insert('agent_instances', {
			user_id: args.user_id,
			is_global: true,
			config_snapshot: {},
			state: 'active',
			session_context: {},
			created_at: Date.now(),
			last_active_at: Date.now(),
		});
	},
});
