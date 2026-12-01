export interface StudyProgress {
  version: 1;
  completed: string[];
  lastVisited: string | null;
  updatedAt: string;
}

export const PROGRESS_STORAGE_KEY = 'js-moderno-progress-v1';
export const PROGRESS_EVENT = 'js-progress-change';

function createEmptyProgress(): StudyProgress {
  return {
    version: 1,
    completed: [],
    lastVisited: null,
    updatedAt: new Date().toISOString(),
  };
}

export function loadProgress(): StudyProgress {
  if (typeof window === 'undefined') {
    return createEmptyProgress();
  }

  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return createEmptyProgress();
    const parsed = JSON.parse(raw) as Partial<StudyProgress>;
    const completed = Array.isArray(parsed.completed)
      ? parsed.completed.filter((item): item is string => typeof item === 'string')
      : [];
    const lastVisited = typeof parsed.lastVisited === 'string' ? parsed.lastVisited : null;
    const updatedAt = typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString();

    return {
      version: 1,
      completed: Array.from(new Set(completed)),
      lastVisited,
      updatedAt,
    };
  } catch {
    return createEmptyProgress();
  }
}

export function saveProgress(next: StudyProgress): StudyProgress {
  const normalized: StudyProgress = {
    version: 1,
    completed: Array.from(new Set(next.completed)),
    lastVisited: next.lastVisited,
    updatedAt: new Date().toISOString(),
  };

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(normalized));
    } catch {
      // Ignore storage quota / private mode failures
    }
    window.dispatchEvent(new CustomEvent(PROGRESS_EVENT, { detail: normalized }));
  }

  return normalized;
}

export function markVisited(slug: string): StudyProgress {
  const current = loadProgress();
  if (current.lastVisited === slug) return current;
  return saveProgress({
    ...current,
    lastVisited: slug,
  });
}

export function toggleCompleted(slug: string): StudyProgress {
  const current = loadProgress();
  const exists = current.completed.includes(slug);
  const completed = exists
    ? current.completed.filter((item) => item !== slug)
    : [...current.completed, slug];

  return saveProgress({
    ...current,
    completed,
    lastVisited: slug,
  });
}

export function parseImportedProgress(rawJson: string, validSlugs: Set<string>): StudyProgress {
  const parsed = JSON.parse(rawJson) as Partial<StudyProgress>;
  if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.completed)) {
    throw new Error('Arquivo JSON inválido: propriedade "completed" ausente.');
  }

  const completed = parsed.completed.filter(
    (item): item is string => typeof item === 'string' && validSlugs.has(item),
  );
  const lastVisited =
    typeof parsed.lastVisited === 'string' && validSlugs.has(parsed.lastVisited)
      ? parsed.lastVisited
      : null;

  return saveProgress({
    version: 1,
    completed,
    lastVisited,
    updatedAt: new Date().toISOString(),
  });
}

export function resetProgress(): StudyProgress {
  return saveProgress(createEmptyProgress());
}
