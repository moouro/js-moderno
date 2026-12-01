# JS Moderno — Guia Prático de JavaScript

Plataforma de estudo e referência técnica sobre **JavaScript moderno** em Português (pt-BR), estruturada como um guia progressivo do zero até o domínio das Web APIs no navegador.

Todo o conteúdo segue as especificações atuais do ECMAScript (ES2023–ES2026) e o **Web Platform Baseline**, deixando padrões obsoletos restritos a comparativos explicativos de migração.

---

## Recursos da Plataforma

- **Navegação guiada e enxuta:** barra lateral em acordeão mantendo aberta apenas a fase da lição atual, combinada com navegação sequencial (`← Módulo Anterior` / `Próximo Módulo →`) no rodapé de cada página.
- **Executor de código inline (`JsRunner`):** editor editável com numeração de linhas, suporte a `Tab` e atalho `Ctrl+Enter` que executa exemplos em um `<iframe>` isolado (`sandbox="allow-scripts"`), capturando `console.log`, retornos, exceções e alterações de DOM ao vivo.
- **Comparativos práticos:** blocos lado a lado contrapondo armadilhas comuns e código legado frente à abordagem moderna recomendada.
- **Selos Baseline:** indicador discreto de suporte nos navegadores (`Widely available`, `Newly available` e recursos em adoção).
- **Busca rápida local (`Ctrl+K` / `Cmd+K`):** pesquisa instantânea em memória por módulo, método ou palavra-chave, sem dependência de servidor.
- **Progresso local portátil:** acompanhamento de módulos concluídos salvo em `localStorage`, com botão **"Continuar de onde parei"** na página inicial e exportação/restauração em JSON.
- **Tema escuro padrão:** paleta baseada no amarelo oficial do JavaScript (`#F7DF1E`) sobre superfícies escuras neutras, com alternância para tema claro sem flash visual no carregamento.

---

## Grade Curricular (7 Fases · 29 Módulos)

| Fase | Tema | Módulos |
| --- | --- | --- |
| 1 | Fundamentos da Linguagem | Execução no navegador (`type="module"`), variáveis e primitivos, operadores (`===`, `??`, `?.`) e laços |
| 2 | Funções, Escopo e Erros | Funções modernas e rest, escopo léxico/TDZ, closures/factories e tratamento de erros com `{ cause }` |
| 3 | Estruturas de Dados e Manipulação | Strings/`Intl`/`RegExp.escape()`, `structuredClone()`, arrays imutáveis/`Object.groupBy()`, `Map`/`Set` e Iterator Helpers |
| 4 | Contexto, Classes e Módulos | `this`/`bind`, protótipos, classes com campos `#privados`, ES Modules, Import Attributes e padrões Vanilla JS |
| 5 | Assincronicidade, Event Loop e Rede | Event Loop/Microtasks, Promises (`allSettled`, `withResolvers`, `try`), `async/await` e `fetch` + `AbortSignal` |
| 6 | DOM, Eventos e Formulários | Árvore DOM e `replaceChildren()`, delegação com `AbortController`, `FormData`/validação e `IntersectionObserver`/`ResizeObserver` |
| 7 | Web APIs Modernas e Dados | `URL`/`TextEncoder`/`Blob`, Web Storage/IndexedDB, `Clipboard`/`Web Crypto`/`Workers`/`Navigation API` e `Intl`/`Temporal` |

Inclui também a página `/cheatsheet` com consulta rápida de operadores, métodos não-mutáveis, padrões de `fetch`, manipulação segura de DOM e tabela resumo ES2023–ES2026.

---

## Stack e Estrutura

- **Framework:** Astro 5 (geração estática) + `@astrojs/mdx` (Content Collections com validação Zod)
- **Ilhas interativas:** Preact (`@astrojs/preact`)
- **Estilização e destaque de sintaxe:** Tailwind CSS v4 (`@tailwindcss/vite`) + Shiki dual-theme
- **Linguagem:** TypeScript (strict)

```text
src/
├── components/        # JsRunner, SearchModal, SidebarAccordion, CodeCompare, BaselineBadge
├── content/lessons/   # 29 módulos MDX organizados de fase-01/ a fase-07/
├── layouts/           # BaseLayout com controle de tema sem FOUC e cabeçalho enxuto
├── lib/               # Helpers da grade curricular e persistência de progresso
├── pages/             # Página inicial, /licoes/[slug], /cheatsheet e /search-index.json
└── styles/            # Tokens de tema, tipografia técnica e transições
```

---

## Como Executar Localmente

Pré-requisito: Node.js 20+.

```bash
# Instalar dependências
npm install

# Iniciar servidor de desenvolvimento
npm run dev

# Checar tipos e conteúdo MDX
npm run check

# Gerar build estático de produção
npm run build
```
