import { mutation } from '../_generated/server';

export const fixSpaceRoutes = mutation({
	handler: async (ctx) => {
		const manifests = await ctx.db.query('space_manifests').collect();
		const routeMap: Record<string, string> = {
			'catalog': '/courses',
			'course-detail': '/course/*',
			'lesson': '/learn/*',
			'simulation': '/learn/*/sim/*',
			'discussion': '/community',
			'profile': '/profile',
			'admin-edit': '/admin/*',
			'admin': '/admin/*',
		};
		let updated = 0;
		for (const m of manifests) {
			if (routeMap[m.space_id] && m.route !== routeMap[m.space_id]) {
				await ctx.db.patch(m._id, { route: routeMap[m.space_id] });
				updated++;
			}
		}

		const skills = await ctx.db.query('agent_skills').collect();
		const skillRouteMap: Record<string, string> = {
			'course-guide': '/courses',
			'enrollment-helper': '/course/*',
			'lesson-tutor': '/learn/*',
			'simulation-runner': '/learn/*/sim/*',
			'discussion-helper': '/community',
			'progress-coach': '/profile',
			'course-builder': '/admin/*',
			'admin-helper': '/admin/*',
		};
		let skillsUpdated = 0;
		for (const s of skills) {
			if (skillRouteMap[s.skill_id] && s.when_condition !== skillRouteMap[s.skill_id]) {
				await ctx.db.patch(s._id, { when_condition: skillRouteMap[s.skill_id] });
				skillsUpdated++;
			}
		}

		return { ok: true, message: `Updated ${updated} manifest routes, ${skillsUpdated} skill routes` };
	},
});
