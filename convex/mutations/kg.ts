import { mutation } from '../_generated/server';
import { v } from 'convex/values';

export const upsertEntity = mutation({
	args: {
		label: v.string(),
		type: v.string(),
		course_id: v.optional(v.id('courses')),
		description: v.optional(v.string()),
		summary: v.optional(v.string()),
		url: v.optional(v.string()),
		metadata: v.optional(v.any()),
		relevance_score: v.optional(v.number()),
	},
	handler: async (ctx, args) => {
		const existing = await ctx.db
			.query('kg_entities')
			.filter((q) => q.and(
				q.eq(q.field('label'), args.label),
				q.eq(q.field('type'), args.type),
				args.course_id ? q.eq(q.field('course_id'), args.course_id) : q.eq(q.field('course_id'), undefined as any)
			))
			.first();

		const data = {
			label: args.label,
			type: args.type,
			course_id: args.course_id,
			description: args.description,
			summary: args.summary,
			url: args.url,
			metadata: args.metadata,
			relevance_score: args.relevance_score ?? 1,
			created_at: Date.now(),
		};

		if (existing) {
			await ctx.db.patch(existing._id, { ...data, created_at: existing.created_at });
			return existing._id;
		}

		return await ctx.db.insert('kg_entities', data);
	},
});

export const upsertRelationship = mutation({
	args: {
		source_id: v.id('kg_entities'),
		target_id: v.id('kg_entities'),
		relation_type: v.string(),
		label: v.optional(v.string()),
		weight: v.optional(v.number()),
		context: v.optional(v.string()),
	},
	handler: async (ctx, args) => {
		const existing = await ctx.db
			.query('kg_relationships')
			.filter((q) => q.and(
				q.eq(q.field('source_id'), args.source_id),
				q.eq(q.field('target_id'), args.target_id),
				q.eq(q.field('relation_type'), args.relation_type)
			))
			.first();

		const data = {
			source_id: args.source_id,
			target_id: args.target_id,
			relation_type: args.relation_type,
			label: args.label,
			weight: args.weight ?? 1,
			context: args.context,
			created_at: Date.now(),
		};

		if (existing) {
			await ctx.db.patch(existing._id, data);
			return existing._id;
		}

		return await ctx.db.insert('kg_relationships', data);
	},
});

export const trackUserFamiliarity = mutation({
	args: {
		user_id: v.id('users'),
		entity_id: v.id('kg_entities'),
	},
	handler: async (ctx, args) => {
		const now = Date.now();
		const existing = await ctx.db
			.query('user_kg_familiarity')
			.filter((q) => q.and(
				q.eq(q.field('user_id'), args.user_id),
				q.eq(q.field('entity_id'), args.entity_id)
			))
			.first();

		if (existing) {
			await ctx.db.patch(existing._id, {
				interaction_count: existing.interaction_count + 1,
				last_interacted_at: now,
			});
			return existing._id;
		}

		return await ctx.db.insert('user_kg_familiarity', {
			user_id: args.user_id,
			entity_id: args.entity_id,
			interaction_count: 1,
			last_interacted_at: now,
			created_at: now,
		});
	},
});

export const removeEntity = mutation({
	args: { entity_id: v.id('kg_entities') },
	handler: async (ctx, args) => {
		await ctx.db.delete(args.entity_id);
		const rels = await ctx.db
			.query('kg_relationships')
			.filter((q) => q.or(
				q.eq(q.field('source_id'), args.entity_id),
				q.eq(q.field('target_id'), args.entity_id)
			))
			.collect();
		for (const r of rels) {
			await ctx.db.delete(r._id);
		}
	},
});
