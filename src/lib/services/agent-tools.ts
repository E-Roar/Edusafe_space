import { client } from '$lib/convex';
import { api } from '../../../convex/_generated/api';

export interface ToolSchema {
	name: string;
	description: string;
	parameters: Record<string, unknown>;
}

export interface ToolCall {
	id: string;
	name: string;
	arguments: Record<string, unknown>;
}

export const TOOL_DEFINITIONS: ToolSchema[] = [
	{
		name: 'navigate',
		description: 'Navigate the user to a different page. Routes: /courses, /profile, /certificates, /blog, /community, /resources, /events, /graph, /organizations, /learn/[courseId], /course/[courseId].',
		parameters: {
			type: 'object',
			properties: {
				route: { type: 'string', description: 'Route path e.g. /courses, /profile, /learn/[courseId]' },
			},
			required: ['route'],
		},
	},
	{
		name: 'get_lesson_content',
		description: 'Fetch full lesson content to tutor the student on a specific topic.',
		parameters: {
			type: 'object',
			properties: {
				lessonId: { type: 'string', description: 'Lesson ID' },
			},
			required: ['lessonId'],
		},
	},
	{
		name: 'run_simulation_step',
		description: 'Execute a decision in an interactive simulation.',
		parameters: {
			type: 'object',
			properties: {
				runId: { type: 'string', description: 'Simulation run ID' },
				decision: { type: 'string', description: 'User decision' },
			},
			required: ['runId', 'decision'],
		},
	},
	{
		name: 'enroll_course',
		description: 'Enroll the user in a course by course ID.',
		parameters: {
			type: 'object',
			properties: {
				courseId: { type: 'string', description: 'Course ID' },
			},
			required: ['courseId'],
		},
	},
	{
		name: 'search',
		description: 'Search across platform content including courses, blogs, discussions, resources, and certificates. Returns structured results grouped by source.',
		parameters: {
			type: 'object',
			properties: {
				query: { type: 'string', description: 'Search query' },
			},
			required: ['query'],
		},
	},
	{
		name: 'list_courses',
		description: 'List all available courses with titles, descriptions, and level.',
		parameters: {
			type: 'object',
			properties: {
				limit: { type: 'number', description: 'Max results (default 20)' },
			},
		},
	},
	{
		name: 'get_user_certificates',
		description: "Get the current user's earned certificates.",
		parameters: {
			type: 'object',
			properties: {},
		},
	},
	{
		name: 'list_blogs',
		description: 'List blog posts with titles and excerpts.',
		parameters: {
			type: 'object',
			properties: {
				limit: { type: 'number', description: 'Max results (default 10)' },
			},
		},
	},
	{
		name: 'get_resources',
		description: 'List learning resources available on the platform.',
		parameters: {
			type: 'object',
			properties: {
				category: { type: 'string', description: 'Filter by category (optional)' },
			},
		},
	},
	{
		name: 'search_discussions',
		description: 'Search community discussions by keyword.',
		parameters: {
			type: 'object',
			properties: {
				query: { type: 'string', description: 'Search query' },
			},
			required: ['query'],
		},
	},
];

