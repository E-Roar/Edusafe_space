"use node";

import { action } from '../_generated/server';
import { api } from '../_generated/api';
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
	if (arrMatch) return { scenes: JSON.parse(arrMatch[1]) };
	try { return JSON.parse(text); } catch {}
	try { return { scenes: JSON.parse(text) }; } catch {}
	throw new Error('Could not extract valid JSON from LLM response');
}

export const generateClassroom = action({
	args: {
		classroom_id: v.id('openmaic_classrooms'),
		course_id: v.id('courses'),
	},
	handler: async (ctx, args) => {
		const apiKey = process.env.OPENROUTER_API_KEY;
		if (!apiKey) throw new Error('OPENROUTER_API_KEY not set in Convex env');

		await ctx.runMutation(api.mutations.openmaic.updateClassroomStatus, {
			id: args.classroom_id,
			status: 'generating',
		});

		const course = await ctx.runQuery(api.queries.courses.get, { id: args.course_id });
		if (!course) {
			await ctx.runMutation(api.mutations.openmaic.updateClassroomStatus, {
				id: args.classroom_id,
				status: 'failed',
				error_message: 'Course not found',
			});
			throw new Error('Course not found');
		}

		const modules = await ctx.runQuery(api.queries.modules.list, { course_id: args.course_id });
		const moduleContext = modules.map((m: any) => `${m.title}: ${m.description}`).join('\n');

		const prompt = `You are an instructional designer creating an interactive multi-agent classroom experience.

Course: ${course.title}
Description: ${course.description}
Track: ${course.track}
Language: ${course.language}

Course modules:
${moduleContext}

Create 5-8 interactive classroom scenes that guide a student through this course. Each scene should be a different type.

Return ONLY valid JSON in this exact structure:
{
  "scenes": [
    {
      "title": "Scene Title",
      "scene_type": "slide",
      "content": {
        "narrative": "What the AI instructor says or presents",
        "visual_description": "What should be shown on screen",
        "key_points": ["point 1", "point 2"]
      },
      "actions": {
        "available": ["continue", "ask_question", "request_example"],
        "expected_student_action": "listen and absorb"
      }
    }
  ]
}

Scene types: "slide" (presentation), "quiz" (assessment), "interactive" (hands-on), "pbl" (problem-based learning).
Mix scene types throughout the experience. Each scene should feel like a live classroom interaction.
Keep titles concise and descriptive.`;

		const response = await callLLM([
			{ role: 'system', content: 'You are an instructional designer. Output only valid JSON.' },
			{ role: 'user', content: prompt },
		], apiKey);

		let parsed: { scenes: Array<{ title: string; scene_type: string; content: any; actions: any }> };
		try {
			parsed = extractJSON(response) as any;
		} catch (e: any) {
			await ctx.runMutation(api.mutations.openmaic.updateClassroomStatus, {
				id: args.classroom_id,
				status: 'failed',
				error_message: e.message,
			});
			throw e;
		}

		if (!parsed.scenes || !Array.isArray(parsed.scenes)) {
			await ctx.runMutation(api.mutations.openmaic.updateClassroomStatus, {
				id: args.classroom_id,
				status: 'failed',
				error_message: 'Invalid response format: missing scenes array',
			});
			throw new Error('Invalid response format');
		}

		for (let i = 0; i < parsed.scenes.length; i++) {
			const scene = parsed.scenes[i];
			const validTypes = ['slide', 'quiz', 'interactive', 'pbl'];
			const sceneType = validTypes.includes(scene.scene_type)
				? scene.scene_type as 'slide' | 'quiz' | 'interactive' | 'pbl'
				: 'slide';

			await ctx.runMutation(api.mutations.openmaic.addScene, {
				classroom_id: args.classroom_id,
				course_id: args.course_id,
				scene_type: sceneType,
				title: scene.title || `Scene ${i + 1}`,
				content: scene.content || { narrative: '', visual_description: '', key_points: [] },
				actions: scene.actions || { available: ['continue'], expected_student_action: 'listen' },
				scene_order: i,
			});
		}

		await ctx.runMutation(api.mutations.openmaic.updateClassroomStatus, {
			id: args.classroom_id,
			status: 'ready',
		});

		return { scenes_created: parsed.scenes.length };
	},
});
