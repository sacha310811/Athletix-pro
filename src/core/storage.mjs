/**
 * Namespaced storage adapter for ATHLETIX PRO modules.
 * The caller must pass the storage implementation; this module does not
 * access browser globals and is safe to test independently.
 */
export function createNamespacedStorage(storage, namespace) {
  if (!storage || typeof storage.getItem !== 'function' ||
      typeof storage.setItem !== 'function' ||
      typeof storage.removeItem !== 'function') {
    throw new TypeError('Un adaptateur de stockage valide est requis.');
  }
  const prefix = String(namespace || '').trim();
  if (!prefix || !/^[a-z0-9._-]+$/i.test(prefix)) {
    throw new TypeError('Espace de noms invalide.');
  }
  const keyFor = key => {
    const value = String(key || '').trim();
    if (!value || value.includes('..')) throw new TypeError('Clé de stockage invalide.');
    return prefix + ':' + value;
  };
  return Object.freeze({
    get(key, fallback = null) {
      const raw = storage.getItem(keyFor(key));
      if (raw === null) return fallback;
      try { return JSON.parse(raw); } catch { return fallback; }
    },
    set(key, value) {
      storage.setItem(keyFor(key), JSON.stringify(value));
    },
    remove(key) {
      storage.removeItem(keyFor(key));
    }
  });
}
