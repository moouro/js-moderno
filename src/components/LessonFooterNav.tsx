import { useEffect, useState } from 'preact/hooks';
import type { LessonSummary } from '../lib/curriculum';
import { loadProgress, markVisited, PROGRESS_EVENT, toggleCompleted, type StudyProgress } from '../lib/progress';

interface Props {
  currentSlug: string;
  previous: LessonSummary | null;
  next: LessonSummary | null;
}

export default function LessonFooterNav({ currentSlug, previous, next }: Props) {
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    markVisited(currentSlug);
    setCompleted(loadProgress().completed.includes(currentSlug));

    const onChange = (event: Event) => {
      const custom = event as CustomEvent<StudyProgress>;
      const list = custom.detail?.completed ?? loadProgress().completed;
      setCompleted(list.includes(currentSlug));
    };

    window.addEventListener(PROGRESS_EVENT, onChange);
    return () => window.removeEventListener(PROGRESS_EVENT, onChange);
  }, [currentSlug]);

  function handleToggleComplete() {
    const updated = toggleCompleted(currentSlug);
    setCompleted(updated.completed.includes(currentSlug));
  }

  return (
    <footer class="mt-14 border-t border-[var(--border)] pt-7 space-y-6">
      <div class="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3.5 shadow-[inset_0_1px_0_var(--hairline-top)]">
        <div>
          <p class="text-sm font-medium text-[var(--text)]">
            {completed ? 'Módulo marcado como concluído' : 'Terminou este módulo?'}
          </p>
          <p class="text-xs text-[var(--text-subtle)]">
            {completed
              ? 'Progresso salvo neste navegador.'
              : 'Registre a conclusão para acompanhar o avanço na trilha.'}
          </p>
        </div>

        <button
          type="button"
          onClick={handleToggleComplete}
          aria-pressed={completed}
          class={`btn-press inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold cursor-pointer ${
            completed
              ? 'border border-[var(--success-border)] bg-[var(--success-bg)] text-[var(--success)]'
              : 'bg-[var(--js-yellow)] text-[var(--js-yellow-ink)] hover:bg-[var(--js-yellow-hover)]'
          }`}
        >
          <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
          </svg>
          <span>{completed ? 'Concluído' : 'Marcar como concluído'}</span>
        </button>
      </div>

      <nav aria-label="Navegação sequencial" class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {previous ? (
          <a
            href={`/licoes/${previous.slug}`}
            class="btn-press hover-lift flex flex-col justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 text-left hover:border-[var(--border-strong)]"
          >
            <span class="font-mono text-[11px] text-[var(--text-subtle)]">← Módulo Anterior</span>
            <span class="mt-1 text-sm font-medium text-[var(--text)]">
              {previous.order}. {previous.title}
            </span>
          </a>
        ) : (
          <div class="hidden sm:block" />
        )}

        {next ? (
          <a
            href={`/licoes/${next.slug}`}
            class="btn-press hover-lift flex flex-col justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 text-left sm:text-right hover:border-[var(--accent-border)]"
          >
            <span class="font-mono text-[11px] text-[var(--accent-text)]">Próximo Módulo →</span>
            <span class="mt-1 text-sm font-medium text-[var(--text)]">
              {next.order}. {next.title}
            </span>
          </a>
        ) : (
          <a
            href="/cheatsheet"
            class="btn-press hover-lift flex flex-col justify-center rounded-xl border border-[var(--accent-border)] bg-[var(--accent-bg)] p-4 text-left sm:text-right"
          >
            <span class="font-mono text-[11px] text-[var(--accent-text)]">Fim da trilha →</span>
            <span class="mt-1 text-sm font-medium text-[var(--text)]">Abrir Cheatsheet</span>
          </a>
        )}
      </nav>
    </footer>
  );
}
