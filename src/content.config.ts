import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const lessons = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/lessons' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    phase: z.number().int().min(1).max(7),
    phaseTitle: z.string(),
    order: z.number().int().min(1).max(29),
    slug: z.string(),
    keywords: z.array(z.string()).default([]),
    estimatedMinutes: z.number().int().min(1).default(8),
    baseline: z
      .object({
        status: z.enum(['widely', 'newly', 'limited']),
        year: z.number().int().optional(),
        label: z.string(),
      })
      .optional(),
  }),
});

export const collections = { lessons };
