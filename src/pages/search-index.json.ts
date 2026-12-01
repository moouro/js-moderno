import type { APIRoute } from 'astro';
import { getOrderedLessons } from '../lib/curriculum';

export const GET: APIRoute = async () => {
  const lessons = await getOrderedLessons();

  const items = [
    ...lessons.map((lesson) => ({
      slug: lesson.slug,
      title: lesson.title,
      description: lesson.description,
      phase: lesson.phase,
      phaseTitle: lesson.phaseTitle,
      order: lesson.order,
      keywords: lesson.keywords,
      url: `/licoes/${lesson.slug}`,
    })),
    {
      slug: 'cheatsheet',
      title: 'Cheatsheet de JavaScript Moderno',
      description: 'Referência rápida de operadores, arrays, objetos, Set/Map, Fetch, DOM e Baseline ES2023-ES2026.',
      phase: 0,
      phaseTitle: 'Referência Rápida',
      order: 0,
      keywords: ['cheatsheet', 'referencia', 'at-a-glance', 'metodos', 'baseline', 'fetch', 'dom'],
      url: '/cheatsheet',
    },
  ];

  return new Response(JSON.stringify(items), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
