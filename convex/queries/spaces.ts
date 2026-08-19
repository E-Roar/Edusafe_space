import { query } from '../_generated/server';
import { v } from 'convex/values';

export const listAll = query({
	handler: async (ctx) => {
		return await ctx.db.query('space_manifests').collect();
	},
});

export const getByRoute = query({
	args: { route: v.string() },
	handler: async (ctx, args) => {
		const all = await ctx.db.query('space_manifests').collect();
		const route = args.route;

		const exact = all.find(m => m.route === route);
		if (exact) return exact;

		const patternMatch = all.find(m => {
			if (!m.route.includes('*')) return false;
			const pattern = m.route.replace(/\*/g, '');
			return route.startsWith(pattern) || route.replace(/\[.*?\]/g, '*') === m.route;
		});
		if (patternMatch) return patternMatch;

		const idPatternMatch = all.find(m => {
			if (!m.route.includes('[id]')) return false;
			const parts = m.route.split('/[id]');
			if (parts.length > 1) {
				return route.startsWith(parts[0]);
			}
			return false;
		});
		if (idPatternMatch) return idPatternMatch;

		return null;
	},
});
