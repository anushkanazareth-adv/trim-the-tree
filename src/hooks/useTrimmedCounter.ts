import {useEffect, useState} from 'react';

const STORAGE_KEY = 'trim-the-tree:trimmed-count:2026';
const NAMESPACE = 'trim-the-tree-anushka-2026';
const KEY = 'trees-trimmed';
const HIT_URL = `https://abacus.jasoncameron.dev/hit/${NAMESPACE}/${KEY}`;

// Guard against React StrictMode double-mounting in development
let hasCountedThisPageLoad = false;

function readLocalCount(): number {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return 0;
    const parsed = Number.parseInt(raw, 10);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

function writeLocalCount(count: number) {
  try {
    window.localStorage.setItem(STORAGE_KEY, String(count));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function useTrimmedCounter(): number {
  const [trimmedCount, setTrimmedCount] = useState<number>(() => {
    const base = readLocalCount();
    if (!hasCountedThisPageLoad) {
      const next = base + 1;
      writeLocalCount(next);
      return next;
    }
    return base;
  });

  useEffect(() => {
    if (hasCountedThisPageLoad) return;
    hasCountedThisPageLoad = true;

    let cancelled = false;

    const hitSharedCounter = async () => {
      try {
        const res = await fetch(HIT_URL, {method: 'GET'});
        if (!res.ok) return;
        const data = (await res.json()) as {value?: unknown};
        if (
          !cancelled &&
          typeof data?.value === 'number' &&
          Number.isFinite(data.value) &&
          data.value >= 0
        ) {
          setTrimmedCount((current) => {
            const synced = Math.max(current, data.value as number);
            writeLocalCount(synced);
            return synced;
          });
        }
      } catch {
        // Offline or blocked: keep optimistic local visit count
      }
    };

    void hitSharedCounter();

    return () => {
      cancelled = true;
    };
  }, []);

  return trimmedCount;
}
