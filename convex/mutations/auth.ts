import { mutation } from '../_generated/server';
import { v } from 'convex/values';

export const createUser = mutation({
  args: {
    email: v.string(),
    name: v.string(),
    password_hash: v.string(),
    salt: v.string(),
    role: v.union(v.literal('student'), v.literal('instructor'), v.literal('admin')),
    locale: v.union(v.literal('en'), v.literal('ar')),
    // Extended fields
    profession: v.optional(v.string()),
    job_title: v.optional(v.string()),
    organization_id: v.optional(v.id('organizations')),
    industry: v.optional(v.string()),
    phone: v.optional(v.string()),
    avatar_url: v.optional(v.string()),
    email_verified: v.optional(v.boolean()),
    verification_token: v.optional(v.string()),
    verification_token_expires: v.optional(v.number()),
    created_at: v.number(),
    updated_at: v.number(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert('users', args);
  },
});

export const updateUser = mutation({
  args: {
    userId: v.id('users'),
    password_hash: v.optional(v.string()),
    salt: v.optional(v.string()),
    role: v.optional(v.union(v.literal('student'), v.literal('instructor'), v.literal('admin'))),
    name: v.optional(v.string()),
    avatar_url: v.optional(v.string()),
    locale: v.optional(v.union(v.literal('en'), v.literal('ar'))),
    profession: v.optional(v.string()),
    job_title: v.optional(v.string()),
    organization_id: v.optional(v.id('organizations')),
    industry: v.optional(v.string()),
    phone: v.optional(v.string()),
    notif_email: v.optional(v.boolean()),
    notif_push: v.optional(v.boolean()),
    email_verified: v.optional(v.boolean()),
    verification_token: v.optional(v.string()),
    verification_token_expires: v.optional(v.number()),
    reset_token: v.optional(v.string()),
    reset_token_expires: v.optional(v.number()),
    updated_at: v.number(),
  },
  handler: async (ctx, args) => {
    const { userId, ...fields } = args;
    const cleaned = Object.fromEntries(
      Object.entries(fields).filter(([_, v]) => v !== undefined)
    );
    await ctx.db.patch(userId, cleaned);
  },
});
