import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';

export default defineSchema({

	// ─── AUTH / USERS ────────────────────────────────────────
	users: defineTable({
		email: v.string(),
		name: v.string(),
		role: v.union(v.literal('student'), v.literal('instructor'), v.literal('admin')),
		auth_provider: v.optional(v.string()),

		avatar_url: v.optional(v.string()),
		locale: v.union(v.literal('en'), v.literal('ar')),
		password_hash: v.optional(v.string()),
		salt: v.optional(v.string()),

		// Extended profile (MVP)
		profession: v.optional(v.string()),
		job_title: v.optional(v.string()),
		organization_id: v.optional(v.id('organizations')),
		industry: v.optional(v.string()),
		phone: v.optional(v.string()),

		// Notification preferences (MVP)
		notif_email: v.optional(v.boolean()),
		notif_push: v.optional(v.boolean()),

		// Email verification
		email_verified: v.optional(v.boolean()),
		verification_token: v.optional(v.string()),
		verification_token_expires: v.optional(v.number()),

		// Password reset
		reset_token: v.optional(v.string()),
		reset_token_expires: v.optional(v.number()),

		created_at: v.number(),
		updated_at: v.number(),
	}).index('by_email', ['email']),

	// ─── ORGANIZATIONS (MVP) ────────────────────────────────
	organizations: defineTable({
		name: v.string(),
		slug: v.string(),
		type: v.union(v.literal('school'), v.literal('business'), v.literal('institute'), v.literal('other')),
		domain: v.optional(v.string()),
		logo_url: v.optional(v.string()),
		website: v.optional(v.string()),
		description: v.optional(v.string()),
		status: v.union(v.literal('active'), v.literal('inactive')),
		created_at: v.number(),
		updated_at: v.number(),
	}).index('by_slug', ['slug']),

	// ─── COURSES ─────────────────────────────────────────────
	courses: defineTable({
		title: v.string(),
		slug: v.string(),
		description: v.string(),
		track: v.union(v.literal('engineering'), v.literal('pedagogy'), v.literal('document')),
		format: v.union(v.literal('b2c'), v.literal('b2b')),

		// Premium vs free
		course_type: v.optional(v.union(v.literal('free'), v.literal('premium'))),

		price_mad: v.optional(v.number()),
		price_eur: v.optional(v.number()),
		max_students: v.optional(v.number()),

		status: v.union(v.literal('draft'), v.literal('published'), v.literal('archived')),
		language: v.union(v.literal('en'), v.literal('ar')),
		created_by: v.id('users'),

		// Post-MVP: campaign map position
		map_position: v.optional(v.object({ x: v.number(), y: v.number(), region: v.string() })),
		prerequisites: v.optional(v.array(v.id('courses'))),

		created_at: v.number(),
		updated_at: v.number(),
	}).index('by_slug', ['slug']),

	// ─── MODULES ─────────────────────────────────────────────
	modules: defineTable({
		course_id: v.id('courses'),
		title: v.string(),
		description: v.string(),
		order: v.number(),
		estimated_hours: v.optional(v.number()),
		checkpoint_lesson_id: v.optional(v.id('lessons')),
		created_at: v.number(),
		updated_at: v.number(),
	}).index('by_course', ['course_id', 'order']),

	// ─── LESSONS ─────────────────────────────────────────────
	lessons: defineTable({
		module_id: v.id('modules'),
		title: v.string(),
		description: v.string(),
		order: v.number(),
		content_type: v.union(
			v.literal('text'), v.literal('video'), v.literal('slides'),
			v.literal('quiz'), v.literal('simulation')
		),
		content: v.optional(v.string()),
		media_urls: v.optional(v.array(v.string())),
		duration_minutes: v.optional(v.number()),
		agent_instructions: v.optional(v.string()),
		created_at: v.number(),
		updated_at: v.number(),
	}).index('by_module', ['module_id', 'order']),

	// ─── SIMULATION SCENARIOS ────────────────────────────────
	simulation_scenarios: defineTable({
		course_id: v.id('courses'),
		lesson_id: v.optional(v.id('lessons')),
		title: v.string(), description: v.string(), context: v.string(),
		decision_tree: v.any(), success_criteria: v.string(),
		max_steps: v.number(), debrief_template: v.optional(v.string()),
		status: v.union(v.literal('draft'), v.literal('ready')),
		created_at: v.number(), updated_at: v.number(),
	}).index('by_course', ['course_id']),

	// ─── AGENT CONFIGS ───────────────────────────────────────
	agent_configs: defineTable({
		course_id: v.id('courses'),
		system_prompt: v.string(),
		tone: v.union(v.literal('formal'), v.literal('friendly'), v.literal('encouraging'), v.literal('challenging')),
		style: v.union(v.literal('socratic'), v.literal('direct'), v.literal('example-first')),
		proactivity: v.union(v.literal('passive'), v.literal('responsive'), v.literal('proactive')),
		knowledge_boundaries: v.array(v.string()),
		simulation_defaults: v.optional(v.any()),
		created_at: v.number(), updated_at: v.number(),
	}).index('by_course', ['course_id']),

	// ─── ENROLLMENTS ─────────────────────────────────────────
	enrollments: defineTable({
		user_id: v.id('users'), course_id: v.id('courses'),
		status: v.union(v.literal('active'), v.literal('completed'), v.literal('cancelled')),
		progress_percent: v.number(),
		current_module_id: v.optional(v.id('modules')),
		current_lesson_id: v.optional(v.id('lessons')),
		started_at: v.number(), completed_at: v.optional(v.number()),
		certificate_id: v.optional(v.id('certificates')),
		created_at: v.number(),
	}).index('by_user', ['user_id']).index('by_course', ['course_id']),

	// ─── AGENT INSTANCES ─────────────────────────────────────
	agent_instances: defineTable({
		enrollment_id: v.optional(v.id('enrollments')), course_id: v.optional(v.id('courses')), user_id: v.id('users'),
		is_global: v.optional(v.boolean()),
		config_snapshot: v.any(),
		state: v.union(v.literal('active'), v.literal('archived')),
		session_context: v.optional(v.any()),
		created_at: v.number(), last_active_at: v.number(),
	}).index('by_enrollment', ['enrollment_id']),

	// ─── AGENT MESSAGES ──────────────────────────────────────
	agent_messages: defineTable({
		agent_instance_id: v.id('agent_instances'), enrollment_id: v.optional(v.id('enrollments')),
		role: v.union(v.literal('agent'), v.literal('student'), v.literal('system'), v.literal('tool')),
		content: v.string(), metadata: v.optional(v.any()), created_at: v.number(),
	}).index('by_instance', ['agent_instance_id', 'created_at']),

	// ─── USER CHAT SESSIONS ──────────────────────────────────
	user_chat_sessions: defineTable({
		user_id: v.id('users'),
		title: v.string(),
		message_count: v.number(),
		first_message_at: v.number(),
		last_message_at: v.number(),
		summary: v.optional(v.string()),
		messages: v.array(v.object({
			role: v.union(v.literal('agent'), v.literal('student'), v.literal('system'), v.literal('tool')),
			content: v.string(),
			created_at: v.number(),
		})),
		created_at: v.number(),
		updated_at: v.number(),
	}).index('by_user', ['user_id', 'last_message_at']),

	// ─── SIMULATION RUNS ─────────────────────────────────────
	simulation_runs: defineTable({
		enrollment_id: v.id('enrollments'), simulation_scenario_id: v.id('simulation_scenarios'),
		status: v.union(v.literal('in_progress'), v.literal('completed'), v.literal('abandoned')),
		decisions: v.any(), score: v.number(), max_score: v.number(),
		step_count: v.number(), started_at: v.number(), completed_at: v.optional(v.number()),
	}).index('by_enrollment', ['enrollment_id']),

	// ─── ASSESSMENTS ─────────────────────────────────────────
	assessments: defineTable({
		enrollment_id: v.id('enrollments'), lesson_id: v.id('lessons'),
		type: v.union(v.literal('quiz'), v.literal('project'), v.literal('final')),
		score: v.number(), max_score: v.number(),
		answers: v.optional(v.any()), graded: v.boolean(),
		feedback: v.optional(v.string()), created_at: v.number(),
	}).index('by_enrollment', ['enrollment_id']),

	// ─── CERTIFICATES ────────────────────────────────────────
	certificates: defineTable({
		enrollment_id: v.id('enrollments'), user_id: v.id('users'), course_id: v.id('courses'),
		issued_at: v.number(), expiry: v.optional(v.number()),
		certificate_url: v.optional(v.string()), verification_code: v.string(),
		// Post-MVP: link to certification track
		certification_track_id: v.optional(v.id('certification_tracks')),
	}).index('by_user', ['user_id']).index('by_code', ['verification_code']),

	// ─── REVIEWS ─────────────────────────────────────────────
	reviews: defineTable({
		user_id: v.id('users'), course_id: v.id('courses'),
		rating: v.number(), content: v.optional(v.string()),
		is_verified: v.boolean(), created_at: v.number(),
	}).index('by_course', ['course_id']),

	// ─── SESSIONS (lectures) ─────────────────────────────────
	sessions: defineTable({
		course_id: v.id('courses'), date: v.number(),
		type: v.union(v.literal('online'), v.literal('in_person')),
		location: v.optional(v.string()), instructor_id: v.id('users'),
		start_time: v.number(), end_time: v.number(),
		meeting_url: v.optional(v.string()),
		attendance: v.optional(v.array(v.id('users'))),
		created_at: v.number(), updated_at: v.number(),
	}).index('by_course', ['course_id']),

	// ─── COMMUNITY: GROUPS ───────────────────────────────────
	groups: defineTable({
		name: v.string(), slug: v.string(), description: v.string(),
		cover_url: v.optional(v.string()), icon_url: v.optional(v.string()),
		type: v.union(v.literal('public'), v.literal('private'), v.literal('course')),
		course_id: v.optional(v.id('courses')),
		created_by: v.id('users'), member_count: v.number(),
		created_at: v.number(), updated_at: v.number(),
	}).index('by_slug', ['slug']),

	group_members: defineTable({
		group_id: v.id('groups'), user_id: v.id('users'),
		role: v.union(v.literal('member'), v.literal('moderator'), v.literal('admin')),
		joined_at: v.number(),
	}).index('by_group', ['group_id']).index('by_user', ['user_id']),

	posts: defineTable({
		group_id: v.optional(v.id('groups')), author_id: v.id('users'),
		title: v.string(), content: v.string(), content_type: v.union(
			v.literal('text'), v.literal('announcement'), v.literal('question'), v.literal('resource')
		),
		tags: v.optional(v.array(v.string())),
		pinned: v.boolean(), locked: v.boolean(),
		comment_count: v.number(), reaction_count: v.number(),
		created_at: v.number(), updated_at: v.number(),
	}).index('by_group', ['group_id', 'created_at']),

	comments: defineTable({
		post_id: v.id('posts'), author_id: v.id('users'),
		parent_id: v.optional(v.id('comments')),
		content: v.string(), depth: v.number(),
		reaction_count: v.number(), created_at: v.number(),
	}).index('by_post', ['post_id', 'created_at']),

	reactions: defineTable({
		post_id: v.optional(v.id('posts')),
		comment_id: v.optional(v.id('comments')),
		user_id: v.id('users'),
		type: v.string(),
		created_at: v.number(),
	}).index('by_post', ['post_id']).index('by_comment', ['comment_id']),

	discussions: defineTable({
		title: v.string(), course_id: v.optional(v.id('courses')),
		lesson_id: v.optional(v.id('lessons')),
		created_by: v.id('users'), message_count: v.number(),
		created_at: v.number(), updated_at: v.number(),
	}).index('by_course', ['course_id']),

	discussion_messages: defineTable({
		discussion_id: v.id('discussions'), author_id: v.id('users'),
		content: v.string(), created_at: v.number(),
	}).index('by_discussion', ['discussion_id', 'created_at']),

	// ─── EVENTS (MVP — extended) ─────────────────────────────
	events: defineTable({
		group_id: v.optional(v.id('groups')), course_id: v.optional(v.id('courses')),
		title: v.string(), description: v.string(),
		type: v.union(v.literal('live_session'), v.literal('workshop'), v.literal('webinar'), v.literal('social')),
		start_time: v.number(), end_time: v.number(),
		meeting_url: v.optional(v.string()), max_attendees: v.optional(v.number()),
		created_by: v.id('users'),

		// Extended event fields (MVP)
		whatsapp_enabled: v.optional(v.boolean()),
		subscription_form_config: v.optional(v.object({
			ask_name: v.boolean(),
			ask_email: v.boolean(),
			ask_phone: v.boolean(),
			ask_whatsapp: v.boolean(),
			custom_fields: v.optional(v.array(v.string())),
		})),
		qr_enabled: v.optional(v.boolean()),
		price_cents: v.optional(v.number()),
		max_subscriptions: v.optional(v.number()),
		recording_url: v.optional(v.string()),
		cover_image: v.optional(v.string()),

		created_at: v.number(),
	}).index('by_time', ['start_time']),

	// ─── EVENT SUBSCRIPTIONS (MVP) ──────────────────────────
	event_subscriptions: defineTable({
		event_id: v.id('events'),
		user_id: v.id('users'),
		whatsapp_number: v.optional(v.string()),
		verified: v.boolean(),
		checked_in: v.boolean(),
		checked_in_at: v.optional(v.number()),
		qr_code_url: v.optional(v.string()),
		created_at: v.number(),
	}).index('by_event', ['event_id']).index('by_user', ['user_id']),

	// ─── USER KG FAMILIARITY (per-user personal KG) ──────────
	user_kg_familiarity: defineTable({
		user_id: v.id('users'),
		entity_id: v.id('kg_entities'),
		interaction_count: v.number(),
		last_interacted_at: v.number(),
		created_at: v.number(),
	}).index('by_user', ['user_id']).index('by_entity', ['entity_id']).index('by_user_entity', ['user_id', 'entity_id']),

	// ─── KNOWLEDGE GRAPH ────────────────────────────────────
	kg_entities: defineTable({
		course_id: v.optional(v.id('courses')),
		label: v.string(), type: v.string(),
		description: v.optional(v.string()),
		summary: v.optional(v.string()),
		url: v.optional(v.string()),
		metadata: v.optional(v.any()),
		relevance_score: v.optional(v.number()),
		created_at: v.number(),
	}).index('by_course', ['course_id']).index('by_type', ['type']),

	kg_relationships: defineTable({
		source_id: v.id('kg_entities'), target_id: v.id('kg_entities'),
		relation_type: v.string(),
		label: v.optional(v.string()),
		weight: v.optional(v.number()),
		context: v.optional(v.string()),
		created_at: v.number(),
	}).index('by_source', ['source_id']).index('by_target', ['target_id']),

	kg_discussion_links: defineTable({
		entity_id: v.id('kg_entities'),
		source_type: v.union(v.literal('post'), v.literal('comment'), v.literal('discussion_message')),
		source_id: v.string(),
		context: v.optional(v.string()),
		created_at: v.number(),
	}).index('by_entity', ['entity_id']),

	// ─── LIVE CLASSROOM (MVP) ───────────────────────────────
	live_sessions: defineTable({
		course_id: v.id('courses'), instructor_id: v.id('users'),
		title: v.string(), status: v.union(v.literal('scheduled'), v.literal('live'), v.literal('ended')),
		canvas_state: v.optional(v.any()),
		agent_active: v.boolean(),
		started_at: v.optional(v.number()), ended_at: v.optional(v.number()),
		created_at: v.number(),
	}).index('by_course', ['course_id']),

	live_session_participants: defineTable({
		session_id: v.id('live_sessions'), user_id: v.id('users'),
		role: v.union(v.literal('instructor'), v.literal('student'), v.literal('agent')),
		joined_at: v.number(), left_at: v.optional(v.number()),
	}).index('by_session', ['session_id']),

	live_canvas_snapshots: defineTable({
		session_id: v.id('live_sessions'),
		canvas_data: v.any(),
		created_at: v.number(),
	}).index('by_session', ['session_id', 'created_at']),

	global_knowledge_graph: defineTable({
		course_id: v.optional(v.id('courses')),
		entity_id: v.id('kg_entities'),
		global_relevance: v.number(),
		last_synced: v.number(),
	}).index('by_entity', ['entity_id']),

	// ─── CERTIFICATION TRACKS (MVP) ─────────────────────────
	certification_tracks: defineTable({
		title: v.string(),
		slug: v.string(),
		description: v.string(),
		icon_url: v.optional(v.string()),
		required_courses: v.array(v.id('courses')),
		elective_courses: v.optional(v.array(v.id('courses'))),
		min_score_percentage: v.number(),
		requires_capstone: v.boolean(),
		capstone_lesson_id: v.optional(v.id('lessons')),
		cpe_credits: v.optional(v.number()),
		is_published: v.boolean(),
		created_at: v.number(),
		updated_at: v.number(),
	}).index('by_slug', ['slug']),

	user_certification_tracks: defineTable({
		user_id: v.id('users'),
		track_id: v.id('certification_tracks'),
		status: v.union(v.literal('in_progress'), v.literal('earned'), v.literal('expired')),
		progress_percentage: v.number(),
		courses_completed: v.array(v.id('courses')),
		capstone_passed: v.boolean(),
		earned_at: v.optional(v.number()),
		certificate_id: v.optional(v.id('certificates')),
		created_at: v.number(),
		updated_at: v.number(),
	}).index('by_user', ['user_id']).index('by_track', ['track_id']),

	// ─── BADGES (MVP) ───────────────────────────────────────
	badges: defineTable({
		name: v.string(),
		slug: v.string(),
		description: v.string(),
		icon_url: v.optional(v.string()),
		type: v.union(v.literal('course'), v.literal('module'), v.literal('assessment'), v.literal('streak'), v.literal('community'), v.literal('certification')),
		criteria: v.any(),
		course_id: v.optional(v.id('courses')),
		certification_track_id: v.optional(v.id('certification_tracks')),
		is_published: v.boolean(),
		created_at: v.number(),
	}).index('by_slug', ['slug']),

	user_badges: defineTable({
		user_id: v.id('users'),
		badge_id: v.id('badges'),
		progress: v.optional(v.any()),
		earned_at: v.optional(v.number()),
		created_at: v.number(),
	}).index('by_user', ['user_id']).index('by_badge', ['badge_id']),

	// ─── MILESTONES (MVP) ───────────────────────────────────
	milestones: defineTable({
		name: v.string(),
		slug: v.string(),
		description: v.string(),
		icon_url: v.optional(v.string()),
		criteria: v.any(),
		is_published: v.boolean(),
		created_at: v.number(),
	}).index('by_slug', ['slug']),

	user_milestones: defineTable({
		user_id: v.id('users'),
		milestone_id: v.id('milestones'),
		earned_at: v.optional(v.number()),
		created_at: v.number(),
	}).index('by_user', ['user_id']).index('by_milestone', ['milestone_id']),

	// ─── BLOG POSTS (MVP) ───────────────────────────────────
	blog_posts: defineTable({
		title: v.string(),
		slug: v.string(),
		content: v.string(),
		excerpt: v.optional(v.string()),
		cover_image: v.optional(v.string()),
		tags: v.optional(v.array(v.string())),
		author_id: v.id('users'),
		published: v.boolean(),
		published_at: v.optional(v.number()),
		created_at: v.number(),
		updated_at: v.number(),
	}).index('by_slug', ['slug']).index('by_published', ['published', 'published_at']),

	// ─── RESOURCES (MVP) ────────────────────────────────────
	resources: defineTable({
		title: v.string(),
		description: v.optional(v.string()),
		type: v.union(v.literal('article'), v.literal('pdf'), v.literal('video'), v.literal('link'), v.literal('file')),
		url: v.optional(v.string()),
		file_storage_id: v.optional(v.string()),
		tags: v.optional(v.array(v.string())),
		course_id: v.optional(v.id('courses')),
		created_by: v.id('users'),
		published: v.boolean(),
		created_at: v.number(),
		updated_at: v.number(),
	}).index('by_course', ['course_id']),

	// ─── NOTIFICATIONS (MVP) ────────────────────────────────
	notifications: defineTable({
		user_id: v.id('users'),
		type: v.union(v.literal('email'), v.literal('push')),
		title: v.string(),
		body: v.string(),
		data: v.optional(v.any()),
		read: v.boolean(),
		sent: v.boolean(),
		sent_at: v.optional(v.number()),
		created_at: v.number(),
	}).index('by_user', ['user_id', 'created_at']),

	notification_prefs: defineTable({
		user_id: v.id('users'),
		email_enabled: v.boolean(),
		push_enabled: v.boolean(),
		push_subscription: v.optional(v.any()),
		created_at: v.number(),
		updated_at: v.number(),
	}).index('by_user', ['user_id']),

	// ─── AGENT SKILLS (MVP) ─────────────────────────────────
	agent_skills: defineTable({
		skill_id: v.string(),
		course_id: v.optional(v.id('courses')),
		role: v.union(v.literal('student'), v.literal('admin'), v.literal('both')),
		when_condition: v.string(),
		content: v.string(),
		version: v.number(),
		created_at: v.number(),
		updated_at: v.number(),
	}).index('by_role_route', ['role', 'when_condition']),

	// ─── SPACE MANIFESTS (MVP) ──────────────────────────────
	space_manifests: defineTable({
		route: v.string(),
		space_id: v.string(),
		label: v.string(),
		agent_role: v.optional(v.string()),
		actions: v.array(v.string()),
		skills: v.array(v.string()),
		constraints: v.optional(v.array(v.string())),
		created_at: v.number(),
	}),

	// ─── RATE LIMITS (MVP) ──────────────────────────────────
	rate_limits: defineTable({
		user_id: v.id('users'),
		action_type: v.union(v.literal('chat'), v.literal('simulation'), v.literal('generation'), v.literal('auth')),
		timestamps: v.array(v.number()),
		created_at: v.number(),
	}).index('by_user_action', ['user_id', 'action_type']),

	// ─── AUDIT LOG (MVP) ────────────────────────────────────
	audit_log: defineTable({
		user_id: v.optional(v.id('users')),
		action_type: v.string(),
		target_id: v.optional(v.string()),
		target_type: v.optional(v.string()),
		llm_provider: v.optional(v.string()),
		model_used: v.optional(v.string()),
		prompt_length: v.optional(v.number()),
		response_length: v.optional(v.number()),
		latency_ms: v.optional(v.number()),
		token_count: v.optional(v.number()),
		success: v.boolean(),
		error_message: v.optional(v.string()),
		created_at: v.number(),
	}).index('by_user', ['user_id']).index('by_action', ['action_type']),

	// ─── PLATFORM CONFIG ─────────────────────────────────────
	platform_config: defineTable({
		provider: v.union(v.literal('openrouter'), v.literal('nvidia')),
		nvidia_model: v.optional(v.string()),
		openrouter_model: v.optional(v.string()),
		default_tone: v.optional(v.union(v.literal('formal'), v.literal('friendly'), v.literal('encouraging'), v.literal('challenging'))),
		default_style: v.optional(v.union(v.literal('socratic'), v.literal('direct'), v.literal('example-first'))),
		default_proactivity: v.optional(v.union(v.literal('passive'), v.literal('responsive'), v.literal('proactive'))),
		default_knowledge_boundaries: v.optional(v.array(v.string())),
		updated_by: v.optional(v.id('users')),
		updated_at: v.number(),
	}),

	// ─── CONSULTATIONS ────────────────────────────────────────
	consultations: defineTable({
		name: v.string(),
		email: v.string(),
		phone: v.optional(v.string()),
		company: v.optional(v.string()),
		services: v.array(v.string()),
		message: v.optional(v.string()),
		notes: v.optional(v.string()),
		status: v.union(v.literal('new'), v.literal('contacted'), v.literal('closed')),
		created_at: v.number(),
		updated_at: v.number(),
	}).index('by_status', ['status']),

	// ─── POST-MVP STUBS (defined, populated later) ──────────

	// Knowledge credits / currency (post-MVP)
	user_currencies: defineTable({
		user_id: v.id('users'),
		currency_slug: v.string(),
		balance: v.number(),
		lifetime_earned: v.number(),
		updated_at: v.number(),
	}).index('by_user', ['user_id']),

	// Leaderboard entries (post-MVP)
	leaderboards: defineTable({
		name: v.string(),
		slug: v.string(),
		scope: v.union(v.literal('course'), v.literal('global'), v.literal('organization')),
		course_id: v.optional(v.id('courses')),
		organization_id: v.optional(v.id('organizations')),
		entries: v.any(),
		updated_at: v.number(),
	}),

	// Student workspace / canvas (post-MVP)
	student_spaces: defineTable({
		user_id: v.id('users'),
		space_data: v.any(),
		created_at: v.number(),
		updated_at: v.number(),
	}).index('by_user', ['user_id']),

	// Multi-agent classroom scenes (post-MVP)
	openmaic_classrooms: defineTable({
		course_id: v.id('courses'),
		generation_job_id: v.optional(v.string()),
		status: v.union(v.literal('pending'), v.literal('generating'), v.literal('ready'), v.literal('failed')),
		scenes: v.optional(v.any()),
		media_refs: v.optional(v.any()),
		error_message: v.optional(v.string()),
		created_at: v.number(),
		updated_at: v.number(),
	}).index('by_course', ['course_id']),

	openmaic_scenes: defineTable({
		classroom_id: v.id('openmaic_classrooms'),
		course_id: v.id('courses'),
		scene_order: v.number(),
		scene_type: v.union(v.literal('slide'), v.literal('quiz'), v.literal('interactive'), v.literal('pbl')),
		title: v.string(),
		content: v.any(),
		actions: v.any(),
		created_at: v.number(),
	}).index('by_classroom', ['classroom_id', 'scene_order']),
});
