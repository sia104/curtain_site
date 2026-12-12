import { brand } from '../brand';
import { cloneConfig, defaultConfig, parseConfig, type DesignConfig } from './config';

/** Only the non-sensitive curtain configuration is stored locally. Photos and contact details never are. */
export const STORAGE_KEY = `${brand.storagePrefix}:design:v1`;

export function loadConfig(storage: Pick<Storage, 'getItem'> | undefined = safeStorage()): DesignConfig {
  try {
    const raw = storage?.getItem(STORAGE_KEY);
    return raw ? parseConfig(JSON.parse(raw)) : cloneConfig(defaultConfig);
  } catch {
    return cloneConfig(defaultConfig);
  }
}

export function saveConfig(config: DesignConfig, storage: Pick<Storage, 'setItem'> | undefined = safeStorage()): void {
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify(config));
  } catch {
    /* storage unavailable (private mode, quota): the design still works in memory */
  }
}

export function clearConfig(storage: Pick<Storage, 'removeItem'> | undefined = safeStorage()): void {
  try {
    storage?.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
}

function safeStorage(): Storage | undefined {
  try {
    return typeof window === 'undefined' ? undefined : window.localStorage;
  } catch {
    return undefined;
  }
}
