import type { MutationCtx } from './_generated/server';
import type { Doc } from './_generated/dataModel';
import type { Id } from './_generated/dataModel';

export async function requireUser(ctx: MutationCtx, userId: string): Promise<void> {
	const user = await ctx.db.get(userId as Id<'users'>);
	if (!user) {
		throw new Error('Unauthorized: user not found');
	}
}

export async function requireAdmin(ctx: MutationCtx, userId: string): Promise<void> {
	const user = await ctx.db.get(userId as Id<'users'>) as Doc<'users'> | null;
	if (!user) {
		throw new Error('Unauthorized: user not found');
	}
	if (user.role !== 'admin') {
		throw new Error('Forbidden: admin role required');
	}
}
