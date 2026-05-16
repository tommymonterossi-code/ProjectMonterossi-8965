const KEY = "tscoutid-offline-drafts-v1";

export function loadOfflineDrafts(): Record<string, any> {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "{}");
  } catch {
    return {};
  }
}

export function saveOfflineDraft(key: string, value: any) {
  const drafts = loadOfflineDrafts();
  drafts[key] = value;
  localStorage.setItem(KEY, JSON.stringify(drafts));
}

export function readOfflineDraft<T>(key: string, fallback: T): T {
  const drafts = loadOfflineDrafts();
  return (drafts[key] ?? fallback) as T;
}

export function clearOfflineDraft(key: string) {
  const drafts = loadOfflineDrafts();
  delete drafts[key];
  localStorage.setItem(KEY, JSON.stringify(drafts));
}
