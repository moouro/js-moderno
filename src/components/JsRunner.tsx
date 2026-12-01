import { useEffect, useMemo, useRef, useState } from 'preact/hooks';

interface Props {
  code: string;
  title?: string;
  html?: string;
  autoRun?: boolean;
}

interface LogEntry {
  id: number;
  level: 'log' | 'info' | 'warn' | 'error' | 'return';
  text: string;
}

function buildSandboxDocument(htmlSnippet: string | undefined, isLight: boolean): string {
  const bg = isLight ? '#ffffff' : '#121418';
  const text = isLight ? '#111318' : '#eceef2';
  const border = isLight ? 'rgba(17,19,24,0.12)' : 'rgba(255,255,255,0.12)';
  const surface = isLight ? '#f4f5f7' : '#181b21';

  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; }
  html, body {
    margin: 0;
    padding: 0;
    background: ${bg};
    color: ${text};
    font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    font-size: 14px;
    line-height: 1.5;
  }
  #preview-root {
    padding: 12px 14px;
  }
  button, input, select, textarea {
    font: inherit;
    color: inherit;
    background: ${surface};
    border: 1px solid ${border};
    border-radius: 6px;
    padding: 6px 10px;
  }
  button {
    cursor: pointer;
    font-weight: 500;
  }
  button:hover {
    border-color: #f7df1e;
  }
  ul, ol {
    margin: 8px 0;
    padding-left: 20px;
  }
