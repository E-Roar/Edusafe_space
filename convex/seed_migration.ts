import { mutation } from './_generated/server';

export const seedOrgs = mutation({
	handler: async (ctx) => {
		const now = Date.now();
		const org = await ctx.db.query('organizations').first();
		if (org) return { ok: true, message: 'Orgs already seeded' };

		await ctx.db.insert('organizations', {
			name: 'EduSafe.Space Learning',
			slug: 'optimatlas-learning',
			type: 'institute',
			description: 'AI-powered simulation training platform',
			status: 'active',
			created_at: now,
			updated_at: now,
		});
		return { ok: true };
	},
});

export const seedCerts = mutation({
	handler: async (ctx) => {
		const now = Date.now();
		const user = await ctx.db.query('users').first();
		if (!user) return { ok: false, message: 'No user found' };
		const trackExists = await ctx.db.query('certification_tracks').first();
		if (trackExists) return { ok: true, message: 'Already seeded' };

		const courses = await ctx.db.query('courses').collect();
		if (courses.length < 3) return { ok: false, message: 'Need at least 3 courses' };

		// Certification Tracks
		await ctx.db.insert('certification_tracks', {
			title: 'Certified AI Engineer',
			slug: 'certified-ai-engineer',
			description: 'Master autonomous AI agents, multi-agent systems, and production deployment.',
			required_courses: [courses[0]._id],
			elective_courses: [courses[1]._id, courses[2]._id],
			min_score_percentage: 80,
			requires_capstone: true,
			cpe_credits: 40,
			is_published: true,
			created_at: now,
			updated_at: now,
		});
		await ctx.db.insert('certification_tracks', {
			title: 'AI Pedagogy Specialist',
			slug: 'ai-pedagogy-specialist',
			description: 'Design AI-powered learning experiences. Combines instructional design with practical AI tutoring.',
			required_courses: [courses[1]._id],
			elective_courses: [courses[0]._id],
			min_score_percentage: 80,
			requires_capstone: true,
			cpe_credits: 30,
			is_published: true,
			created_at: now,
			updated_at: now,
		});
		await ctx.db.insert('certification_tracks', {
			title: 'Document Intelligence Analyst',
			slug: 'document-intelligence-analyst',
			description: 'Build production RAG systems. Master document processing, vector search, and multi-document QA.',
			required_courses: [courses[2]._id],
			elective_courses: [courses[0]._id],
			min_score_percentage: 80,
			requires_capstone: true,
			cpe_credits: 35,
			is_published: true,
			created_at: now,
			updated_at: now,
		});

		// Badges
		await ctx.db.insert('badges', {
			name: 'Agent Fundamentals',
			slug: 'agent-fundamentals',
			description: 'Completed the Agent Fundamentals module with 85%+ score',
			type: 'module',
			criteria: { module_completion: true, min_score: 85 },
			course_id: courses[0]._id,
			is_published: true,
			created_at: now,
		});
		await ctx.db.insert('badges', {
			name: 'RAG Architecture Specialist',
			slug: 'rag-architecture-specialist',
			description: 'Demonstrated mastery of retrieval-augmented generation',
			type: 'course',
			criteria: { course_completion: true, min_score: 90 },
			course_id: courses[2]._id,
			is_published: true,
			created_at: now,
		});
		await ctx.db.insert('badges', {
			name: 'Perfect Assessment Score',
			slug: 'perfect-assessment-score',
			description: 'Achieved 100% on any assessment',
			type: 'assessment',
			criteria: { perfect_score: true },
			is_published: true,
			created_at: now,
		});
		await ctx.db.insert('badges', {
			name: '30-Day Learning Streak',
			slug: 'thirty-day-streak',
			description: 'Maintained a 30-day consecutive learning streak',
			type: 'streak',
			criteria: { streak_days: 30 },
			is_published: true,
			created_at: now,
		});

		// Milestones
		await ctx.db.insert('milestones', {
			name: 'First Course Completed',
			slug: 'first-course-completed',
			description: 'Completed your first course on EduSafe.Space',
			criteria: { courses_completed: 1 },
			is_published: true,
			created_at: now,
		});
		await ctx.db.insert('milestones', {
			name: 'First Certification Earned',
			slug: 'first-certification-earned',
			description: 'Earned your first professional certification',
			criteria: { certifications_earned: 1 },
			is_published: true,
			created_at: now,
		});
		await ctx.db.insert('milestones', {
			name: '5 Courses Completed',
			slug: 'five-courses-completed',
			description: 'Completed five courses on the platform',
			criteria: { courses_completed: 5 },
			is_published: true,
			created_at: now,
		});

		// Blog Posts
		await ctx.db.insert('blog_posts', {
			title: 'Why AI Agents Are the Next Frontier in Enterprise Automation',
			slug: 'ai-agents-enterprise-automation',
			content: 'Enterprise automation has evolved from simple RPA bots to autonomous AI agents that perceive, reason, and act.',
			excerpt: 'Explore how autonomous AI agents are transforming enterprise automation.',
			tags: ['ai-agents', 'enterprise', 'automation'],
			author_id: user._id,
			published: true,
			published_at: now - 86400000 * 3,
			created_at: now - 86400000 * 3,
			updated_at: now - 86400000 * 3,
		});
		await ctx.db.insert('blog_posts', {
			title: 'RAG vs Fine-Tuning: When to Use Each Approach',
			slug: 'rag-vs-fine-tuning',
			content: 'One of the most common questions is whether to use RAG or fine-tuning. This guide breaks down the decision framework.',
			excerpt: 'A practical guide to choosing between RAG and fine-tuning.',
			tags: ['rag', 'fine-tuning', 'llm'],
			author_id: user._id,
			published: true,
			published_at: now - 86400000 * 7,
			created_at: now - 86400000 * 7,
			updated_at: now - 86400000 * 7,
		});

		// Resources
		await ctx.db.insert('resources', {
			title: 'Agentic AI Design Patterns — Reference Guide',
			description: 'A comprehensive reference of agentic AI design patterns including reflection, tool use, and multi-agent collaboration.',
			type: 'pdf',
			url: '',
			course_id: courses[0]._id,
			created_by: user._id,
			published: true,
			created_at: now,
			updated_at: now,
		});
		await ctx.db.insert('resources', {
			title: 'Prompt Engineering Cheat Sheet',
			description: 'Quick reference for effective prompt engineering techniques.',
			type: 'pdf',
			url: '',
			created_by: user._id,
			published: true,
			created_at: now,
			updated_at: now,
		});

		// Space Manifests
		const spaces = [
			{ route: '/courses', space_id: 'catalog', label: 'Course Catalog', agent_role: 'Course advisor — help students find the right course', actions: ['browse', 'search'], skills: ['course-guide'] },
			{ route: '/course/[id]', space_id: 'course-detail', label: 'Course Detail', agent_role: 'Enrollment guide — explain courses and help enroll', actions: ['enroll', 'view'], skills: ['enrollment-helper'] },
			{ route: '/learn/[id]', space_id: 'lesson', label: 'Lesson Viewer', agent_role: 'AI tutor — help students understand lesson material', actions: ['guide', 'explain', 'quiz'], skills: ['lesson-tutor'] },
			{ route: '/learn/[id]/sim/[runId]', space_id: 'simulation', label: 'Simulation', agent_role: 'Simulation coach — guide through decision scenarios', actions: ['simulate'], skills: ['simulation-runner'] },
			{ route: '/community', space_id: 'discussion', label: 'Community', agent_role: 'Community moderator — facilitate discussions', actions: ['post', 'comment'], skills: ['discussion-helper'] },
			{ route: '/profile', space_id: 'profile', label: 'Profile', agent_role: 'Progress coach — track and encourage learning', actions: ['view', 'edit'], skills: ['progress-coach'] },
			{ route: '/admin/courses/[id]', space_id: 'admin-edit', label: 'Course Editor', agent_role: 'Course builder assistant — help create and edit courses', actions: ['edit', 'generate'], skills: ['course-builder'] },
			{ route: '/admin/*', space_id: 'admin', label: 'Admin Panel', agent_role: 'Admin assistant — help manage the platform', actions: ['manage'], skills: ['admin-helper'] },
		];
		for (const s of spaces) {
			await ctx.db.insert('space_manifests', { ...s, created_at: now });
		}

		// Agent Skills
		const nowSkills = Date.now();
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
			await ctx.db.insert('agent_skills', { ...s, course_id: undefined, content: s.content, created_at: nowSkills, updated_at: nowSkills });
		}

		return { ok: true, message: 'Certifications, badges, milestones, blog, resources, spaces seeded' };
	},
});
