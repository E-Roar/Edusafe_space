import { ConvexClient } from 'convex/browser';
import { env } from '$env/dynamic/public';

const inner = new ConvexClient(env.PUBLIC_CONVEX_URL ?? '');

function wrapClient(client: ConvexClient) {
	const handler = {
		get(_target: any, prop: string) {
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
	return new Proxy(client, handler);
}

export const client = wrapClient(inner);
