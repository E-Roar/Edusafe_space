import { ConvexClient } from 'convex/browser';
import { env } from '$env/dynamic/public';

// Validate the URL is a real Convex deployment before connecting.
// An empty string or the placeholder will skip client creation gracefully.
const url = (env.PUBLIC_CONVEX_URL ?? '').replace(/\/+$/, '');
const isValid = url.startsWith('https://') && url.includes('.convex.cloud');

let inner: ConvexClient | null = null;

if (isValid) {
	inner = new ConvexClient(url);
} else {
	if (typeof window !== 'undefined') {
		console.warn('[EduSafe] PUBLIC_CONVEX_URL is not set or invalid. Convex features are disabled.');
	}
}

function wrapClient(client: ConvexClient | null) {
	const handler = {
		get(_target: any, prop: string) {
			if (!client) {
				// Return no-op stubs so the app doesn't crash without a Convex URL
				if (prop === 'subscribe') return () => ({ onUpdate: () => () => {} });
				if (prop === 'query') return async () => null;
				if (prop === 'mutation') return async () => null;
				return undefined;
			}
			if (prop === 'subscribe') {
				return (query: any, args?: any) => {
					return {
						onUpdate(callback: any) {
							return (client as any).onUpdate(query, args ?? {}, callback);
						},
					};
				};
			}
			const val = (client as any)[prop];
			return typeof val === 'function' ? val.bind(client) : val;
		},
	};
	return new Proxy({} as ConvexClient, handler);
}

export const client = wrapClient(inner);
