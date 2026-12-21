const MODULE_ID = /^[a-z][a-z0-9-]*$/;

export function createModuleRegistry() {
  const modules = new Map();
  return Object.freeze({
    register(module) {
      if (!module || !MODULE_ID.test(module.id || '') || !module.name ||
          !Array.isArray(module.capabilities)) {
        throw new TypeError('Définition de module invalide.');
      }
      if (modules.has(module.id)) throw new Error('Module déjà enregistré : ' + module.id);
      const safe = Object.freeze({
        id: module.id,
        name: String(module.name),
        capabilities: Object.freeze([...new Set(module.capabilities.map(String))]),
        enabled: module.enabled !== false
      });
      modules.set(safe.id, safe);
      return safe;
    },
    get(id) { return modules.get(id) || null; },
    list() { return [...modules.values()]; }
  });
}
