import { mutation } from './_generated/server';
import { v } from 'convex/values';

const DEMO_EMAIL = 'demo@edusafe.space';
const DEMO_NAME = 'Demo User';

export const seed = mutation({
	handler: async (ctx) => {
		const existing = await ctx.db
			.query('users')
			.withIndex('by_email', (q) => q.eq('email', DEMO_EMAIL))
			.unique();
		if (existing) return { ok: true, message: 'Already seeded' };

		const now = Date.now();

		// ─── ORGANIZATIONS ─────────────────────────────────────
		const orgId = await ctx.db.insert('organizations', {
			name: 'EduSafe.Space Learning',
			slug: 'optimatlas-learning',
			type: 'institute',
			description: 'AI-powered simulation training platform',
			status: 'active',
			created_at: now,
			updated_at: now,
		});

		// ─── USER ──────────────────────────────────────────────
		const userId = await ctx.db.insert('users', {
			email: DEMO_EMAIL,
			name: DEMO_NAME,
			role: 'student',
			locale: 'en',
			profession: 'AI Engineer',
			job_title: 'Machine Learning Engineer',
			organization_id: orgId,
			industry: 'technology',
			phone: '+212600000000',
			notif_email: true,
			notif_push: true,
			email_verified: true,
			created_at: now,
			updated_at: now,
		});

		// ─── COURSES ───────────────────────────────────────────
		const c1Id = await ctx.db.insert('courses', {
			title: 'Agentic AI Engineering',
			slug: 'agentic-ai-engineering',
			description: 'Build autonomous AI agents using n8n, LangChain, and vector databases. Design workflows that perceive, reason, and act — from simple chatbots to multi-agent swarms that coordinate like teams.',
			track: 'engineering',
			format: 'b2c',
			course_type: 'premium',
			status: 'published',
			language: 'en',
			created_by: userId,
			created_at: now,
			updated_at: now,
		});

		const c2Id = await ctx.db.insert('courses', {
			title: 'Pedagogy for AI-Assisted Learning',
			slug: 'pedagogy-ai-assisted-learning',
			description: 'Design learning experiences that pair human teaching with AI tutoring. Covers curriculum design, prompt-based assessment, adaptive feedback loops, and ethical considerations for AI in education.',
			track: 'pedagogy',
			format: 'b2c',
			course_type: 'premium',
			status: 'published',
			language: 'en',
			created_by: userId,
			created_at: now,
			updated_at: now,
		});

		const c3Id = await ctx.db.insert('courses', {
			title: 'Document Intelligence & RAG',
			slug: 'document-intelligence-rag',
			description: 'Master Retrieval-Augmented Generation pipelines. Process documents at scale, build vector search indexes, and create QA systems that cite sources and handle complex multi-document queries.',
			track: 'document',
			format: 'b2c',
			course_type: 'premium',
			status: 'published',
			language: 'en',
			created_by: userId,
			created_at: now,
			updated_at: now,
		});

		// ─── CERTIFICATION TRACKS ──────────────────────────────
		const track1Id = await ctx.db.insert('certification_tracks', {
			title: 'Certified AI Engineer',
			slug: 'certified-ai-engineer',
			description: 'Master autonomous AI agents, multi-agent systems, and production deployment. Earn a professional certification recognized by the AI industry.',
			required_courses: [c1Id],
			elective_courses: [c2Id, c3Id],
			min_score_percentage: 80,
			requires_capstone: true,
			cpe_credits: 40,
			is_published: true,
			created_at: now,
			updated_at: now,
		});

		const track2Id = await ctx.db.insert('certification_tracks', {
			title: 'AI Pedagogy Specialist',
			slug: 'ai-pedagogy-specialist',
			description: 'Design AI-powered learning experiences. Combines instructional design with practical AI tutoring system development.',
			required_courses: [c2Id],
			elective_courses: [c1Id],
			min_score_percentage: 80,
			requires_capstone: true,
			cpe_credits: 30,
			is_published: true,
			created_at: now,
			updated_at: now,
		});

		const track3Id = await ctx.db.insert('certification_tracks', {
			title: 'Document Intelligence Analyst',
			slug: 'document-intelligence-analyst',
			description: 'Build production RAG systems. Master document processing, vector search, and multi-document QA pipelines.',
			required_courses: [c3Id],
			elective_courses: [c1Id],
			min_score_percentage: 80,
			requires_capstone: true,
			cpe_credits: 35,
			is_published: true,
			created_at: now,
			updated_at: now,
		});

		// ─── BADGES ────────────────────────────────────────────
		const b1Id = await ctx.db.insert('badges', {
			name: 'Agent Fundamentals',
			slug: 'agent-fundamentals',
			description: 'Completed the Agent Fundamentals module with 85%+ score',
			type: 'module',
			criteria: { module_completion: true, min_score: 85 },
			course_id: c1Id,
			is_published: true,
			created_at: now,
		});

		const b2Id = await ctx.db.insert('badges', {
			name: 'RAG Architecture Specialist',
			slug: 'rag-architecture-specialist',
			description: 'Demonstrated mastery of retrieval-augmented generation pipelines',
			type: 'course',
			criteria: { course_completion: true, min_score: 90 },
			course_id: c3Id,
			is_published: true,
			created_at: now,
		});

		const b3Id = await ctx.db.insert('badges', {
			name: 'Perfect Assessment Score',
			slug: 'perfect-assessment-score',
			description: 'Achieved 100% on any assessment',
			type: 'assessment',
			criteria: { perfect_score: true },
			is_published: true,
			created_at: now,
		});

		const b4Id = await ctx.db.insert('badges', {
			name: '30-Day Learning Streak',
			slug: 'thirty-day-streak',
			description: 'Maintained a 30-day consecutive learning streak',
			type: 'streak',
			criteria: { streak_days: 30 },
			is_published: true,
			created_at: now,
		});

		// ─── MILESTONES ────────────────────────────────────────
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

		// ─── MODULES + LESSONS ─────────────────────────────────
		async function seedModule(
			courseId: typeof c1Id,
			title: string,
			description: string,
			lessons: Array<{ title: string; description: string; content_type: string; duration_minutes: number }>,
		) {
			const moduleId = await ctx.db.insert('modules', {
				course_id: courseId,
				title,
				description,
				order: 0,
				created_at: now,
				updated_at: now,
			});
			for (let i = 0; i < lessons.length; i++) {
				const l = lessons[i];
				await ctx.db.insert('lessons', {
					module_id: moduleId,
					title: l.title,
					description: l.description,
					order: i,
					content_type: l.content_type as 'text' | 'video' | 'slides' | 'quiz' | 'simulation',
					duration_minutes: l.duration_minutes,
					created_at: now,
					updated_at: now,
				});
			}
			return moduleId;
		}

		// Course 1 modules
		await seedModule(c1Id, 'Agent Fundamentals', 'Core concepts of agentic systems', [
			{ title: 'What Are AI Agents?', description: 'Introduction to agentic systems', content_type: 'video', duration_minutes: 8 },
			{ title: 'Agent Architectures', description: 'Different architectural patterns', content_type: 'text', duration_minutes: 12 },
			{ title: 'Tools & APIs', description: 'Building blocks for agents', content_type: 'video', duration_minutes: 10 },
			{ title: 'Building Your First Agent', description: 'Hands-on agent construction', content_type: 'simulation', duration_minutes: 20 },
		]);
		await seedModule(c1Id, 'Multi-Agent Systems', 'Coordinating multiple agents', [
			{ title: 'Agent Communication', description: 'How agents talk to each other', content_type: 'text', duration_minutes: 10 },
			{ title: 'Task Decomposition', description: 'Breaking down complex tasks', content_type: 'video', duration_minutes: 12 },
			{ title: 'n8n Workflow Design', description: 'Visual workflow orchestration', content_type: 'simulation', duration_minutes: 25 },
			{ title: 'Error Recovery Patterns', description: 'Handling failures gracefully', content_type: 'text', duration_minutes: 15 },
		]);
		await seedModule(c1Id, 'Production Deployment', 'Ship agents to production', [
			{ title: 'Monitoring & Observability', description: 'Keeping agents healthy', content_type: 'video', duration_minutes: 10 },
			{ title: 'Rate Limiting & Cost Control', description: 'Managing API costs', content_type: 'text', duration_minutes: 12 },
			{ title: 'Security & Guardrails', description: 'Safe agent operation', content_type: 'text', duration_minutes: 15 },
			{ title: 'Final Project: Deploy an Agent', description: 'End-to-end deployment', content_type: 'simulation', duration_minutes: 45 },
		]);

		// Course 2 modules
		await seedModule(c2Id, 'Foundations', 'Core teaching principles', [
			{ title: 'How Students Learn with AI', description: 'Learning science meets AI', content_type: 'text', duration_minutes: 10 },
			{ title: 'Curriculum Design for Adaptive Learning', description: 'Building adaptive curricula', content_type: 'video', duration_minutes: 15 },
			{ title: 'Prompt-Based Assessment', description: 'Assessing with AI prompts', content_type: 'text', duration_minutes: 12 },
		]);
		await seedModule(c2Id, 'Building AI Tutors', 'Design AI tutors that actually teach', [
			{ title: 'Tutor Personas & Voice', description: 'Crafting tutor personalities', content_type: 'video', duration_minutes: 8 },
			{ title: 'Feedback Loop Design', description: 'Effective feedback systems', content_type: 'text', duration_minutes: 14 },
			{ title: 'Building a Lesson with AI Scaffolding', description: 'Hands-on lesson building', content_type: 'simulation', duration_minutes: 30 },
		]);

		// Course 3 modules
		await seedModule(c3Id, 'Document Processing', 'Ingest and prepare documents', [
			{ title: 'Document Parsing Strategies', description: 'Extracting text from documents', content_type: 'text', duration_minutes: 12 },
			{ title: 'Chunking & Embedding', description: 'Preparing content for search', content_type: 'video', duration_minutes: 15 },
			{ title: 'Building a Vector Index', description: 'Creating searchable indexes', content_type: 'simulation', duration_minutes: 20 },
		]);
		await seedModule(c3Id, 'RAG Pipelines', 'Build retrieval and generation pipelines', [
			{ title: 'Retrieval Strategies', description: 'Different retrieval approaches', content_type: 'text', duration_minutes: 10 },
			{ title: 'Hybrid Search (Vector + Keyword)', description: 'Combining search methods', content_type: 'video', duration_minutes: 14 },
			{ title: 'Citation & Source Attribution', description: 'Proper source handling', content_type: 'text', duration_minutes: 12 },
			{ title: 'Multi-Document QA', description: 'Answering across documents', content_type: 'simulation', duration_minutes: 25 },
		]);

		// ─── COMMUNITY ─────────────────────────────────────────
		const groupId = await ctx.db.insert('groups', {
			name: 'EduSafe.Space Community',
			slug: 'optimatlas-community',
			description: 'General community for EduSafe.Space learners',
			type: 'public',
			created_by: userId,
			member_count: 1,
			created_at: now,
			updated_at: now,
		});

		await ctx.db.insert('posts', {
			group_id: groupId,
			author_id: userId,
			title: 'Built a multi-agent n8n workflow for customer support — sharing the template',
			content: 'Spent the weekend building a customer support triage system with n8n and Claude. It routes tickets, drafts responses, and escalates to humans. The template is free!',
			content_type: 'resource',
			tags: ['n8n', 'agentic-ai', 'workflows'],
			pinned: true,
			locked: false,
			comment_count: 12,
			reaction_count: 47,
			created_at: now - 86400000 * 2,
			updated_at: now - 86400000 * 2,
		});
		await ctx.db.insert('posts', {
			group_id: groupId,
			author_id: userId,
			title: 'Question: How do you handle hallucinations in RAG pipelines?',
			content: 'Building a document QA system for legal documents. Even with good retrieval, the model occasionally makes up citations. What strategies have you found effective?',
			content_type: 'question',
			tags: ['rag', 'hallucination', 'document-intelligence'],
			pinned: false,
			locked: false,
			comment_count: 23,
			reaction_count: 34,
			created_at: now - 86400000 * 5,
			updated_at: now - 86400000 * 5,
		});

		await ctx.db.insert('posts', {
			group_id: groupId,
			author_id: userId,
			title: 'My experience teaching AI-assisted learning to high school students',
			content: 'Ran a pilot program using EduSafe.Space with 30 high school students. The AI tutor feature was a game-changer for students too shy to ask questions in class.',
			content_type: 'announcement',
			tags: ['pedagogy', 'ai-tutor', 'education'],
			pinned: false,
			locked: false,
			comment_count: 8,
			reaction_count: 29,
			created_at: now - 86400000 * 7,
			updated_at: now - 86400000 * 7,
		});

		await ctx.db.insert('posts', {
			group_id: groupId,
			author_id: userId,
			title: 'Supabase + pgvector: A practical guide for production RAG',
			content: 'Step-by-step guide to setting up Supabase with pgvector for production RAG. Covers indexing strategies, query optimization, and hybrid search.',
			content_type: 'resource',
			tags: ['supabase', 'pgvector', 'rag', 'tutorial'],
			pinned: false,
			locked: false,
			comment_count: 15,
			reaction_count: 52,
			created_at: now - 86400000 * 10,
			updated_at: now - 86400000 * 10,
		});

		// ─── EVENTS ────────────────────────────────────────────
		await ctx.db.insert('events', {
			group_id: groupId,
			title: 'Building Effective AI Tutors — Live Workshop',
			description: 'Hands-on session building AI tutor prompts and feedback loops.',
			type: 'workshop',
			start_time: now + 86400000 * 3,
			end_time: now + 86400000 * 3 + 7200000,
			created_by: userId,
			whatsapp_enabled: true,
			qr_enabled: true,
			max_subscriptions: 50,
			subscription_form_config: {
				ask_name: true,
				ask_email: true,
				ask_phone: true,
				ask_whatsapp: true,
			},
			created_at: now,
		});
		await ctx.db.insert('events', {
			group_id: groupId,
			title: 'RAG Systems: Office Hours with the Team',
			description: "Bring your RAG questions. We'll review pipelines, debug issues, and share patterns.",
			type: 'live_session',
			start_time: now + 86400000 * 10,
			end_time: now + 86400000 * 10 + 3600000,
			created_by: userId,
			meeting_url: 'https://meet.edusafe.space/rag-office-hours',
			created_at: now,
		});

		// ─── BLOG POSTS ───────────────────────────────────────
		await ctx.db.insert('blog_posts', {
			title: 'Why AI Agents Are the Next Frontier in Enterprise Automation',
			slug: 'ai-agents-enterprise-automation',
			content: 'Enterprise automation has evolved from simple RPA bots to autonomous AI agents that perceive, reason, and act. This post explores the architecture, use cases, and deployment patterns that make agentic systems the next logical step in the automation journey.',
			excerpt: 'Explore how autonomous AI agents are transforming enterprise automation beyond traditional RPA.',
			tags: ['ai-agents', 'enterprise', 'automation'],
			author_id: userId,
			published: true,
			published_at: now - 86400000 * 3,
			created_at: now - 86400000 * 3,
			updated_at: now - 86400000 * 3,
		});
		await ctx.db.insert('blog_posts', {
			title: 'RAG vs Fine-Tuning: When to Use Each Approach',
			slug: 'rag-vs-fine-tuning',
			content: 'One of the most common questions we hear is whether to use RAG or fine-tuning for a given use case. The answer depends on data volatility, latency requirements, and the nature of the task. This guide breaks down the decision framework.',
			excerpt: 'A practical guide to choosing between Retrieval-Augmented Generation and fine-tuning for your AI application.',
			tags: ['rag', 'fine-tuning', 'llm'],
			author_id: userId,
			published: true,
			published_at: now - 86400000 * 7,
			created_at: now - 86400000 * 7,
			updated_at: now - 86400000 * 7,
		});

		// ─── RESOURCES ─────────────────────────────────────────
		await ctx.db.insert('resources', {
			title: 'Agentic AI Design Patterns — Reference Guide',
			description: 'A comprehensive reference of agentic AI design patterns including reflection, tool use, planning, and multi-agent collaboration.',
			type: 'pdf',
			url: '',
			course_id: c1Id,
			created_by: userId,
			published: true,
			created_at: now,
			updated_at: now,
		});
		await ctx.db.insert('resources', {
			title: 'Prompt Engineering Cheat Sheet',
			description: 'Quick reference for effective prompt engineering techniques with examples.',
			type: 'pdf',
			url: '',
			created_by: userId,
			published: true,
			created_at: now,
			updated_at: now,
		});

		// ─── ENROLLMENTS ───────────────────────────────────────
		const e1Id = await ctx.db.insert('enrollments', {
			user_id: userId,
			course_id: c1Id,
			status: 'active',
			progress_percent: 42,
			started_at: now - 86400000 * 14,
			created_at: now - 86400000 * 14,
		});
		const e2Id = await ctx.db.insert('enrollments', {
			user_id: userId,
			course_id: c3Id,
			status: 'active',
			progress_percent: 18,
			started_at: now - 86400000 * 7,
			created_at: now - 86400000 * 7,
		});

		// ─── CERTIFICATE ───────────────────────────────────────
		const certId = await ctx.db.insert('certificates', {
			enrollment_id: e1Id,
			user_id: userId,
			course_id: c2Id,
			issued_at: now - 86400000 * 30,
			verification_code: 'CERT-OM-001',
			certificate_url: '',
		});
		await ctx.db.patch(e1Id, { certificate_id: certId });

		// ─── AGENT CONFIGS ─────────────────────────────────────
		await ctx.db.insert('agent_configs', {
			course_id: c1Id,
			system_prompt: 'You are a helpful AI tutor for Agentic AI Engineering. Guide students through building autonomous agents.',
			tone: 'encouraging',
			style: 'socratic',
			proactivity: 'responsive',
			knowledge_boundaries: ['agentic-ai', 'n8n', 'langchain'],
			created_at: now,
			updated_at: now,
		});
		await ctx.db.insert('agent_configs', {
			course_id: c2Id,
			system_prompt: 'You are an AI tutor for Pedagogy. Help educators design effective AI-assisted learning experiences.',
			tone: 'friendly',
			style: 'direct',
			proactivity: 'proactive',
			knowledge_boundaries: ['pedagogy', 'curriculum-design', 'ai-tutoring'],
			created_at: now,
			updated_at: now,
		});
		await ctx.db.insert('agent_configs', {
			course_id: c3Id,
			system_prompt: 'You are an AI tutor for Document Intelligence & RAG. Help students build production retrieval systems.',
			tone: 'challenging',
			style: 'example-first',
			proactivity: 'responsive',
			knowledge_boundaries: ['rag', 'vector-search', 'document-processing'],
			created_at: now,
			updated_at: now,
		});

		// ─── SPACE MANIFESTS ──────────────────────────────────
		const spaces = [
			{ route: '/courses', space_id: 'catalog', label: 'Course Catalog', actions: ['browse', 'search'], skills: ['course-guide'] },
			{ route: '/course/[id]', space_id: 'course-detail', label: 'Course Detail', actions: ['enroll', 'view'], skills: ['enrollment-helper'] },
			{ route: '/learn/[id]', space_id: 'lesson', label: 'Lesson Viewer', actions: ['guide', 'explain', 'quiz'], skills: ['lesson-tutor'] },
			{ route: '/learn/[id]/sim/[runId]', space_id: 'simulation', label: 'Simulation', actions: ['simulate'], skills: ['simulation-runner'] },
			{ route: '/community', space_id: 'discussion', label: 'Community', actions: ['post', 'comment'], skills: ['discussion-helper'] },
			{ route: '/profile', space_id: 'profile', label: 'Profile', actions: ['view', 'edit'], skills: ['progress-coach'] },
			{ route: '/admin/courses/[id]', space_id: 'admin-edit', label: 'Course Editor', actions: ['edit', 'generate'], skills: ['course-builder'] },
			{ route: '/admin/*', space_id: 'admin', label: 'Admin Panel', actions: ['manage'], skills: ['admin-helper'] },
		];
		for (const s of spaces) {
			await ctx.db.insert('space_manifests', { ...s, created_at: now });
		}

		return { ok: true, message: 'Seed complete', userId: userId.toString() };
	},
});

export const getUserId = mutation({
	args: { email: v.string() },
	handler: async (ctx, args) => {
		const user = await ctx.db
			.query('users')
			.withIndex('by_email', (q) => q.eq('email', args.email))
			.unique();
		return user?._id;
	},
});
