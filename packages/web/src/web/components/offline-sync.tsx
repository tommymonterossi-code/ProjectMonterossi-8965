import { useEffect, useMemo, useState } from 'react';

const KEY = 'tscoutid-offline-drafts-v1';

function loadDrafts(): Record<string, any> {
  try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; }
}

function saveDrafts(drafts: Record<string, any>) {
  localStorage.setItem(KEY, JSON.stringify(drafts));
}

export function useOfflineDraft(key: string, initialValue: any) {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const draftKey = useMemo(() => key, [key]);

  useEffect(() => {
    const on = () => setIsOnline(true);
    const off = () => setIsOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);

  const readDraft = () => {
    const drafts = loadDrafts();
    return drafts[draftKey] ?? initialValue;
  };

  const writeDraft = (value: any) => {
    const drafts = loadDrafts();
    drafts[draftKey] = value;
    saveDrafts(drafts);
  };

  const clearDraft = () => {
    const drafts = loadDrafts();
    delete drafts[draftKey];
    saveDrafts(drafts);
  };

  return { isOnline, readDraft, writeDraft, clearDraft };
}

export function useOfflineBanner() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  useEffect(() => {
    const on = () => setIsOnline(true);
    const off = () => setIsOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);
  return { isOnline };
}
