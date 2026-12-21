import assert from 'node:assert/strict';
import { createSportProfile, createSportProfileStore } from '../src/modules/profile/sport-profile.mjs';

const data = new Map();
const storage = {
  getItem: key => data.has(key) ? data.get(key) : null,
  setItem: (key, value) => data.set(key, value),
  removeItem: key => data.delete(key)
};
const store = createSportProfileStore(storage);
const profile = store.save({
  primarySportId: 'hockey',
  sports: [
    { sportId: 'hockey', position: 'Défenseur', experience: 'intermédiaire', goals: ['Progresser techniquement'] },
    { sportId: 'running', discipline: '5 km', goals: ['Courir régulièrement'] }
  ],
  weeklyAvailability: ['monday', 'wednesday', 'saturday'],
  equipment: ['Bâtons', 'Chaussures']
});
assert.equal(profile.primarySportId, 'hockey');
assert.equal(store.load().sports.length, 2);
assert.equal([...data.keys()][0], 'athletix-pro-profile:sport-profile-v1');
assert.throws(() => createSportProfile({ sports: [{ sportId: 'hockey' }, { sportId: 'hockey' }] }));
assert.throws(() => createSportProfile({ sports: [{ sportId: 'hockey' }], primarySportId: 'running' }));
assert.throws(() => createSportProfile({ sports: [{ sportId: 'hockey' }], weeklyAvailability: ['funday'] }));
store.clear();
assert.equal(store.load(), null);
console.log('Module profil sportif ATHLETIX PRO : tests réussis.');
