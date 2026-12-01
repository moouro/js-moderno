import { useState } from 'preact/hooks';

interface Props {
  title?: string;
  legacyLabel?: string;
  modernLabel?: string;
  legacyCode: string;
  modernCode: string;
  explanation?: string;
}

type ViewMode = 'split' | 'legacy' | 'modern';

export default function CodeCompareInteractive({
  title = 'Comparativo',
  legacyLabel = 'Antes',
  modernLabel = 'Depois',
  legacyCode,
  modernCode,
  explanation,
}: Props) {
  const [mode, setMode] = useState<ViewMode>('split');
  const [copied, setCopied] = useState(false);

  const cleanLegacy = legacyCode.trim();
  const cleanModern = modernCode.trim();

  async function handleCopy() {
    const text = mode === 'legacy' ? cleanLegacy : cleanModern;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      // Ignore clipboard failure
    }
  }

  const tabs: Array<{ id: ViewMode; label: string }> = [
    { id: 'split', label: 'Lado a lado' },
    { id: 'legacy', label: 'Antes' },
    { id: 'modern', label: 'Depois' },
  ];

  const activeIndex = tabs.findIndex((t) => t.id === mode);

  return (
    <section
      class="my-7 rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)] p-2"
      style={{ boxShadow: 'var(--shadow-showcase)' }}
    >
      <header class="flex flex-wrap items-center justify-between gap-2 px-2.5 pb-2 pt-1">
        <span class="text-xs font-medium text-[var(--text-muted)]">{title}</span>

        <div class="flex items-center gap-2">
          <div
            role="tablist"
            aria-label="Modo de visualização do comparativo"
            class="relative inline-grid grid-cols-3 rounded-lg border border-[var(--border)] bg-[var(--bg)] p-0.5 text-[11px]"
          >
            <span
              aria-hidden="true"
              class="pointer-events-none absolute inset-y-0.5 left-0.5 w-[calc((100%-4px)/3)] rounded-md bg-[var(--surface-active)] shadow-[inset_0_1px_0_var(--hairline-top)] transition-transform duration-200 ease-[var(--ease-out)]"
              style={{ transform: `translateX(${activeIndex * 100}%)` }}
            />
            {tabs.map((tab) => {
              const selected = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setMode(tab.id)}
                  class={`relative z-10 px-2.5 py-1 font-medium whitespace-nowrap transition-colors duration-150 cursor-pointer ${
                    selected ? 'text-[var(--text)]' : 'text-[var(--text-subtle)] hover:text-[var(--text-muted)]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleCopy}
            class="btn-press rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text)] cursor-pointer"
          >
            <span class="blur-label" data-swapping={copied ? 'true' : 'false'}>
              {copied ? 'Copiado' : 'Copiar'}
            </span>
          </button>
        </div>
      </header>

      <div
        class={`grid gap-2 ${
          mode === 'split' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'
        }`}
      >
        {(mode === 'split' || mode === 'legacy') && (
          <div class="flex min-w-0 flex-col rounded-xl border border-[var(--border)] bg-[var(--code-bg)] overflow-hidden">
            <div class="flex items-center justify-between border-b border-[var(--border)] px-3.5 py-2">
              <span class="inline-flex items-center gap-1.5 rounded-md border border-[var(--danger-border)] bg-[var(--danger-bg)] px-2 py-0.5 text-[11px] font-medium text-[var(--danger)]">
                {legacyLabel}
              </span>
            </div>
            <pre class="m-0 overflow-x-auto p-3.5 font-mono text-[12.5px] leading-6 text-[var(--text-muted)] flex-1">
              <code>{cleanLegacy}</code>
            </pre>
          </div>
        )}

        {(mode === 'split' || mode === 'modern') && (
          <div class="flex min-w-0 flex-col rounded-xl border border-[var(--border)] bg-[var(--code-bg)] overflow-hidden shadow-[inset_0_1px_0_var(--hairline-top)]">
            <div class="flex items-center justify-between border-b border-[var(--border)] px-3.5 py-2">
              <span class="inline-flex items-center gap-1.5 rounded-md border border-[var(--accent-border)] bg-[var(--accent-bg)] px-2 py-0.5 text-[11px] font-medium text-[var(--accent-text)]">
                {modernLabel}
              </span>
            </div>
            <pre class="m-0 overflow-x-auto p-3.5 font-mono text-[12.5px] leading-6 text-[var(--text)] flex-1">
              <code>{cleanModern}</code>
            </pre>
          </div>
        )}
      </div>

      {explanation && (
        <p class="m-0 px-2.5 pt-2.5 pb-1 text-[13px] leading-relaxed text-[var(--text-muted)]">
          {explanation}
        </p>
      )}
    </section>
  );
}
