declare global {
	namespace App {
		interface Locals {
			user: import('convex/server').UserIdentity | null;
		}
	}
}

export {};
