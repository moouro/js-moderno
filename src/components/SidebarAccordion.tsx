import { useEffect, useState } from 'preact/hooks';
import type { PhaseGroup } from '../lib/curriculum';
import { loadProgress, PROGRESS_EVENT, type StudyProgress } from '../lib/progress';

interface Props {
  phases: PhaseGroup[];
  currentSlug?: string;
  currentPhase?: number;
}

export default function SidebarAccordion({ phases, currentSlug, currentPhase }: Props) {
  const [openPhase, setOpenPhase] = useState<number | null>(currentPhase ?? phases[0]?.phase ?? 1);
  const [completedSet, setCompletedSet] = useState<Set<string>>(new Set());
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setCompletedSet(new Set(loadProgress().completed));

    const handleProgress = (event: Event) => {
      const custom = event as CustomEvent<StudyProgress>;
      if (custom.detail?.completed) {
        setCompletedSet(new Set(custom.detail.completed));
      } else {
        setCompletedSet(new Set(loadProgress().completed));
      }
    };

    const handleStorage = () => {
      setCompletedSet(new Set(loadProgress().completed));
    };

    const handleMobileToggle = () => {
      setMobileOpen((prev) => !prev);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
      }
    };

    window.addEventListener(PROGRESS_EVENT, handleProgress);
    window.addEventListener('storage', handleStorage);
    window.addEventListener('js-toggle-mobile-nav', handleMobileToggle);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener(PROGRESS_EVENT, handleProgress);
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('js-toggle-mobile-nav', handleMobileToggle);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  useEffect(() => {
    if (typeof currentPhase === 'number') {
      setOpenPhase(currentPhase);
    }
    setMobileOpen(false);
  }, [currentPhase, currentSlug]);

  function togglePhase(phaseNumber: number) {
    setOpenPhase((prev) => (prev === phaseNumber ? null : phaseNumber));
  }

  const navContent = (
    <nav aria-label="Grade curricular" class="space-y-2.5">
      {phases.map((group) => {
        const isOpen = openPhase === group.phase;
        const doneCount = group.lessons.filter((l) => completedSet.has(l.slug)).length;
        const totalCount = group.lessons.length;
        const panelId = `phase-panel-${group.phase}`;

        return (
          <div key={group.phase}>
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => togglePhase(group.phase)}
              class="btn-press flex w-full items-start justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-[12px] leading-snug text-[var(--text-subtle)] hover:text-[var(--text)] cursor-pointer"
            >
              <span class="font-medium text-[var(--text-muted)]">
                <span class="mr-1.5 font-mono text-[11px] text-[var(--text-subtle)]">
                  0{group.phase}
                </span>
                <span>{group.title}</span>
              </span>
              <span class="mt-0.5 flex items-center gap-1.5 shrink-0 font-mono text-[11px] text-[var(--text-subtle)]">
                <span class="tabular-nums">
                  {doneCount}/{totalCount}
                </span>
                <svg
                  class={`h-3 w-3 transition-transform duration-200 ease-[var(--ease-out)] ${isOpen ? 'rotate-180' : ''}`}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  aria-hidden="true"
                >
                  <path stroke-linecap="round" stroke-linejoin="round" d="m6 9 6 6 6-6" />
                </svg>
              </span>
            </button>

            <div id={panelId} class="accordion-grid" data-open={isOpen ? 'true' : 'false'}>
              <div class="accordion-inner">
                <ul class="mt-1 space-y-0.5 pl-1">
                  {group.lessons.map((lesson) => {
                    const isActive = lesson.slug === currentSlug;
                    const isDone = completedSet.has(lesson.slug);
                    return (
                      <li key={lesson.slug}>
                        <a
                          href={`/licoes/${lesson.slug}`}
                          aria-current={isActive ? 'page' : undefined}
                          onClick={() => setMobileOpen(false)}
                          class={`group flex items-start gap-2 rounded-lg px-2.5 py-1.5 text-[13px] leading-snug transition-colors duration-150 ${
                            isActive
                              ? 'bg-[var(--surface-active)] text-[var(--text)] font-medium shadow-[inset_0_1px_0_var(--hairline-top)]'
                              : 'text-[var(--text-muted)] hover:bg-[var(--surface-elevated)] hover:text-[var(--text)]'
                          }`}
                        >
                          <span
                            class={`mt-1 inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full text-[10px] font-mono ${
                              isDone
                                ? 'text-[var(--success)]'
                                : isActive
                                  ? 'text-[var(--accent-text)]'
                                  : 'text-[var(--text-subtle)]'
                            }`}
                            aria-hidden="true"
                          >
                            {isDone ? (
                              <svg class="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
                              </svg>
                            ) : (
                              <span>{String(lesson.order).padStart(2, '0')}</span>
                            )}
                          </span>
                          <span class="flex-1">{lesson.title}</span>
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </div>
        );
      })}
    </nav>
  );

  return (
    <>
      <aside class="hidden lg:block w-64 shrink-0">
        <div class="sticky top-20 max-h-[calc(100dvh-6rem)] overflow-y-auto pr-2">
          {navContent}
        </div>
      </aside>

      {mobileOpen && (
        <div class="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navegação da trilha">
          <div
            class="fixed inset-0 bg-black/70 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
          />
          <div class="drawer-panel fixed inset-y-0 left-0 w-[min(86vw,20rem)] overflow-y-auto border-r border-[var(--border)] bg-[var(--bg)] p-4 shadow-2xl">
            <div class="mb-4 flex items-center justify-between">
              <span class="text-xs font-semibold uppercase tracking-wider text-[var(--text-subtle)]">Trilha</span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Fechar menu"
                class="btn-press inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer"
              >
                <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>
            {navContent}
          </div>
        </div>
      )}
    </>
  );
}
