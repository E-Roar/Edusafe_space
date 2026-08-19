import { mutation } from '../_generated/server';
import { v } from 'convex/values';

export const create = mutation({
	args: {
		title: v.string(),
		slug: v.string(),
		content: v.string(),
		excerpt: v.optional(v.string()),
		cover_image: v.optional(v.string()),
		tags: v.optional(v.array(v.string())),
		author_id: v.id('users'),
		published: v.boolean(),
		published_at: v.optional(v.number()),
	},
	handler: async (ctx, args) => {
		const now = Date.now();
		return await ctx.db.insert('blog_posts', {
			...args,
			created_at: now,
			updated_at: now,
		});
	},
});

export const update = mutation({
	args: {
		id: v.id('blog_posts'),
		title: v.optional(v.string()),
		slug: v.optional(v.string()),
		content: v.optional(v.string()),
		excerpt: v.optional(v.string()),
		cover_image: v.optional(v.string()),
		tags: v.optional(v.array(v.string())),
		published: v.optional(v.boolean()),
		published_at: v.optional(v.number()),
	},
	handler: async (ctx, args) => {
		const { id, ...fields } = args;
		const cleaned = Object.fromEntries(
			Object.entries(fields).filter(([_, v]) => v !== undefined)
		);
		await ctx.db.patch(id, { ...cleaned, updated_at: Date.now() });
	},
});

export const remove = mutation({
	args: { id: v.id('blog_posts') },
	handler: async (ctx, args) => {
		await ctx.db.delete(args.id);
	},
});
