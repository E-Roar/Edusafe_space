import { mutation } from './_generated/server';

export const seedKnowledgeGraph = mutation({
	handler: async (ctx) => {
		const now = Date.now();
		await ctx.db.query('kg_entities').collect().then(async (existing) => {
			for (const e of existing) await ctx.db.delete(e._id);
		});
		await ctx.db.query('kg_relationships').collect().then(async (rels) => {
			for (const r of rels) await ctx.db.delete(r._id);
		});

		const courses = await ctx.db.query('courses').collect();
		const modules = await ctx.db.query('modules').collect();
		const lessons = await ctx.db.query('lessons').collect();
		const blogPosts = await ctx.db.query('blog_posts').collect();
		const resources = await ctx.db.query('resources').collect();
		const tracks = await ctx.db.query('certification_tracks').collect();
		const badges = await ctx.db.query('badges').collect();
		const events = await ctx.db.query('events').collect();

		for (const course of courses) {
			const courseEntityId = await ctx.db.insert('kg_entities', {
				course_id: course._id,
				label: course.title,
				type: 'course',
				description: course.description,
				relevance_score: 9,
				created_at: now,
			});

			const courseModules = modules.filter(m => m.course_id === course._id);
			for (const mod of courseModules) {
				const modEntityId = await ctx.db.insert('kg_entities', {
					course_id: course._id,
					label: mod.title,
					type: 'module',
					description: mod.description,
					relevance_score: 7,
					created_at: now,
				});

				await ctx.db.insert('kg_relationships', {
					source_id: courseEntityId,
					target_id: modEntityId,
					relation_type: 'contains',
					label: 'contains',
					weight: 1,
					created_at: now,
				});

				const modLessons = lessons.filter(l => l.module_id === mod._id);
				for (const lesson of modLessons) {
					const lessonEntityId = await ctx.db.insert('kg_entities', {
						course_id: course._id,
						label: lesson.title,
						type: 'lesson',
						description: lesson.description,
						url: `/learn/${course._id}`,
						relevance_score: 6,
						created_at: now,
					});

					await ctx.db.insert('kg_relationships', {
						source_id: modEntityId,
						target_id: lessonEntityId,
						relation_type: 'contains',
						label: 'contains',
						weight: 1,
						created_at: now,
					});

					await ctx.db.insert('kg_relationships', {
						source_id: courseEntityId,
						target_id: lessonEntityId,
						relation_type: 'contains',
						label: 'contains',
						weight: 1,
						created_at: now,
					});
				}
			}

			const courseResources = resources.filter(r => r.course_id === course._id);
			for (const res of courseResources) {
				const resEntityId = await ctx.db.insert('kg_entities', {
					course_id: course._id,
					label: res.title,
					type: 'resource',
					description: res.description,
					url: res.url,
					relevance_score: 5,
					created_at: now,
				});

				await ctx.db.insert('kg_relationships', {
					source_id: courseEntityId,
					target_id: resEntityId,
					relation_type: 'has_resource',
					label: 'has resource',
					weight: 1,
					created_at: now,
				});
			}

			const courseTracks = tracks.filter(t => t.required_courses.includes(course._id) || (t.elective_courses || []).includes(course._id));
			for (const track of courseTracks) {
				const trackEntityId = await ctx.db.insert('kg_entities', {
					label: track.title,
					type: 'certification',
					description: track.description,
					relevance_score: 8,
					created_at: now,
				});

				await ctx.db.insert('kg_relationships', {
					source_id: trackEntityId,
					target_id: courseEntityId,
					relation_type: 'requires',
					label: 'requires',
					weight: 1,
					created_at: now,
				});
			}
		}

		for (const post of blogPosts) {
			await ctx.db.insert('kg_entities', {
				label: post.title,
				type: 'article',
				description: post.excerpt || post.content.slice(0, 200),
				url: '/blog',
				relevance_score: 4,
				created_at: now,
			});
		}

		for (const badge of badges) {
			await ctx.db.insert('kg_entities', {
				label: badge.name || 'Badge',
				type: 'badge',
				description: badge.description || 'Achievement badge',
				url: '/profile',
				relevance_score: 3,
				created_at: now,
			});
		}

		for (const event of events) {
			await ctx.db.insert('kg_entities', {
				label: event.title,
				type: 'event',
				description: event.description?.slice(0, 300) || '',
				url: '/events',
				relevance_score: 3,
				created_at: now,
			});
		}

		const uncategorizedResources = resources.filter(r => !r.course_id);
		for (const res of uncategorizedResources) {
			await ctx.db.insert('kg_entities', {
				label: res.title,
				type: 'resource',
				description: res.description,
				url: res.url,
				relevance_score: 4,
				created_at: now,
			});
		}

		return { ok: true, message: `Seeded KG: ${courses.length} courses, ${modules.length} modules, ${lessons.length} lessons, ${blogPosts.length} posts, ${resources.length} resources, ${tracks.length} tracks` };
	},
});
