/**
 * Catalogue de départ. Les sports sont des modules configurables,
 * pas des catégories codées en dur dans les écrans.
 */
export const BUILT_IN_SPORTS = Object.freeze([
  Object.freeze({ id: 'hockey', name: 'Hockey', kind: 'team', configurable: true }),
  Object.freeze({ id: 'running', name: 'Course à pied', kind: 'individual', configurable: true }),
  Object.freeze({ id: 'strength', name: 'Renforcement', kind: 'training', configurable: true })
]);

export function createSportEntry({ id, name, kind = 'custom' }) {
  const sportId = String(id || '').trim().toLowerCase();
  const sportName = String(name || '').trim();
  if (!/^[a-z0-9-]{2,32}$/.test(sportId)) throw new TypeError('Identifiant de sport invalide.');
  if (sportName.length < 2 || sportName.length > 50) throw new TypeError('Nom de sport invalide.');
  return Object.freeze({ id: sportId, name: sportName, kind: String(kind), configurable: true, custom: true });
}
