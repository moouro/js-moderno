import { useRef, useState } from 'preact/hooks';
import {
  loadProgress,
  MAX_IMPORT_BYTES,
  parseImportedProgress,
  resetProgress,
} from '../lib/progress';

interface Props {
  validSlugs: string[];
}

export default function ProgressBackup({ validSlugs }: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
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
      if (file.size > MAX_IMPORT_BYTES) {
        setFeedback({
          type: 'error',
          message: 'Arquivo muito grande para um backup de progresso (máx. 100 KB).',
        });
        return;
      }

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

  function handleOpenResetDialog() {
    dialogRef.current?.showModal();
  }

  function handleDialogClose() {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const result = dialog.returnValue;
    dialog.returnValue = '';
    if (result === 'confirm') {
      resetProgress();
      setFeedback({ type: 'ok', message: 'Progresso local zerado.' });
    }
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
          onClick={handleOpenResetDialog}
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

      <dialog
        ref={dialogRef}
        aria-labelledby="reset-progress-title"
        onClose={handleDialogClose}
        {...({ closedby: 'any' } as Record<string, string>)}
        class="m-auto w-[min(92vw,24rem)] rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 text-[var(--text)] shadow-[var(--shadow-modal)]"
      >
        <h1 id="reset-progress-title" class="text-sm font-semibold text-[var(--text)]">
          Zerar progresso local?
        </h1>
        <p class="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)]">
          Isso apaga os módulos concluídos e o último ponto visitado salvos neste navegador. Exporte o JSON antes se quiser guardar um backup.
        </p>
        <form method="dialog" class="mt-4 flex items-center justify-end gap-2">
          <button
            type="submit"
            value="cancel"
            autoFocus
            class="btn-press rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text)] hover:border-[var(--border-strong)] cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="submit"
            value="confirm"
            class="btn-press rounded-lg border border-[var(--danger-border)] bg-[var(--danger-bg)] px-3 py-1.5 text-xs font-medium text-[var(--danger)] hover:brightness-110 cursor-pointer"
          >
            Zerar progresso
          </button>
        </form>
      </dialog>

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
