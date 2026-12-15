import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const chapters = defineCollection({
  loader: glob({ pattern: '*.mdx', base: './src/content/lessons' }),
  schema: z.object({
    minutes: z.number().int().positive().optional(),
    objectives: z.array(z.string()).default([]),
  }),
});

export const collections = { chapters };
