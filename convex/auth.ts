"use node";

import { action } from './_generated/server';
import { api } from './_generated/api';
import { v } from 'convex/values';

function bufToHex(buf: ArrayBuffer): string {
  return Array.from(new Uint8Array(buf))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

async function hashPassword(password: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(salt + password);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return bufToHex(hash);
}

function genSalt(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return bufToHex(bytes.buffer);
}

function genToken(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return bufToHex(bytes.buffer);
}

export const register = action({
  args: {
    email: v.string(),
    password: v.string(),
    name: v.string(),
    locale: v.optional(v.union(v.literal('en'), v.literal('ar'))),
    profession: v.optional(v.string()),
    job_title: v.optional(v.string()),
    organization_id: v.optional(v.id('organizations')),
    industry: v.optional(v.string()),
    phone: v.optional(v.string()),
  },
  handler: async (ctx, args): Promise<any> => {
    const existing = await ctx.runQuery(api.queries.users.getByEmail, { email: args.email });
    if (existing) {
      throw new Error('Email already registered');
    }

    const salt = genSalt();
    const password_hash = await hashPassword(args.password, salt);
    const now = Date.now();

    const verificationToken = genToken();
    const userId = await ctx.runMutation(api.mutations.auth.createUser, {
      email: args.email,
      name: args.name,
      password_hash,
      salt,
      role: 'student',
      locale: args.locale ?? 'en',
      profession: args.profession,
      job_title: args.job_title,
      organization_id: args.organization_id,
      industry: args.industry,
      phone: args.phone,
      email_verified: false,
      verification_token: verificationToken,
      verification_token_expires: now + 86400000, // 24h
      created_at: now,
      updated_at: now,
    });

    // TODO: send verification email via Convex email

    return {
      _id: userId,
      email: args.email,
      name: args.name,
      role: 'student' as const,
      locale: args.locale ?? 'en',
      profession: args.profession,
      job_title: args.job_title,
      organization_id: args.organization_id,
      industry: args.industry,
      phone: args.phone,
    };
  },
});

export const login = action({
  args: {
    email: v.string(),
    password: v.string(),
  },
  handler: async (ctx, args): Promise<any> => {
    const user = await ctx.runQuery(api.queries.users.getByEmail, { email: args.email });
    if (!user || !user.password_hash || !user.salt) {
      throw new Error('Invalid email or password');
    }

    const password_hash = await hashPassword(args.password, user.salt);
    if (password_hash !== user.password_hash) {
      throw new Error('Invalid email or password');
    }

    return {
      _id: user._id,
      email: user.email,
      name: user.name,
      role: user.role,
      avatar_url: user.avatar_url,
      locale: user.locale,
      profession: user.profession,
      job_title: user.job_title,
      organization_id: user.organization_id,
      industry: user.industry,
      phone: user.phone,
      notif_email: user.notif_email,
      notif_push: user.notif_push,
    };
  },
});

export const setAdmin = action({
  args: {
    email: v.string(),
    password: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await ctx.runQuery(api.queries.users.getByEmail, { email: args.email });
    if (!user) {
      throw new Error('User not found. Register first.');
    }

    const salt = genSalt();
    const password_hash = await hashPassword(args.password, salt);

    await ctx.runMutation(api.mutations.auth.updateUser, {
      userId: user._id,
      password_hash,
      salt,
      role: 'admin',
      updated_at: Date.now(),
    });

    return { ok: true };
  },
});

export const updateProfile = action({
  args: {
    userId: v.id('users'),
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
  },
  handler: async (ctx, args) => {
    const { userId, ...fields } = args;
    await ctx.runMutation(api.mutations.auth.updateUser, {
      userId,
      ...fields,
      updated_at: Date.now(),
    });
    return { ok: true };
  },
});

export const requestPasswordReset = action({
  args: { email: v.string() },
  handler: async (ctx, args) => {
    const user = await ctx.runQuery(api.queries.users.getByEmail, { email: args.email });
    if (!user) return { ok: true }; // Don't reveal if user exists

    const resetToken = genToken();
    const now = Date.now();
    await ctx.runMutation(api.mutations.auth.updateUser, {
      userId: user._id,
      reset_token: resetToken,
      reset_token_expires: now + 3600000, // 1h
      updated_at: now,
    });

    // TODO: send reset email via Convex email

    return { ok: true };
  },
});

export const resetPassword = action({
  args: {
    token: v.string(),
    newPassword: v.string(),
  },
  handler: async (ctx, args) => {
    // Find user by reset token
    const users = await ctx.runQuery(api.queries.users.list);
    const user = users.find((u: any) => u.reset_token === args.token);
    if (!user) throw new Error('Invalid reset token');
    if (!user.reset_token_expires || user.reset_token_expires < Date.now()) {
      throw new Error('Reset token expired');
    }

    const salt = genSalt();
    const password_hash = await hashPassword(args.newPassword, salt);
    await ctx.runMutation(api.mutations.auth.updateUser, {
      userId: user._id,
      password_hash,
      salt,
      reset_token: undefined,
      reset_token_expires: undefined,
      updated_at: Date.now(),
    });

    return { ok: true };
  },
});
