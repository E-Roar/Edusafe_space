import { mutation } from '../_generated/server';

export const seedSkillsAndRoles = mutation({
	handler: async (ctx) => {
		const now = Date.now();
		const existingSkills = await ctx.db.query('agent_skills').collect();
		if (existingSkills.length > 0) {
			return { ok: true, message: 'Skills already seeded' };
		}

		const skills = [
			{ skill_id: 'course-guide', role: 'both' as const, when_condition: '/courses', content: 'You can help students browse and search courses. Explain course content, prerequisites, tracks, and recommend the best fit based on their goals.', version: 1 },
			{ skill_id: 'enrollment-helper', role: 'both' as const, when_condition: '/course/[id]', content: 'You can explain course details, prerequisites, certification tracks, and help students decide whether to enroll. Answer questions about course structure.', version: 1 },
			{ skill_id: 'lesson-tutor', role: 'student' as const, when_condition: '/learn/[id]', content: 'You are the student\'s personal tutor. Explain concepts from the current lesson, provide examples, ask guiding questions, and help them understand the material. Use the Socratic method when appropriate.', version: 1 },
			{ skill_id: 'simulation-runner', role: 'student' as const, when_condition: '/learn/[id]/sim/[runId]', content: 'You guide students through decision-based simulations. Present choices, explain consequences, and debrief after each scenario. Help them connect simulation outcomes to real-world applications.', version: 1 },
			{ skill_id: 'discussion-helper', role: 'both' as const, when_condition: '/community', content: 'You facilitate community discussions. Help users find relevant conversations, summarize threads, suggest discussion topics, and maintain a constructive tone.', version: 1 },
			{ skill_id: 'progress-coach', role: 'student' as const, when_condition: '/profile', content: 'You are a learning progress coach. Review the student\'s course progress, completed lessons, quiz scores, and earned certifications. Provide encouragement, suggest next steps, and identify areas for improvement.', version: 1 },
			{ skill_id: 'course-builder', role: 'both' as const, when_condition: '/admin/courses/[id]', content: 'You help instructors and admins build and edit courses. Suggest lesson structures, generate quiz questions, review content quality, and ensure pedagogical consistency.', version: 1 },
			{ skill_id: 'admin-helper', role: 'admin' as const, when_condition: '/admin/*', content: 'You are an admin assistant. Help manage platform data: users, courses, events, resources, badges, and certifications. Provide summaries of platform health.', version: 1 },
		];
		for (const s of skills) {
			await ctx.db.insert('agent_skills', {
				skill_id: s.skill_id,
				role: s.role,
				when_condition: s.when_condition,
				content: s.content,
				version: s.version,
				created_at: now,
				updated_at: now,
			});
		}

		const manifests = await ctx.db.query('space_manifests').collect();
		const roleMap: Record<string, string> = {
			'catalog': 'Course advisor — help students find the right course',
			'course-detail': 'Enrollment guide — explain courses and help enroll',
			'lesson': 'AI tutor — help students understand lesson material',
			'simulation': 'Simulation coach — guide through decision scenarios',
			'discussion': 'Community moderator — facilitate discussions',
			'profile': 'Progress coach — track and encourage learning',
			'admin-edit': 'Course builder assistant — help create and edit courses',
			'admin': 'Admin assistant — help manage the platform',
		};
		for (const m of manifests) {
			if (!m.agent_role && roleMap[m.space_id]) {
				await ctx.db.patch(m._id, { agent_role: roleMap[m.space_id] });
			}
		}

		return { ok: true, message: `Seeded ${skills.length} skills, updated ${manifests.length} manifests with roles` };
	},
});
