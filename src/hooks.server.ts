import type { Handle } from '@sveltejs/kit';

const CSP = {
	'default-src': ["'self'"],
	'script-src': ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
	'style-src': ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
	'font-src': ["'self'", 'https://fonts.gstatic.com'],
	'img-src': ["'self'", 'data:', 'https:'],
	'connect-src': ["'self'", 'https://*.convex.cloud', 'wss://*.convex.cloud', 'https://openrouter.ai'],
	'frame-src': ["'none'"],
	'object-src': ["'none'"],
};

const cspString = Object.entries(CSP)
	.map(([key, values]) => `${key} ${values.join(' ')}`)
	.join('; ');

export const handle: Handle = async ({ event, resolve }) => {
	const response = await resolve(event);

	response.headers.set('X-Content-Type-Options', 'nosniff');
	response.headers.set('X-Frame-Options', 'DENY');
	response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
	response.headers.set('Content-Security-Policy', cspString);

	return response;
};
