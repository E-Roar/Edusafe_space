import { query, type QueryCtx } from '../_generated/server';
import { v } from 'convex/values';

// ─── Shared helpers (callable from other handlers) ────────

async function _searchEntities(ctx: QueryCtx, q: string, limit: number) {
	const term = q.toLowerCase();
	// TODO: Replace with vector search when entity count > 1000
	const all = await ctx.db.query('kg_entities').collect();
	return all
		.filter(e =>
			e.label.toLowerCase().includes(term) ||
			(e.description || '').toLowerCase().includes(term) ||
			(e.summary || '').toLowerCase().includes(term)
		)
		.map(e => ({
			...e,
			score:
				(e.label.toLowerCase().includes(term) ? 10 : 0) +
				((e.description || '').toLowerCase().includes(term) ? 3 : 0) +
				((e.summary || '').toLowerCase().includes(term) ? 2 : 0) +
				(e.relevance_score ?? 0) * 0.1,
		}))
		.sort((a, b) => b.score - a.score)
		.slice(0, limit);
}

async function _getRelationships(ctx: QueryCtx, entityId: string, maxDepth: number) {
	const visited = new Set<string>();
	const nodes: any[] = [];
	const edges: any[] = [];

	async function traverse(id: string, depth: number) {
		if (depth > maxDepth) return;
		if (visited.has(id)) return;
		visited.add(id);

		const entity = await ctx.db.query('kg_entities').filter((q) => q.eq(q.field('_id'), id as any)).first();
		if (entity) {
			nodes.push(entity);
			const outEdges = await ctx.db
				.query('kg_relationships')
				.filter((q) => q.eq(q.field('source_id'), id as any))
				.collect();
			for (const e of outEdges) {
				edges.push(e);
				await traverse(e.target_id, depth + 1);
			}
			const inEdges = await ctx.db
				.query('kg_relationships')
				.filter((q) => q.eq(q.field('target_id'), id as any))
				.collect();
			for (const e of inEdges) {
				edges.push(e);
				await traverse(e.source_id, depth + 1);
			}
		}
	}

	await traverse(entityId, 0);
	return { nodes, edges };
}

// ─── Registered queries ───────────────────────────────────

export const searchEntities = query({
	args: { query: v.string(), limit: v.optional(v.number()) },
	handler: async (ctx, args) => {
		return _searchEntities(ctx, args.query, args.limit ?? 20);
	},
});

export const getByType = query({
	args: { type: v.string(), limit: v.optional(v.number()) },
	handler: async (ctx, args) => {
		return await ctx.db
			.query('kg_entities')
			.filter((q) => q.eq(q.field('type'), args.type))
			.order('desc')
			.take(args.limit ?? 50);
	},
});

export const getByCourse = query({
	args: { course_id: v.id('courses') },
	handler: async (ctx, args) => {
		return await ctx.db
			.query('kg_entities')
			.filter((q) => q.eq(q.field('course_id'), args.course_id))
			.collect();
	},
});

export const getRelationships = query({
	args: { entity_id: v.id('kg_entities'), maxDepth: v.optional(v.number()) },
	handler: async (ctx, args) => {
		return _getRelationships(ctx, args.entity_id, args.maxDepth ?? 1);
	},
});

export const getContextForQuery = query({
	args: { query: v.string(), limit: v.optional(v.number()) },
	handler: async (ctx, args) => {
		const limit = args.limit ?? 5;
		const entities = await _searchEntities(ctx, args.query, limit);
		const results: Array<{
			entity: any;
			relationships: any[];
			context: string;
		}> = [];

		for (const entity of entities) {
			const relData = await _getRelationships(ctx, entity._id, 1);
			const contextLines: string[] = [];
			contextLines.push(`Entity: ${entity.label} (${entity.type})`);
			if (entity.description) contextLines.push(`Description: ${entity.description}`);
			if (entity.summary) contextLines.push(`Summary: ${entity.summary}`);

			for (const edge of relData.edges) {
				const src = relData.nodes.find((n: any) => n._id === edge.source_id);
				const tgt = relData.nodes.find((n: any) => n._id === edge.target_id);
				if (src && tgt) {
					contextLines.push(`- ${src.label} ${edge.relation_type} ${tgt.label}`);
				}
			}

			results.push({
				entity,
				relationships: relData.edges,
				context: contextLines.join('\n'),
			});
		}

		return results;
	},
});

export const getUserFamiliarity = query({
	args: { user_id: v.id('users') },
	handler: async (ctx, args) => {
		const familiarities = await ctx.db
			.query('user_kg_familiarity')
			.filter((q) => q.eq(q.field('user_id'), args.user_id))
			.order('desc')
			.take(30);
		const entities = [];
		for (const f of familiarities) {
			const entity = await ctx.db.query('kg_entities').filter((q) => q.eq(q.field('_id'), f.entity_id as any)).first();
			if (entity) {
				entities.push({
					entity,
					interaction_count: f.interaction_count,
					last_interacted_at: f.last_interacted_at,
				});
			}
		}
		return entities;
	},
});

export const getAllTypes = query({
	handler: async (ctx) => {
		const all = await ctx.db.query('kg_entities').collect();
		return [...new Set(all.map(e => e.type))];
	},
});

export const listAllEntities = query({
	args: { limit: v.optional(v.number()) },
	handler: async (ctx, args) => {
		return await ctx.db.query('kg_entities').order('desc').take(args.limit ?? 100);
	},
});
