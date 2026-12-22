import assert from 'node:assert/strict';
import { createNamespacedStorage } from '../src/core/storage.mjs';
import { createModuleRegistry } from '../src/core/module-registry.mjs';
import { BUILT_IN_SPORTS, createSportEntry } from '../src/modules/sports/catalog.mjs';
import { createSportProfile, createSportProfileStore } from '../src/modules/profile/sport-profile.mjs';

const map = new Map();
const adapter = {
  getItem: key => map.has(key) ? map.get(key) : null,
  setItem: (key, value) => map.set(key, value),
  removeItem: key => map.delete(key)
};
const a = createNamespacedStorage(adapter, 'athletix-pro-user');
const b = createNamespacedStorage(adapter, 'athletix-pro-other');
a.set('profile', { theme: 'dark' });
assert.deepEqual(a.get('profile'), { theme: 'dark' });
assert.equal(b.get('profile'), null);
a.remove('profile');
assert.equal(a.get('profile'), null);

const registry = createModuleRegistry();
registry.register({ id: 'sports', name: 'Sports', capabilities: ['catalog', 'catalog'] });
assert.equal(registry.get('sports').capabilities.length, 1);
assert.throws(() => registry.register({ id: 'sports', name: 'Duplicate', capabilities: [] }));
assert.deepEqual(BUILT_IN_SPORTS.map(x => x.id), ['hockey', 'running', 'strength', 'football', 'swimming', 'cycling', 'tennis', 'basketball']);
assert.equal(createSportEntry({ id: 'swimming', name: 'Natation' }).custom, true);
assert.throws(() => createSportEntry({ id: 'bad id', name: 'Invalid' }));
const profileStore = createSportProfileStore(adapter);
const sportProfile = profileStore.save({
  primarySportId: 'strength',
  sports: [{ sportId: 'strength' }, { sportId: 'running' }, { sportId: 'hockey', position: 'Défenseur' }],
  weeklyAvailability: ['monday', 'saturday'],
  equipment: ['Bâton']
});
assert.equal(profileStore.load().sports.length, 3);
assert.equal(sportProfile.primarySportId, 'strength');
assert.throws(() => createSportProfile({ sports: [{ sportId: 'hockey' }, { sportId: 'hockey' }] }));
profileStore.clear();
assert.equal(profileStore.load(), null);

console.log('Architecture ATHLETIX PRO : tests réussis.');
