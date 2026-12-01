import { useRef, useState } from 'preact/hooks';
import { loadProgress, parseImportedProgress, resetProgress } from '../lib/progress';

interface Props {
  validSlugs: string[];
}

export default function ProgressBackup({ validSlugs }: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'error'; message: string } | null>(null);

  function handleExport() {
    const progress = loadProgress();
    const blob = new Blob([JSON.stringify(progress, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `js-moderno-progresso-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setFeedback({ type: 'ok', message: 'Progresso exportado em JSON.' });
  }

  async function handleFileChange(event: Event) {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    try {
      const content = await file.text();
      const restored = parseImportedProgress(content, new Set(validSlugs));
      setFeedback({
        type: 'ok',
        message: `Progresso restaurado (${restored.completed.length} módulo(s) concluído(s)).`,
      });
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error instanceof Error ? error.message : 'Falha ao importar o arquivo JSON.',
      });
    } finally {
      input.value = '';
    }
  }

  function handleReset() {
    resetProgress();
    setFeedback({ type: 'ok', message: 'Progresso local zerado.' });
  }

  return (
    <div class="space-y-2.5">
      <div class="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleExport}
          class="btn-press inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--text)] hover:border-[var(--border-strong)] cursor-pointer"
        >
          Exportar progresso (JSON)
        </button>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          class="btn-press inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--text)] hover:border-[var(--border-strong)] cursor-pointer"
        >
          Restaurar JSON
        </button>

        <button
          type="button"
          onClick={handleReset}
          class="btn-press inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-transparent px-3 py-1.5 text-xs font-medium text-[var(--text-subtle)] hover:text-[var(--danger)] hover:border-[var(--danger-border)] cursor-pointer"
        >
          Limpar
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          onChange={handleFileChange}
          class="sr-only"
          aria-label="Selecionar arquivo JSON de progresso"
        />
      </div>

      {feedback && (
        <p
          role="status"
          class={`text-xs ${
            feedback.type === 'ok' ? 'text-[var(--success)]' : 'text-[var(--danger)]'
          }`}
        >
          {feedback.message}
        </p>
      )}
    </div>
  );
}
