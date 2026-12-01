import { useEffect, useMemo, useRef, useState } from 'preact/hooks';

interface SearchItem {
  slug: string;
  title: string;
  description: string;
  phase: number;
  phaseTitle: string;
  order: number;
  keywords: string[];
  url: string;
}

export default function SearchModal() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [items, setItems] = useState<SearchItem[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  async function ensureIndexLoaded() {
    if (items.length > 0 || loading) return;
    setLoading(true);
    try {
      const response = await fetch('/search-index.json');
      if (response.ok) {
        const data = (await response.json()) as SearchItem[];
        setItems(data);
      }
    } catch {
      // Ignore network error if offline
    } finally {
      setLoading(false);
    }
  }

  function openModal() {
    setOpen(true);
    setQuery('');
    setActiveIndex(0);
    ensureIndexLoaded();
  }

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen((prev) => {
          const next = !prev;
          if (next) {
            setQuery('');
            setActiveIndex(0);
            ensureIndexLoaded();
          }
          return next;
        });
      } else if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    const onCustomOpen = () => openModal();

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('js-open-search', onCustomOpen);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('js-open-search', onCustomOpen);
    };
  }, [items.length, loading]);

  useEffect(() => {
    if (open) {
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  const results = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return items.slice(0, 8);

    const scored = items
      .map((item) => {
        const titleMatch = item.title.toLowerCase().includes(term);
        const keywordMatch = item.keywords.some((k) => k.toLowerCase().includes(term));
        const descMatch = item.description.toLowerCase().includes(term);
        const phaseMatch = item.phaseTitle.toLowerCase().includes(term);

        let score = 0;
        if (titleMatch) score += 4;
        if (keywordMatch) score += 3;
        if (descMatch) score += 2;
        if (phaseMatch) score += 1;

        return { item, score };
      })
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score || a.item.order - b.item.order);

    return scored.map((entry) => entry.item).slice(0, 12);
  }, [items, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  function handleInputKeyDown(event: KeyboardEvent) {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((idx) => (results.length === 0 ? 0 : (idx + 1) % results.length));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((idx) => (results.length === 0 ? 0 : (idx - 1 + results.length) % results.length));
    } else if (event.key === 'Enter' && results[activeIndex]) {
      event.preventDefault();
      const targetAnchor = listRef.current?.querySelectorAll('a')[activeIndex];
      setOpen(false);
      if (targetAnchor) {
        targetAnchor.click();
      } else {
        window.location.href = results[activeIndex].url;
      }
    }
  }

  if (!open) return null;

  return (
    <div
      class="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Busca rápida de módulos e conceitos"
    >
      <div class="fixed inset-0 bg-black/70 backdrop-blur-[2px]" onClick={() => setOpen(false)} />

      {/* Keyboard-initiated command palette: zero animation per Emil Kowalski */}
      <div
        class="relative w-full max-w-xl overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--surface)]"
        style={{ boxShadow: 'var(--shadow-modal)' }}
      >
        <div class="flex items-center gap-3 border-b border-[var(--border)] px-4 py-3">
          <svg class="h-4 w-4 shrink-0 text-[var(--text-subtle)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <circle cx="11" cy="11" r="8" />
            <path stroke-linecap="round" d="m21 21-4.3-4.3" />
          </svg>
          <input
            ref={inputRef}
            type="search"
            value={query}
            onInput={(e) => setQuery((e.currentTarget as HTMLInputElement).value)}
            onKeyDown={handleInputKeyDown}
            placeholder="Buscar conceito, método ou módulo (ex: structuredClone, fetch)..."
            class="w-full bg-transparent text-sm text-[var(--text)] placeholder:text-[var(--text-subtle)] focus:outline-none"
          />
          <kbd class="hidden sm:inline-block rounded-md border border-[var(--border)] bg-[var(--surface-elevated)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-subtle)]">
            Esc
          </kbd>
        </div>

        <div class="max-h-[55vh] overflow-y-auto p-1.5">
          {loading ? (
            <p class="px-3 py-6 text-center text-xs text-[var(--text-muted)]">Carregando índice...</p>
          ) : results.length === 0 ? (
            <p class="px-3 py-6 text-center text-xs text-[var(--text-muted)]">
              Nada encontrado para "{query}".
            </p>
          ) : (
            <ul ref={listRef} role="listbox" class="space-y-0.5">
              {results.map((item, idx) => {
                const selected = idx === activeIndex;
                return (
                  <li key={item.url} role="option" aria-selected={selected}>
                    <a
                      href={item.url}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => setOpen(false)}
                      class={`flex flex-col gap-0.5 rounded-xl px-3 py-2.5 ${
                        selected
                          ? 'bg-[var(--surface-active)] text-[var(--text)] shadow-[inset_0_1px_0_var(--hairline-top)]'
                          : 'text-[var(--text-muted)] hover:bg-[var(--surface-elevated)]'
                      }`}
                    >
                      <div class="flex items-center justify-between gap-2">
                        <span class="text-sm font-medium text-[var(--text)]">
                          {item.order > 0 ? `${String(item.order).padStart(2, '0')}. ` : ''}
                          {item.title}
                        </span>
                        <span class="font-mono text-[11px] text-[var(--accent-text)] shrink-0">
                          {item.phase > 0 ? `Fase ${item.phase}` : item.phaseTitle}
                        </span>
                      </div>
                      <span class="text-xs text-[var(--text-muted)] line-clamp-1">{item.description}</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div class="flex items-center justify-between border-t border-[var(--border)] bg-[var(--surface-subtle)] px-4 py-2 font-mono text-[11px] text-[var(--text-subtle)]">
          <span>↑↓ navegar · Enter abrir</span>
          <span>Ctrl+K</span>
        </div>
      </div>
    </div>
  );
}
