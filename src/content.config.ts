import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const novidades = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/novidades' }),
  schema: z.object({
    titulo: z.string().min(3),
    data: z.coerce.date(),
    versao: z.string().regex(/^\d+\.\d+\.\d+$/, 'use o formato 1.2.6'),
    tipo: z.enum(['novidade', 'correcao', 'aviso', 'embreve']),
    resumo: z.string().min(10),
  }),
});

const guia = defineCollection({
  // O número do início do arquivo só define a ordem de leitura; o endereço fica sem ele.
  loader: glob({
    pattern: '**/*.md',
    base: './src/content/guia',
    generateId: ({ entry }) => entry.replace(/\.md$/, '').replace(/^\d+-/, ''),
  }),
  schema: z.object({
    titulo: z.string().min(3),
    ordem: z.number().int(),
    resumo: z.string().min(10),
  }),
});

export const collections = { novidades, guia };
