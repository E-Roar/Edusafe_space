import { client } from '$lib/convex';
import { api } from '../../../convex/_generated/api';
import { auth } from '$lib/stores/auth';
import { browser } from '$app/environment';

interface SpaceManifest {
	route: string;
	space_id: string;
	label: string;
	agent_role?: string;
	actions: string[];
	skills: string[];
	constraints?: string[];
}

interface Skill {
	id: string;
	content: string;
	role: string;
	when_condition: string;
}

interface SpaceState {
	manifest: SpaceManifest | null;
	skills: Skill[];
	agentContext: Record<string, any>;
}

type Listener = (state: SpaceState) => void;

let state: SpaceState = { manifest: null, skills: [], agentContext: {} };
const listeners = new Set<Listener>();

function notify() {
	for (const fn of listeners) fn(state);
}

function getRouteKey(pathname: string): string {
	const parts = pathname.split('/').filter(Boolean);

	if (parts[0] === 'learn' && parts[2] === 'sim') return '/learn/[id]/sim/[runId]';
	if (parts[0] === 'learn') return '/learn/[id]';
	if (parts[0] === 'course') return '/course/[id]';
	if (parts[0] === 'quiz') return '/quiz/[id]';
	if (parts[0] === 'admin' && parts[1] === 'courses' && parts[2]) return '/admin/courses/[id]';
	if (parts[0] === 'admin' && parts[2] === 'events' && parts[3]) return '/admin/events/[id]';
	if (parts[0] === 'admin') return '/admin/*';
	if (parts[0] === 'community' && parts[1] === 'groups' && parts[2]) return '/community/groups/[id]';
	if (parts[0] === 'community') return '/community/*';
	if (parts[0] === 'live') return '/live/[id]';
	if (parts[0] === 'events' && parts[1]) return '/events/[id]';
	if (parts[0] === 'organizations') return '/organizations/*';
	if (parts[0] === 'graph' && parts[1] === 'course' && parts[2]) return '/graph/course/[id]';
	if (parts[0] === 'resources') return '/resources';
	if (parts[0] === 'certificates') return '/certificates';
	if (parts[0] === 'blog' && parts[1]) return '/blog/[slug]';
	if (parts[0] === 'profile') return '/profile';
	if (parts[0] === 'courses') return '/courses';
	if (parts[0] === 'login') return '/login';

	return pathname;
}

let unsubManifests: (() => void) | null = null;
let unsubSkills: (() => void) | null = null;

let cachedRole = 'student';
if (browser) {
	auth.subscribe(u => { cachedRole = u?.role || 'student'; });
}

function initSpace(pathname: string) {
	const routeKey = getRouteKey(pathname);

	if (unsubManifests) unsubManifests();
	if (unsubSkills) unsubSkills();

	unsubManifests = client.subscribe(api.queries.spaces.getByRoute, { route: routeKey }).onUpdate((data: any) => {
		state = {
			...state,
			manifest: data ? {
				route: data.route,
				space_id: data.space_id,
				label: data.label,
				agent_role: data.agent_role,
				actions: data.actions || [],
				skills: data.skills || [],
				constraints: data.constraints,
			} : null,
		};
		state.agentContext = buildAgentContext();
		notify();
	});

	unsubSkills = client.subscribe(api.queries.skills.listForRole, { role: cachedRole, route: routeKey }).onUpdate((data: any) => {
		state = {
			...state,
			skills: (data || []).map((s: any) => ({
				id: s.skill_id,
				content: s.content,
				role: s.role,
				when_condition: s.when_condition,
			})),
		};
		state.agentContext = buildAgentContext();
		notify();
	});
}

function buildAgentContext(): Record<string, any> {
	const ctx: Record<string, any> = {};
	if (state.manifest) {
		ctx.space = {
			id: state.manifest.space_id,
			label: state.manifest.label,
			role: state.manifest.agent_role,
			actions: state.manifest.actions,
			constraints: state.manifest.constraints,
		};
	}
	ctx.skills = state.skills.map(s => s.id);
	return ctx;
}

const space = {
	get state() { return state; },
	subscribe(fn: Listener) {
		listeners.add(fn);
		fn(state);
		return () => listeners.delete(fn);
	},
	init(pathname: string) { initSpace(pathname); },
	getContext() { return buildAgentContext(); },
	getActiveSkills() { return state.skills; },
	getManifest() { return state.manifest; },
	getRouteKey(pathname: string) { return getRouteKey(pathname); },
};

if (browser && !(globalThis as any).space) {
	(globalThis as any).space = space;
}

export default space;
