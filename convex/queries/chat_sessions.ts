import { query } from '../_generated/server';
import { v } from 'convex/values';

export const getUserChatSessions = query({
  args: {
    userId: v.id('users'),
  },
  handler: async (ctx, args) => {
    return await ctx.db.query('user_chat_sessions')
      .withIndex('by_user', q => q.eq('user_id', args.userId))
      .order('desc')
      .collect();
  },
});

export const getChatSession = query({
  args: {
    sessionId: v.id('user_chat_sessions'),
  },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.sessionId);
  },
});

export const getRecentChatSessions = query({
  args: {
    userId: v.id('users'),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = args.limit || 10;
    return await ctx.db.query('user_chat_sessions')
      .withIndex('by_user', q => q.eq('user_id', args.userId))
      .order('desc')
      .take(limit);
  },
});