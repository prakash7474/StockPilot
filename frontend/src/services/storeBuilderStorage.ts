import type { StoreConfiguration } from '@/types';

export const STORE_BUILDER_STORAGE_KEY = 'stockpilot.store-builder.v1';

function hasWindow(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

function readAll(): StoreConfiguration[] {
  if (!hasWindow()) return [];
  try {
    const raw = window.localStorage.getItem(STORE_BUILDER_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter((item): item is StoreConfiguration => {
        return Boolean(item && typeof item === 'object' && 'id' in item && 'name' in item);
      });
    }
    if (parsed && typeof parsed === 'object' && 'id' in parsed) {
      return [parsed as StoreConfiguration];
    }
    return [];
  } catch {
    return [];
  }
}

function writeAll(configurations: StoreConfiguration[]): void {
  if (!hasWindow()) return;
  try {
    window.localStorage.setItem(STORE_BUILDER_STORAGE_KEY, JSON.stringify(configurations));
  } catch {
    // Storage can be unavailable in private mode. The builder still works without it.
  }
}

export function listSavedStoreConfigurations(): StoreConfiguration[] {
  return readAll().sort((a, b) => (b.savedAt ?? '').localeCompare(a.savedAt ?? ''));
}

export function loadLatestStoreConfiguration(): StoreConfiguration | undefined {
  return listSavedStoreConfigurations()[0];
}

/** Save a configuration to this browser only. No server call is made. */
export function saveStoreConfiguration(config: StoreConfiguration): StoreConfiguration {
  const now = new Date().toISOString();
  const saved: StoreConfiguration = { ...config, updatedAt: now, savedAt: now };
  const others = readAll().filter((item) => item.id !== saved.id);
  writeAll([saved, ...others]);
  return saved;
}

export function deleteSavedStoreConfiguration(id: string): void {
  writeAll(readAll().filter((item) => item.id !== id));
}

export function clearStoreBuilderStorage(): void {
  if (!hasWindow()) return;
  try {
    window.localStorage.removeItem(STORE_BUILDER_STORAGE_KEY);
  } catch {
    // Ignore storage errors.
  }
}