import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

/** Aktuelles – Markdown-Dateien, redaktionell über Decap CMS pflegbar */
const aktuelles = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/aktuelles' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    teaser: z.string(),
    category: z.enum(['Neuigkeit', 'Weiterbildungsprogramm', 'Seminarhinweis', 'Veranstaltung', 'Organisatorisches', 'Speiseplan']),
    pdf: z.string().optional(),
    externalUrl: z.string().url().optional(),
    externalLabel: z.string().optional(),
  }),
});

/** Speiseplan – eine JSON-Datei je Kalenderwoche */
const meal = z.object({ name: z.string(), detail: z.string().optional() });
const speiseplan = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/speiseplan' }),
  schema: z.object({
    week: z.number().int(),
    from: z.coerce.date(),
    to: z.coerce.date(),
    author: z.string(),
    days: z.array(z.object({
      day: z.string(),
      lunchMeat: z.array(meal),
      lunchVeg: z.array(meal),
      dinner: z.array(meal),
      dessert: z.string().optional(),
    })),
    note: z.string(),
  }),
});

export const collections = { aktuelles, speiseplan };
