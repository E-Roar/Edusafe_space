import { mutation } from '../_generated/server';
import { v } from 'convex/values';

export const createClassroom = mutation({
	args: {
		course_id: v.id('courses'),
	},
	handler: async (ctx, args) => {
		const now = Date.now();
		return await ctx.db.insert('openmaic_classrooms', {
			course_id: args.course_id,
			status: 'pending',
			created_at: now,
			updated_at: now,
		});
	},
});

export const updateClassroomStatus = mutation({
	args: {
		id: v.id('openmaic_classrooms'),
		status: v.union(v.literal('pending'), v.literal('generating'), v.literal('ready'), v.literal('failed')),
		error_message: v.optional(v.string()),
		media_refs: v.optional(v.any()),
	},
	handler: async (ctx, args) => {
		const { id, ...fields } = args;
		await ctx.db.patch(id, { ...fields, updated_at: Date.now() });
	},
});

export const addScene = mutation({
	args: {
		classroom_id: v.id('openmaic_classrooms'),
		course_id: v.id('courses'),
		scene_type: v.union(v.literal('slide'), v.literal('quiz'), v.literal('interactive'), v.literal('pbl')),
		title: v.string(),
		content: v.any(),
		actions: v.any(),
		scene_order: v.number(),
	},
	handler: async (ctx, args) => {
		return await ctx.db.insert('openmaic_scenes', {
			classroom_id: args.classroom_id,
			course_id: args.course_id,
			scene_order: args.scene_order,
			scene_type: args.scene_type,
			title: args.title,
			content: args.content,
			actions: args.actions,
			created_at: Date.now(),
		});
	},
});


