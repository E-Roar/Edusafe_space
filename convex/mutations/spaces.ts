import { mutation } from '../_generated/server';
import { v } from 'convex/values';

export const upsert = mutation({
	args: {
		space_id: v.string(),
		route: v.string(),
		label: v.string(),
		agent_role: v.optional(v.string()),
		actions: v.array(v.string()),
		skills: v.array(v.string()),
		constraints: v.optional(v.array(v.string())),
	},
	handler: async (ctx, args) => {
		const existing = await ctx.db
			.query('space_manifests')
			.filter((q) => q.eq(q.field('space_id'), args.space_id))
			.first();

		const data = {
			route: args.route,
			space_id: args.space_id,
			label: args.label,
			agent_role: args.agent_role,
			actions: args.actions,
			skills: args.skills,
			constraints: args.constraints,
			created_at: Date.now(),
		};

		if (existing) {
			await ctx.db.patch(existing._id, data);
			return existing._id;
		}

		return await ctx.db.insert('space_manifests', data);
	},
});

export const remove = mutation({
	args: { space_id: v.string() },
	handler: async (ctx, args) => {
		const existing = await ctx.db
			.query('space_manifests')
			.filter((q) => q.eq(q.field('space_id'), args.space_id))
			.first();
		if (existing) {
			await ctx.db.delete(existing._id);
		}
	},
});
