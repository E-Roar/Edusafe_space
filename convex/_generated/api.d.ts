/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as actions_openmaic from "../actions/openmaic.js";
import type * as auth from "../auth.js";
import type * as authGuard from "../authGuard.js";
import type * as generateCourse from "../generateCourse.js";
import type * as migrations_fix_routes from "../migrations/fix_routes.js";
import type * as migrations_seed_v2 from "../migrations/seed_v2.js";
import type * as mutations_agents from "../mutations/agents.js";
import type * as mutations_auth from "../mutations/auth.js";
import type * as mutations_badges from "../mutations/badges.js";
import type * as mutations_blog from "../mutations/blog.js";
import type * as mutations_certification_tracks from "../mutations/certification_tracks.js";
import type * as mutations_chat_sessions from "../mutations/chat_sessions.js";
import type * as mutations_consultations from "../mutations/consultations.js";
import type * as mutations_courses from "../mutations/courses.js";
import type * as mutations_enrollments from "../mutations/enrollments.js";
import type * as mutations_events from "../mutations/events.js";
import type * as mutations_kg from "../mutations/kg.js";
import type * as mutations_lessons from "../mutations/lessons.js";
import type * as mutations_modules from "../mutations/modules.js";
import type * as mutations_openmaic from "../mutations/openmaic.js";
import type * as mutations_organizations from "../mutations/organizations.js";
import type * as mutations_platform_config from "../mutations/platform_config.js";
import type * as mutations_resources from "../mutations/resources.js";
import type * as mutations_simulations from "../mutations/simulations.js";
import type * as mutations_skills from "../mutations/skills.js";
import type * as mutations_spaces from "../mutations/spaces.js";
import type * as mutations_users from "../mutations/users.js";
import type * as queries_agents from "../queries/agents.js";
import type * as queries_blog from "../queries/blog.js";
import type * as queries_certificates from "../queries/certificates.js";
import type * as queries_certifications from "../queries/certifications.js";
import type * as queries_chat_sessions from "../queries/chat_sessions.js";
import type * as queries_consultations from "../queries/consultations.js";
import type * as queries_courseFull from "../queries/courseFull.js";
import type * as queries_courses from "../queries/courses.js";
import type * as queries_enrollments from "../queries/enrollments.js";
import type * as queries_events from "../queries/events.js";
import type * as queries_kg from "../queries/kg.js";
import type * as queries_lessons from "../queries/lessons.js";
import type * as queries_modules from "../queries/modules.js";
import type * as queries_openmaic from "../queries/openmaic.js";
import type * as queries_organizations from "../queries/organizations.js";
import type * as queries_platform_config from "../queries/platform_config.js";
import type * as queries_posts from "../queries/posts.js";
import type * as queries_resources from "../queries/resources.js";
import type * as queries_simulations from "../queries/simulations.js";
import type * as queries_skills from "../queries/skills.js";
import type * as queries_spaces from "../queries/spaces.js";
import type * as queries_users from "../queries/users.js";
import type * as seed from "../seed.js";
import type * as seed_kg from "../seed_kg.js";
import type * as seed_migration from "../seed_migration.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  "actions/openmaic": typeof actions_openmaic;
  auth: typeof auth;
  authGuard: typeof authGuard;
  generateCourse: typeof generateCourse;
  "migrations/fix_routes": typeof migrations_fix_routes;
  "migrations/seed_v2": typeof migrations_seed_v2;
  "mutations/agents": typeof mutations_agents;
  "mutations/auth": typeof mutations_auth;
  "mutations/badges": typeof mutations_badges;
  "mutations/blog": typeof mutations_blog;
  "mutations/certification_tracks": typeof mutations_certification_tracks;
  "mutations/chat_sessions": typeof mutations_chat_sessions;
  "mutations/consultations": typeof mutations_consultations;
  "mutations/courses": typeof mutations_courses;
  "mutations/enrollments": typeof mutations_enrollments;
  "mutations/events": typeof mutations_events;
  "mutations/kg": typeof mutations_kg;
  "mutations/lessons": typeof mutations_lessons;
  "mutations/modules": typeof mutations_modules;
  "mutations/openmaic": typeof mutations_openmaic;
  "mutations/organizations": typeof mutations_organizations;
  "mutations/platform_config": typeof mutations_platform_config;
  "mutations/resources": typeof mutations_resources;
  "mutations/simulations": typeof mutations_simulations;
  "mutations/skills": typeof mutations_skills;
  "mutations/spaces": typeof mutations_spaces;
  "mutations/users": typeof mutations_users;
  "queries/agents": typeof queries_agents;
  "queries/blog": typeof queries_blog;
  "queries/certificates": typeof queries_certificates;
  "queries/certifications": typeof queries_certifications;
  "queries/chat_sessions": typeof queries_chat_sessions;
  "queries/consultations": typeof queries_consultations;
  "queries/courseFull": typeof queries_courseFull;
  "queries/courses": typeof queries_courses;
  "queries/enrollments": typeof queries_enrollments;
  "queries/events": typeof queries_events;
  "queries/kg": typeof queries_kg;
  "queries/lessons": typeof queries_lessons;
  "queries/modules": typeof queries_modules;
  "queries/openmaic": typeof queries_openmaic;
  "queries/organizations": typeof queries_organizations;
  "queries/platform_config": typeof queries_platform_config;
  "queries/posts": typeof queries_posts;
  "queries/resources": typeof queries_resources;
  "queries/simulations": typeof queries_simulations;
  "queries/skills": typeof queries_skills;
  "queries/spaces": typeof queries_spaces;
  "queries/users": typeof queries_users;
  seed: typeof seed;
  seed_kg: typeof seed_kg;
  seed_migration: typeof seed_migration;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
