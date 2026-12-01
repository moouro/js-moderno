import { useEffect, useState } from 'preact/hooks';
import type { LessonSummary } from '../lib/curriculum';
import { loadProgress, PROGRESS_EVENT, type StudyProgress } from '../lib/progress';
import ProgressBackup from './ProgressBackup';

interface Props {
  lessons: LessonSummary[];
}

export default function HomeProgressBar({ lessons }: Props) {
  const [progress, setProgress] = useState<StudyProgress>({
    version: 1,
    completed: [],
    lastVisited: null,
    updatedAt: '',
  });

  useEffect(() => {
    setProgress(loadProgress());

    const onUpdate = (event: Event) => {
      const custom = event as CustomEvent<StudyProgress>;
      setProgress(custom.detail ?? loadProgress());
    };

    window.addEventListener(PROGRESS_EVENT, onUpdate);
    window.addEventListener('storage', onUpdate);
    return () => {
      window.removeEventListener(PROGRESS_EVENT, onUpdate);
      window.removeEventListener('storage', onUpdate);
    };
  }, []);

  const total = lessons.length;
  const completedCount = progress.completed.filter((slug) =>
    lessons.some((lesson) => lesson.slug === slug),
  ).length;
  const percent = total > 0 ? Math.round((completedCount / total) * 100) : 0;

  const targetLesson =
    (progress.lastVisited && lessons.find((l) => l.slug === progress.lastVisited)) ||
    lessons.find((l) => !progress.completed.includes(l.slug)) ||
    lessons[0];

  const hasStarted = Boolean(progress.lastVisited) || completedCount > 0;
  const ctaLabel = hasStarted ? 'Continuar de onde parei' : 'Começar pelo Módulo 1';

  return (
    <section class="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 space-y-5">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div class="space-y-1">
          <div class="flex items-center gap-2.5 text-xs font-medium uppercase tracking-wider text-[var(--text-subtle)]">
            <span>Seu progresso</span>
            <span class="tabular-nums text-[var(--accent-text)]">
              {completedCount} de {total} módulos ({percent}%)
            </span>
          </div>
          <p class="text-sm text-[var(--text-muted)]">
            {targetLesson
              ? `${hasStarted ? 'Último ponto' : 'Primeiro módulo'}: ${targetLesson.order}. ${targetLesson.title}`
              : 'Trilha pronta para iniciar.'}
          </p>
        </div>

        {targetLesson && (
          <a
            href={`/licoes/${targetLesson.slug}`}
            class="btn-press inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[var(--js-yellow)] px-4 py-2.5 text-sm font-semibold text-[var(--js-yellow-ink)] hover:bg-[var(--js-yellow-hover)]"
          >
            <span>{ctaLabel}</span>
            <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="M5 12h14m-7-7 7 7-7 7" />
            </svg>
          </a>
        )}
      </div>

      <div class="h-2 w-full overflow-hidden rounded-full bg-[var(--surface-elevated)]">
        <div
          class="h-full rounded-full bg-[var(--js-yellow)] transition-[width] duration-300 ease-[var(--ease-out)]"
          style={{ width: `${percent}%` }}
        />
      </div>

      <div class="pt-1 border-t border-[var(--border)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <span class="text-xs text-[var(--text-subtle)]">
          Salvo automaticamente no navegador via localStorage.
        </span>
        <ProgressBackup validSlugs={lessons.map((l) => l.slug)} />
      </div>
    </section>
  );
}
