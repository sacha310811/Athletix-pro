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
  primarySportId: 'strength',
  sports: [
    { sportId: 'strength', goals: ['Développer une technique maîtrisée'] },
    { sportId: 'running', discipline: '5 km', goals: ['Courir régulièrement'] },
    { sportId: 'hockey', position: 'Défenseur', experience: 'intermédiaire', goals: ['Progresser techniquement'] }
  ],
  weeklyAvailability: ['monday', 'wednesday', 'saturday'],
  equipment: ['Bâtons', 'Chaussures']
});
assert.equal(profile.primarySportId, 'strength');
assert.equal(store.load().sports.length, 3);
assert.deepEqual(new Set(store.load().sports.map(x => x.sportId)), new Set(['strength','running','hockey']));
assert.equal([...data.keys()][0], 'athletix-pro-profile:sport-profile-v1');
assert.throws(() => createSportProfile({ sports: [{ sportId: 'hockey' }, { sportId: 'hockey' }] }));
assert.throws(() => createSportProfile({ sports: [{ sportId: 'strength' }, { sportId: 'hockey' }] }));
assert.throws(() => createSportProfile({ sports: [{ sportId: 'running' }, { sportId: 'hockey' }] }));
assert.throws(() => createSportProfile({ sports: [{ sportId: 'strength' }, { sportId: 'running' }, { sportId: 'hockey' }, { sportId: 'tennis' }] }));
assert.throws(() => createSportProfile({ sports: [{ sportId: 'strength' }, { sportId: 'running' }], primarySportId: 'hockey' }));
assert.throws(() => createSportProfile({ sports: [{ sportId: 'strength' }, { sportId: 'running' }], weeklyAvailability: ['funday'] }));
store.clear();
assert.equal(store.load(), null);
console.log('Module profil sportif ATHLETIX PRO : tests réussis.');
