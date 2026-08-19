import { ConvexClient } from 'convex/browser';
import { PUBLIC_CONVEX_URL } from '$env/static/public';

const inner = new ConvexClient(PUBLIC_CONVEX_URL);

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
