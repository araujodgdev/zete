type Host = {
  ExplorerModule?: {
    saveToLocalStorage?(key: string, value: string): void;
    readFromLocalStorage?(key: string): string | null;
  };
};

/* Lynx has no storage of its own: each host app exposes one. Without it, answers last until the app closes. */
function host() {
  'background only';
  return (NativeModules as Host).ExplorerModule;
}

export function read<T>(key: string, fallback: T): T {
  'background only';
  try {
    const value = host()?.readFromLocalStorage?.(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function write(key: string, value: unknown) {
  'background only';
  host()?.saveToLocalStorage?.(key, JSON.stringify(value));
}

export const canSave = () => {
  'background only';
  return !!host()?.saveToLocalStorage;
};