export async function executeTool(tool: ToolCall, context?: { userId?: string; enrollmentId?: string }): Promise<unknown> {
	switch (tool.name) {
		case 'navigate': {
			const route = tool.arguments.route as string;
			return { success: true, message: `Ready to navigate to ${route}`, navigateTo: route };
		}
		case 'get_lesson_content': {
			const lessonId = tool.arguments.lessonId as string;
			const lesson = await client.query(api.queries.lessons.get, { id: lessonId as any });
			if (!lesson) return { error: 'Lesson not found' };
			return { title: lesson.title, content: lesson.content || '', content_type: lesson.content_type };
		}
		case 'run_simulation_step': {
			const runId = tool.arguments.runId as string;
			const decision = tool.arguments.decision as string;
			if (!runId) return { error: 'No simulation run ID provided. Open a simulation first.' };
			const result = await client.mutation(api.mutations.simulations.runSimulationStep, {
				run_id: runId as any,
				decision,
			});
			return result;
		}
		case 'enroll_course': {
			const courseId = tool.arguments.courseId as string;
			const userId = context?.userId as string | undefined;
			if (!userId) return { error: 'Not signed in. Sign in first.' };
			const result = await client.mutation(api.mutations.enrollments.create, {
				user_id: userId as any,
				course_id: courseId as any,
			});
			return { success: true, enrollment_id: result };
		}
		case 'search': {
			const query = tool.arguments.query as string;
			const [kgResults, courses, blogs, resources] = await Promise.all([
				client.query(api.queries.kg.getContextForQuery, { query, limit: 5 }).catch(() => null),
				client.query(api.queries.courses.list, {}).catch(() => null),
				client.query(api.queries.blog.list, {}).catch(() => null),
				client.query(api.queries.resources.list, {}).catch(() => null),
			]);
			const results: Record<string, unknown[]> = {};
			if (kgResults && Array.isArray(kgResults) && kgResults.length > 0) results.knowledge_graph = kgResults;
			if (courses && Array.isArray(courses) && courses.length > 0) {
				const filtered = courses.filter((c: any) =>
					(c.title || '').toLowerCase().includes(query.toLowerCase()) ||
					(c.description || '').toLowerCase().includes(query.toLowerCase())
				);
				if (filtered.length > 0) results.courses = filtered;
			}
			if (blogs && Array.isArray(blogs) && blogs.length > 0) {
				const filtered = blogs.filter((b: any) =>
					(b.title || '').toLowerCase().includes(query.toLowerCase())
				);
				if (filtered.length > 0) results.blogs = filtered;
			}
			if (resources && Array.isArray(resources) && resources.length > 0) {
				const filtered = resources.filter((r: any) =>
					(r.title || '').toLowerCase().includes(query.toLowerCase())
				);
				if (filtered.length > 0) results.resources = filtered;
			}
			return results;
		}
		case 'list_courses': {
			const limit = (tool.arguments.limit as number) || 20;
			const courses = await client.query(api.queries.courses.list, {}).catch(() => []);
			return (Array.isArray(courses) ? courses : []).slice(0, limit).map((c: any) => ({
				id: c._id,
				title: c.title,
				description: c.description,
				level: c.level || 'beginner',
				category: c.category,
			}));
		}
		case 'get_user_certificates': {
			const userId = context?.userId;
			if (!userId) return { error: 'Not signed in.' };
			const [tracks, badges, milestones] = await Promise.all([
				client.query(api.queries.certifications.getUserTracks, { user_id: userId as any }).catch(() => []),
				client.query(api.queries.certifications.getUserBadges, { user_id: userId as any }).catch(() => []),
				client.query(api.queries.certifications.getUserMilestones, { user_id: userId as any }).catch(() => []),
			]);
			return { tracks: Array.isArray(tracks) ? tracks : [], badges: Array.isArray(badges) ? badges : [], milestones: Array.isArray(milestones) ? milestones : [] };
		}
		case 'list_blogs': {
			const limit = (tool.arguments.limit as number) || 10;
			const blogs = await client.query(api.queries.blog.list, {}).catch(() => []);
			return (Array.isArray(blogs) ? blogs : []).slice(0, limit).map((b: any) => ({
				id: b._id,
				title: b.title,
				excerpt: b.excerpt || b.content?.slice(0, 200),
				published: b.published_at || b.created_at,
			}));
		}
		case 'get_resources': {
			const category = tool.arguments.category as string | undefined;
			const resources = await client.query(api.queries.resources.list, {}).catch(() => []);
			let list = Array.isArray(resources) ? resources : [];
			if (category) list = list.filter((r: any) => r.category === category);
			return list.map((r: any) => ({
				id: r._id,
				title: r.title,
				type: r.type || 'resource',
				category: r.category,
				url: r.url,
			}));
		}
		case 'search_discussions': {
			const query = tool.arguments.query as string;
			const discussions = await client.query(api.queries.events.listAll, { page: 0, limit: 50 }).catch(() => []);
			const raw = Array.isArray(discussions) ? discussions : (discussions as any)?.events || [];
			const filtered = raw.filter((d: any) =>
				(d.title || '').toLowerCase().includes(query.toLowerCase()) ||
				(d.description || '').toLowerCase().includes(query.toLowerCase())
			);
			return filtered.slice(0, 10).map((d: any) => ({
				id: d._id,
				title: d.title,
				description: d.description?.slice(0, 300),
				date: d.date || d.created_at,
			}));
		}
		default:
			return { error: `Unknown tool: ${tool.name}` };
	}
}
