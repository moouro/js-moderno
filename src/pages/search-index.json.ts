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
      slug: 'projetos',
      title: 'Projetos Práticos de JavaScript Moderno',
      description: '6 projetos progressivos e a Etapa 3 de 3 do Gerenciador de Leituras integrado a HTML e CSS.',
      phase: 0,
      phaseTitle: 'Projetos',
      order: 0,
      keywords: ['projetos', 'pratica', 'gerenciador de leituras', 'fetch', 'AbortSignal', 'localStorage', 'groupBy', 'IntersectionObserver', 'FormData', 'Web Workers'],
      url: '/projetos',
    },
    {
      slug: 'faq',
      title: 'Por que aprender JavaScript na era da IA?',
      description: 'Bugs de estado, vazamento de listeners, assincronicidade e como usar IA como revisora e não como muleta.',
      phase: 0,
      phaseTitle: 'FAQ',
      order: 0,
      keywords: ['faq', 'ia', 'inteligencia artificial', 'fundamentos', 'devtools', 'event loop', 'escopo', 'estado'],
      url: '/faq',
    },
    {
      slug: 'cheatsheet',
      title: 'Cheatsheet de JavaScript Moderno',
      description: 'Referência rápida de operadores, arrays, objetos, Set/Map, Fetch, DOM e Baseline ES2023-ES2026.',
      phase: 0,
      phaseTitle: 'Cheatsheet',
      order: 0,
      keywords: ['cheatsheet', 'referencia', 'at-a-glance', 'metodos', 'baseline', 'fetch', 'dom'],
      url: '/cheatsheet',
    },
  ];

  return new Response(JSON.stringify(items), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
