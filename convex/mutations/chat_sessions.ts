import { mutation } from '../_generated/server';
import { v } from 'convex/values';

export const createChatSession = mutation({
  args: {
    userId: v.id('users'),
    title: v.string(),
    messages: v.array(v.object({
      role: v.union(v.literal('agent'), v.literal('student'), v.literal('system'), v.literal('tool')),
      content: v.string(),
      created_at: v.number(),
    })),
  },
  handler: async (ctx, args) => {
    const messageCount = args.messages.length;
    const firstMessageAt = args.messages[0]?.created_at || Date.now();
    const lastMessageAt = args.messages[messageCount - 1]?.created_at || Date.now();
    
    // Create summary from first few messages
    const summary = args.messages
      .slice(0, 3)
      .map(m => m.content)
      .join(' ')
      .substring(0, 100) + (args.messages.length > 3 ? '...' : '');
    
    const sessionId = await ctx.db.insert('user_chat_sessions', {
      user_id: args.userId,
      title: args.title,
      message_count: messageCount,
      first_message_at: firstMessageAt,
      last_message_at: lastMessageAt,
      summary,
      messages: args.messages,
      created_at: Date.now(),
      updated_at: Date.now(),
    });
    
    return sessionId;
  },
});

export const updateChatSession = mutation({
  args: {
    sessionId: v.id('user_chat_sessions'),
    messages: v.array(v.object({
      role: v.union(v.literal('agent'), v.literal('student'), v.literal('system'), v.literal('tool')),
      content: v.string(),
      created_at: v.number(),
    })),
  },
  handler: async (ctx, args) => {
    const messageCount = args.messages.length;
    const firstMessageAt = args.messages[0]?.created_at || Date.now();
    const lastMessageAt = args.messages[messageCount - 1]?.created_at || Date.now();
    
    // Create summary from first few messages
    const summary = args.messages
      .slice(0, 3)
      .map(m => m.content)
      .join(' ')
      .substring(0, 100) + (args.messages.length > 3 ? '...' : '');
    
    await ctx.db.patch(args.sessionId, {
      message_count: messageCount,
      first_message_at: firstMessageAt,
      last_message_at: lastMessageAt,
      summary,
      messages: args.messages,
      updated_at: Date.now(),
    });
  },
});

export const deleteChatSession = mutation({
  args: {
    sessionId: v.id('user_chat_sessions'),
  },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.sessionId);
  },
});