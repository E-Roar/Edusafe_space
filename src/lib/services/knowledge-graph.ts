export interface KGNode {
	id: string;
	label: string;
	type: string;
	description?: string;
	summary?: string;
	url?: string;
	course_id?: string;
	relevance_score?: number;
	// Visual properties
	group?: number;
	color?: string;
	size?: number;
}

export interface KGEdge {
	source: string;
	target: string;
	relation_type: string;
	label?: string;
	weight?: number;
}

export interface KnowledgeGraph {
	nodes: KGNode[];
	edges: KGEdge[];
}

// Color map by entity type
export const NODE_COLORS: Record<string, string> = {
	concept: '#00f5ff',
	tool: '#ff00aa',
	framework: '#aa00ff',
	technique: '#00ff88',
	person: '#ffaa00',
	paper: '#ff6600',
	organization: '#00aaff',
	resource: '#44ff44',
	default: '#8888aa',
};

export const NODE_SIZES: Record<string, number> = {
	concept: 8,
	tool: 6,
	framework: 10,
	technique: 7,
	person: 5,
	paper: 4,
	organization: 9,
	resource: 5,
	default: 5,
};

export function getNodeColor(type: string): string {
	return NODE_COLORS[type] || NODE_COLORS.default;
}

export function getNodeSize(type: string): number {
	return NODE_SIZES[type] || NODE_SIZES.default;
}

// Mock data for development (will be replaced by Convex queries)
export function getMockGraph(): KnowledgeGraph {
	return {
		nodes: [
			{ id: '1', label: 'Agentic AI', type: 'concept', description: 'AI systems that act autonomously', summary: 'Core concept of the engineering track' },
			{ id: '2', label: 'n8n', type: 'tool', description: 'Workflow automation tool', summary: 'Used for building agent workflows' },
			{ id: '3', label: 'Supabase', type: 'tool', description: 'Open source Firebase alternative' },
			{ id: '4', label: 'Ollama', type: 'tool', description: 'Local LLM runner' },
			{ id: '5', label: 'RAG', type: 'technique', description: 'Retrieval Augmented Generation' },
			{ id: '6', label: 'LangChain', type: 'framework', description: 'LLM application framework' },
			{ id: '7', label: 'Vector Databases', type: 'concept' },
			{ id: '8', label: 'Prompt Engineering', type: 'technique' },
			{ id: '9', label: 'AI Agents', type: 'concept' },
			{ id: '10', label: 'Knowledge Graphs', type: 'framework' },
		],
		edges: [
			{ source: '1', target: '9', relation_type: 'includes', label: 'includes' },
			{ source: '1', target: '2', relation_type: 'uses', label: 'implemented with' },
			{ source: '1', target: '3', relation_type: 'uses', label: 'uses' },
			{ source: '5', target: '7', relation_type: 'depends_on', label: 'requires' },
			{ source: '5', target: '8', relation_type: 'related_to', label: 'related to' },
			{ source: '6', target: '9', relation_type: 'implements', label: 'builds' },
			{ source: '6', target: '5', relation_type: 'supports', label: 'supports' },
			{ source: '4', target: '9', relation_type: 'runs', label: 'runs on' },
			{ source: '10', target: '5', relation_type: 'enhances', label: 'enhances RAG' },
			{ source: '7', target: '10', relation_type: 'related_to', label: 'related' },
		],
	};
}
