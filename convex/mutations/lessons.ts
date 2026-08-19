import { mutation } from '../_generated/server';
import { v } from 'convex/values';

export const create = mutation({
	args: {
		module_id: v.id('modules'),
		title: v.string(),
		description: v.string(),
		content_type: v.union(
			v.literal('text'),
			v.literal('video'),
			v.literal('slides'),
			v.literal('quiz'),
			v.literal('simulation')
		),
		content: v.optional(v.string()),
		duration_minutes: v.optional(v.number()),
		agent_instructions: v.optional(v.string()),
	},
	handler: async (ctx, args) => {
		const { module_id, ...fields } = args;
		const existing = await ctx.db
			.query('lessons')
			.withIndex('by_module', (q) => q.eq('module_id', module_id))
			.collect();
		const now = Date.now();
		return await ctx.db.insert('lessons', {
			module_id,
			...fields,
			order: existing.length,
			created_at: now,
			updated_at: now,
		});
	},
});

export const update = mutation({
	args: {
		id: v.id('lessons'),
		title: v.optional(v.string()),
		description: v.optional(v.string()),
		content: v.optional(v.string()),
		content_type: v.optional(v.union(
			v.literal('text'),
			v.literal('video'),
			v.literal('slides'),
			v.literal('quiz'),
			v.literal('simulation')
		)),
		duration_minutes: v.optional(v.number()),
		agent_instructions: v.optional(v.string()),
	},
	handler: async (ctx, args) => {
		const { id, ...fields } = args;
		await ctx.db.patch(id, { ...fields, updated_at: Date.now() });
	},
});

export const remove = mutation({
	args: { id: v.id('lessons') },
	handler: async (ctx, args) => {
		await ctx.db.delete(args.id);
	},
});


