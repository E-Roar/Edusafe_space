import { writable } from 'svelte/store';

export interface AuthUser {
	_id: string;
	email: string;
	name: string;
	role: 'student' | 'instructor' | 'admin';
	avatar_url?: string;
	locale: 'en' | 'ar';
	profession?: string;
	job_title?: string;
	organization_id?: string;
	industry?: string;
	phone?: string;
	notif_email?: boolean;
	notif_push?: boolean;
}

export interface AuthStore {
	subscribe: (run: (value: AuthUser | null) => void) => () => void;
	login: (user: AuthUser) => void;
	logout: () => void;
}

function createAuthStore(): AuthStore {
	const stored = typeof localStorage !== 'undefined' ? localStorage.getItem('edusafe_user') : null;
	const initial = stored ? JSON.parse(stored) : null;
	const { subscribe, set } = writable<AuthUser | null>(initial);

	return {
		subscribe,
		login(user: AuthUser) {
			if (typeof localStorage !== 'undefined') {
				localStorage.setItem('edusafe_user', JSON.stringify(user));
			}
			set(user);
		},
		logout() {
			if (typeof localStorage !== 'undefined') {
				localStorage.removeItem('edusafe_user');
			}
			set(null);
		},
	};
}

export const auth = createAuthStore();