</style>
</head>
<body>
${htmlSnippet ? `<div id="preview-root">${htmlSnippet}</div>` : '<div id="preview-root"></div>'}
<script>
(function () {
  var runId = null;

  function formatValue(val, seen) {
    if (!seen) seen = new WeakSet();
    if (val === undefined) return 'undefined';
    if (val === null) return 'null';
    if (typeof val === 'string') return val;
    if (typeof val === 'number' || typeof val === 'boolean' || typeof val === 'bigint') {
      return typeof val === 'bigint' ? val.toString() + 'n' : String(val);
    }
    if (typeof val === 'symbol') return val.toString();
    if (typeof val === 'function') return '[Function: ' + (val.name || 'anonymous') + ']';
    if (val instanceof Error) return val.name + ': ' + val.message + (val.cause ? ' (cause: ' + formatValue(val.cause, seen) + ')' : '');
    if (val instanceof Date) return 'Date(' + (isNaN(val.getTime()) ? 'Invalid Date' : val.toISOString()) + ')';
    if (val instanceof RegExp) return val.toString();
    if (typeof Element !== 'undefined' && val instanceof Element) {
      return '<' + val.tagName.toLowerCase() + (val.id ? '#' + val.id : '') + '>';
    }
    if (typeof val === 'object') {
      if (seen.has(val)) return '[Circular]';
      seen.add(val);
      if (val instanceof Map) {
        var entries = [];
        val.forEach(function (v, k) {
          entries.push(formatArg(k, seen) + ' => ' + formatArg(v, seen));
        });
        return 'Map(' + val.size + ') { ' + entries.join(', ') + ' }';
      }
      if (val instanceof Set) {
        var items = [];
        val.forEach(function (v) {
          items.push(formatArg(v, seen));
        });
        return 'Set(' + val.size + ') { ' + items.join(', ') + ' }';
      }
      if (Array.isArray(val)) {
        return '[' + val.map(function (item) { return formatArg(item, seen); }).join(', ') + ']';
      }
      try {
        var keys = Object.keys(val);
        var props = keys.map(function (k) {
          return k + ': ' + formatArg(val[k], seen);
        });
        return '{ ' + props.join(', ') + ' }';
      } catch (e) {
        return String(val);
      }
    }
    return String(val);
  }

  function formatArg(val, seen) {
    if (typeof val === 'string') return JSON.stringify(val);
    return formatValue(val, seen);
  }

  function send(type, payload) {
    window.parent.postMessage({ source: 'js-runner', runId: runId, type: type, payload: payload }, '*');
  }

  ['log', 'info', 'warn', 'error'].forEach(function (level) {
    console[level] = function () {
      var parts = [];
      for (var i = 0; i < arguments.length; i++) {
        var item = arguments[i];
        parts.push(typeof item === 'string' ? item : formatArg(item));
      }
      send('console', { level: level, text: parts.join(' ') });
    };
  });

  console.table = function (data) {
    send('console', { level: 'log', text: formatValue(data) });
  };

  window.addEventListener('error', function (event) {
    var msg = event.error ? formatValue(event.error) : (event.message || 'Erro desconhecido');
    send('console', { level: 'error', text: msg });
  });

  window.addEventListener('unhandledrejection', function (event) {
    send('console', { level: 'error', text: 'Promise rejeitada: ' + formatValue(event.reason) });
  });

  var AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;

  window.addEventListener('message', async function (event) {
    if (!event.data || event.data.type !== 'execute') return;
    runId = event.data.runId;
    var code = event.data.code || '';
    try {
      var fn = new AsyncFunction(code);
      var result = await fn();
      if (result !== undefined) {
        send('console', { level: 'return', text: formatArg(result) });
      }
      send('done', {});
    } catch (err) {
      send('console', { level: 'error', text: formatValue(err) });
      send('done', { error: true });
    }
  });

  window.parent.postMessage({ source: 'js-runner', type: 'ready' }, '*');
})();
<\/script>
</body>
</html>`;
}

export default function JsRunner({ code: initialCode, title = 'Exemplo executável', html, autoRun = false }: Props) {
  const cleanInitial = useMemo(() => initialCode.trim(), [initialCode]);
  const [source, setSource] = useState(cleanInitial);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [running, setRunning] = useState(false);
  const [hasRun, setHasRun] = useState(false);
  const [copied, setCopied] = useState(false);
  const [sandboxKey, setSandboxKey] = useState(0);
  const [isLightTheme, setIsLightTheme] = useState(false);

  const iframeRef = useRef<HTMLIFrameElement>(null);
  const pendingRunRef = useRef<{ runId: string; code: string } | null>(null);
  const timeoutRef = useRef<number | null>(null);
  const logIdRef = useRef(0);

  const lineCount = useMemo(() => source.split('\n').length, [source]);
  const isDirty = source !== cleanInitial;

  useEffect(() => {
    const syncTheme = () => {
      setIsLightTheme(document.documentElement.dataset.theme === 'light');
    };
    syncTheme();

    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    function handleMessage(event: MessageEvent) {
      const data = event.data;
      if (!data || data.source !== 'js-runner') return;
      if (iframeRef.current && event.source !== iframeRef.current.contentWindow) return;

      if (data.type === 'ready') {
        if (pendingRunRef.current && iframeRef.current?.contentWindow) {
          iframeRef.current.contentWindow.postMessage(
            {
              type: 'execute',
              runId: pendingRunRef.current.runId,
              code: pendingRunRef.current.code,
            },
            '*',
          );
        }
        return;
      }

      if (!pendingRunRef.current || data.runId !== pendingRunRef.current.runId) return;

      if (data.type === 'console') {
        const entry: LogEntry = {
          id: ++logIdRef.current,
          level: data.payload.level,
          text: data.payload.text,
        };
        setLogs((prev) => [...prev, entry]);
      } else if (data.type === 'done') {
        if (timeoutRef.current !== null) {
          window.clearTimeout(timeoutRef.current);
          timeoutRef.current = null;
        }
        setRunning(false);
      }
    }

    window.addEventListener('message', handleMessage);
    return () => {
      window.removeEventListener('message', handleMessage);
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (autoRun) {
      executeCode(cleanInitial);
    }
  }, [autoRun, cleanInitial]);

  function executeCode(codeToRun = source) {
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
    }

    const runId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    pendingRunRef.current = { runId, code: codeToRun };
    setLogs([]);
    setRunning(true);
    setHasRun(true);
    setSandboxKey((k) => k + 1);

    timeoutRef.current = window.setTimeout(() => {
      setRunning(false);
      setLogs((prev) => [
        ...prev,
        {
          id: ++logIdRef.current,
          level: 'error',
          text: 'Tempo limite de 3 segundos excedido (verifique se há um loop infinito).',
        },
      ]);
      pendingRunRef.current = null;
      setSandboxKey((k) => k + 1);
    }, 3000);
  }

  function handleReset() {
    setSource(cleanInitial);
    setLogs([]);
    setHasRun(false);
    setRunning(false);
    pendingRunRef.current = null;
    setSandboxKey((k) => k + 1);
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(source);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Ignore clipboard failure
    }
  }

  function handleKeyDown(event: KeyboardEvent) {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault();
      executeCode();
      return;
    }

    if (event.key === 'Tab') {
      event.preventDefault();
      const target = event.currentTarget as HTMLTextAreaElement;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const updated = source.slice(0, start) + '  ' + source.slice(end);
      setSource(updated);
      requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 2;
      });
    }
  }

  const sandboxSrcDoc = useMemo(
    () => buildSandboxDocument(html, isLightTheme),
    [html, isLightTheme],
  );

  return (
    <div class="my-6 rounded-xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
      <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--surface-elevated)] px-3.5 py-2.5">
        <div class="flex items-center gap-2 min-w-0">
          <span class="inline-block h-2.5 w-2.5 rounded-sm bg-[var(--js-yellow)] shrink-0" aria-hidden="true" />
          <span class="text-xs font-semibold tracking-wide text-[var(--text)] truncate">{title}</span>
        </div>

        <div class="flex items-center gap-1.5">
          {isDirty && (
            <button
              type="button"
              onClick={handleReset}
              class="btn-press rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer"
            >
              Resetar
            </button>
          )}

          <button
            type="button"
            onClick={handleCopy}
            class="btn-press rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer"
          >
            {copied ? 'Copiado' : 'Copiar'}
          </button>

          <button
            type="button"
            onClick={() => executeCode()}
            disabled={running}
            title="Executar código (Ctrl+Enter)"
            class="btn-press inline-flex items-center gap-1.5 rounded-md bg-[var(--js-yellow)] px-3 py-1 text-xs font-semibold text-[var(--js-yellow-ink)] hover:bg-[var(--js-yellow-hover)] disabled:opacity-60 cursor-pointer"
          >
            <svg class="h-3 w-3" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M8 5.14v14l11-7-11-7Z" />
            </svg>
            <span>{running ? 'Executando...' : 'Executar'}</span>
          </button>
        </div>
      </div>

      <div class="relative flex bg-[var(--code-bg)] font-mono text-[13px] leading-6">
        <div
          aria-hidden="true"
          class="select-none border-r border-[var(--border)] bg-[var(--code-bg)] py-3 pl-3 pr-2.5 text-right text-[12px] text-[var(--text-subtle)] tabular-nums"
        >
          {Array.from({ length: lineCount }, (_, idx) => (
            <div key={idx}>{idx + 1}</div>
          ))}
        </div>

        <textarea
          value={source}
          onInput={(e) => setSource((e.currentTarget as HTMLTextAreaElement).value)}
          onKeyDown={handleKeyDown}
          spellcheck={false}
          autocomplete="off"
          autocapitalize="off"
          rows={Math.max(3, Math.min(18, lineCount))}
          aria-label={`Editor de código: ${title}`}
          class="w-full resize-y bg-transparent py-3 px-3.5 font-mono text-[13px] leading-6 text-[var(--text)] focus:outline-none"
        />
      </div>

      {html && (
        <div class="border-t border-[var(--border)] bg-[var(--surface)]">
          <div class="border-b border-[var(--border)] px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-wider text-[var(--text-subtle)]">
            Pré-visualização DOM (isolada)
          </div>
          <iframe
            key={sandboxKey}
            ref={iframeRef}
            sandbox="allow-scripts"
            srcDoc={sandboxSrcDoc}
            title={`Preview isolado: ${title}`}
            class="w-full min-h-[112px] border-0 bg-transparent block"
          />
        </div>
      )}

      {!html && (
        <iframe
          key={sandboxKey}
          ref={iframeRef}
          sandbox="allow-scripts"
          srcDoc={sandboxSrcDoc}
          title={`Sandbox oculto: ${title}`}
          class="hidden"
          aria-hidden="true"
        />
      )}

      <div class="border-t border-[var(--border)] bg-[var(--surface-subtle)] px-3.5 py-2.5">
        <div class="flex items-center justify-between text-[11px] font-medium uppercase tracking-wider text-[var(--text-subtle)] mb-1.5">
          <span>Console</span>
          <span class="normal-case font-normal">Ctrl+Enter para executar</span>
        </div>

        {!hasRun ? (
          <p class="text-xs text-[var(--text-subtle)] font-mono">
            Clique em "Executar" para rodar este exemplo em escopo isolado.
          </p>
        ) : logs.length === 0 && !running ? (
          <p class="text-xs text-[var(--text-subtle)] font-mono">
            (Executado sem saída no console)
          </p>
        ) : (
          <ul class="space-y-1 font-mono text-[12.5px] leading-5">
            {logs.map((entry) => {
              const colorClass =
                entry.level === 'error'
                  ? 'text-[var(--danger)] bg-[var(--danger-bg)] border-[var(--danger-border)]'
                  : entry.level === 'warn'
                    ? 'text-[var(--warn)] bg-[var(--warn-bg)] border-[var(--warn-border)]'
                    : entry.level === 'return'
                      ? 'text-[var(--accent-text)] bg-[var(--accent-bg)] border-[var(--accent-border)]'
                      : 'text-[var(--text)] border-transparent';

              const prefix =
                entry.level === 'return'
                  ? '←'
                  : entry.level === 'error'
                    ? '!'
                    : entry.level === 'warn'
                      ? '▲'
                      : '›';

              return (
                <li
                  key={entry.id}
                  class={`flex items-start gap-2 rounded border px-2 py-0.5 whitespace-pre-wrap break-words ${colorClass}`}
                >
                  <span class="select-none opacity-70">{prefix}</span>
                  <span class="flex-1">{entry.text}</span>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
