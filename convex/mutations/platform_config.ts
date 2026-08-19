import { mutation } from '../_generated/server';
import { v } from 'convex/values';

export const upsert = mutation({
	args: {
		provider: v.optional(v.union(v.literal('openrouter'), v.literal('nvidia'))),
		nvidia_model: v.optional(v.string()),
		openrouter_model: v.optional(v.string()),
		default_tone: v.optional(v.union(v.literal('formal'), v.literal('friendly'), v.literal('encouraging'), v.literal('challenging'))),
		default_style: v.optional(v.union(v.literal('socratic'), v.literal('direct'), v.literal('example-first'))),
		default_proactivity: v.optional(v.union(v.literal('passive'), v.literal('responsive'), v.literal('proactive'))),
		default_knowledge_boundaries: v.optional(v.array(v.string())),
		updated_by: v.optional(v.id('users')),
	},
	handler: async (ctx, args) => {
		const existing = await ctx.db.query('platform_config').first();
		const now = Date.now();
		if (existing) {
			const patch: Record<string, unknown> = { updated_at: now };
			for (const [key, val] of Object.entries(args)) {
				if (val !== undefined) patch[key] = val;
			}
			await ctx.db.patch(existing._id, patch);
			return existing._id;
		}
		return await ctx.db.insert('platform_config', {
			provider: args.provider ?? 'openrouter',
			nvidia_model: args.nvidia_model,
			openrouter_model: args.openrouter_model,
			default_tone: args.default_tone,
			default_style: args.default_style,
			default_proactivity: args.default_proactivity,
			default_knowledge_boundaries: args.default_knowledge_boundaries,
			updated_by: args.updated_by,
			updated_at: now,
		});
	},
});
