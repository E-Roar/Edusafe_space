"use node";

import { action } from './_generated/server';
import { api } from './_generated/api';
import { v } from 'convex/values';

const OPENROUTER_BASE = 'https://openrouter.ai/api/v1';

async function callLLM(messages: { role: string; content: string }[], apiKey: string): Promise<string> {
	const res = await fetch(`${OPENROUTER_BASE}/chat/completions`, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
			Authorization: `Bearer ${apiKey}`,
			'HTTP-Referer': 'https://edusafe.space',
			'X-Title': 'EduSafe.Space',
		},
		body: JSON.stringify({
			model: 'openai/gpt-4o-mini',
			temperature: 0.7,
			max_tokens: 1500,
			messages,
		}),
	});

	if (!res.ok) {
		const err = await res.text();
		throw new Error(`LLM call failed (${res.status}): ${err}`);
	}

	const data = await res.json();
	return data.choices?.[0]?.message?.content || '';
}

function extractJSON(text: string): Record<string, unknown> {
	const jsonMatch = text.match(/```(?:json)?\s*(\{[\s\S]*?\})\s*```/);
	if (jsonMatch) return JSON.parse(jsonMatch[1]);
	const arrMatch = text.match(/```(?:json)?\s*(\[[\s\S]*?\])\s*```/);
	if (arrMatch) return { modules: JSON.parse(arrMatch[1]) };
	try { return JSON.parse(text); } catch { }
	try { return { modules: JSON.parse(text) }; } catch { }
	throw new Error('Could not extract valid JSON from LLM response');
}

export const generateOutline = action({
	args: {
		course_id: v.id('courses'),
		target_modules: v.optional(v.number()),
	},
	handler: async (ctx, args): Promise<any> => {
		const apiKey = process.env.OPENROUTER_API_KEY;
		if (!apiKey) throw new Error('OPENROUTER_API_KEY not set in Convex env');

		const course = await ctx.runQuery(api.queries.courses.get, { id: args.course_id });
		if (!course) throw new Error('Course not found');

		const prompt = `You are a curriculum designer creating a course outline.

Course title: ${course.title}
Course description: ${course.description}
Language: ${course.language}
Track: ${course.track}

Create ${args.target_modules || 5} modules for this course. Each module should have 3-5 lessons.

Return ONLY valid JSON (no markdown wrapping) in this exact structure:
{
  "modules": [
    {
      "title": "Module Title",
      "description": "Brief module description",
      "estimated_hours": 2,
      "lessons": [
        {
          "title": "Lesson Title",
          "description": "Lesson description",
          "content_type": "text",
          "duration_minutes": 15
        }
      ]
    }
  ]
}

Content types: text, video, slides, quiz, simulation (use "text" for standard lessons, "quiz" for assessments, "simulation" for hands-on exercises).
Lessons should progress from fundamentals → application → assessment.`;

		const response = await callLLM([
			{ role: 'system', content: 'You are a curriculum designer. Output only valid JSON.' },
			{ role: 'user', content: prompt },
		], apiKey);

		const parsed = extractJSON(response) as { modules: Array<{ title: string; description: string; estimated_hours: number; lessons: Array<{ title: string; description: string; content_type: string; duration_minutes: number }> }> };

		const createdModules = [];
		let lessonOrder = 0;

		for (let i = 0; i < parsed.modules.length; i++) {
			const mod = parsed.modules[i];
			const moduleId = await ctx.runMutation(api.mutations.modules.create, {
				course_id: args.course_id,
				title: mod.title,
				description: mod.description,
				estimated_hours: mod.estimated_hours || 2,
			});

			const createdLessons = [];
			for (let j = 0; j < mod.lessons.length; j++) {
				lessonOrder++;
				const lesson = mod.lessons[j];
				const lessonId = await ctx.runMutation(api.mutations.lessons.create, {
					module_id: moduleId,
					title: lesson.title,
					description: lesson.description,
					content_type: validateContentType(lesson.content_type),
					duration_minutes: lesson.duration_minutes || 15,
				});
				createdLessons.push({ id: lessonId, title: lesson.title, content_type: lesson.content_type });
			}

			createdModules.push({
				id: moduleId,
				title: mod.title,
				lesson_count: createdLessons.length,
				lessons: createdLessons,
			});
		}

		return { modules: createdModules };
	},
});

function validateContentType(type: string): 'text' | 'video' | 'slides' | 'quiz' | 'simulation' {
	const valid = ['text', 'video', 'slides', 'quiz', 'simulation'];
	return valid.includes(type) ? type as any : 'text';
}

export const generateLessonContent = action({
	args: {
		course_id: v.id('courses'),
		lesson_id: v.id('lessons'),
	},
	handler: async (ctx, args): Promise<any> => {
		const apiKey = process.env.OPENROUTER_API_KEY;
		if (!apiKey) throw new Error('OPENROUTER_API_KEY not set in Convex env');

		const course = await ctx.runQuery(api.queries.courses.get, { id: args.course_id });
		const lesson = await ctx.runQuery(api.queries.lessons.get, { id: args.lesson_id });
		if (!lesson) throw new Error('Lesson not found');

		const track = course?.track || 'general';
		const prompt = `You are a course content writer creating lesson material.

Course: ${course?.title || 'Unknown'}
Lesson title: ${lesson.title}
Lesson description: ${lesson.description}

Write engaging lesson content in markdown format. Include:
1. Learning objectives (2-4 bullet points)
2. Core concepts with explanations
3. Concrete examples relevant to ${track}
4. A practical exercise or reflection question
5. Key takeaways summary

Format as markdown. Keep it under 1500 words. Use clear headings, bullet points, and code blocks if relevant.`;

		const content = await callLLM([
			{ role: 'system', content: 'You are a course content writer. Output lesson content in markdown format.' },
			{ role: 'user', content: prompt },
		], apiKey);

		await ctx.runMutation(api.mutations.lessons.update, {
			id: args.lesson_id,
			content,
		});

		return { lesson_id: args.lesson_id, content_length: content.length };
	},
});
