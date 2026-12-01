import { getCollection } from 'astro:content';

export interface LessonSummary {
  slug: string;
  title: string;
  description: string;
  phase: number;
  phaseTitle: string;
  order: number;
  keywords: string[];
  estimatedMinutes: number;
  baseline?: {
    status: 'widely' | 'newly' | 'limited';
    year?: number;
    label: string;
  };
}

export interface PhaseGroup {
  phase: number;
  title: string;
  lessons: LessonSummary[];
}

export async function getOrderedLessons(): Promise<LessonSummary[]> {
  const entries = await getCollection('lessons');
  return entries
    .map((entry) => ({
      slug: entry.data.slug,
      title: entry.data.title,
      description: entry.data.description,
      phase: entry.data.phase,
      phaseTitle: entry.data.phaseTitle,
      order: entry.data.order,
      keywords: entry.data.keywords,
      estimatedMinutes: entry.data.estimatedMinutes,
      baseline: entry.data.baseline,
    }))
    .sort((a, b) => a.order - b.order);
}

export function groupLessonsByPhase(lessons: LessonSummary[]): PhaseGroup[] {
  const map = new Map<number, PhaseGroup>();

  for (const lesson of lessons) {
    let group = map.get(lesson.phase);
    if (!group) {
      group = {
        phase: lesson.phase,
        title: lesson.phaseTitle,
        lessons: [],
      };
      map.set(lesson.phase, group);
    }
    group.lessons.push(lesson);
  }

  return Array.from(map.values()).sort((a, b) => a.phase - b.phase);
}

export function getAdjacentLessons(lessons: LessonSummary[], currentSlug: string) {
  const index = lessons.findIndex((lesson) => lesson.slug === currentSlug);
  return {
    previous: index > 0 ? lessons[index - 1] : null,
    next: index >= 0 && index < lessons.length - 1 ? lessons[index + 1] : null,
  };
}
