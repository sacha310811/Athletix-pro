import assert from 'node:assert/strict';
import { BUILT_IN_SPORTS, SPORT_BY_ID, createSportEntry } from '../src/modules/sports/catalog.mjs';

const expected = ['hockey','running','strength','football','swimming','cycling','tennis','basketball'];
assert.deepEqual(BUILT_IN_SPORTS.map(sport => sport.id), expected);
assert.equal(Object.keys(SPORT_BY_ID).length, expected.length);
for (const sport of BUILT_IN_SPORTS) {
  assert.ok(sport.name.length >= 2);
  assert.ok(sport.activityTypes.length >= 3);
  assert.ok(sport.positionHint.length > 5);
  assert.equal(sport.configurable, true);
}
assert.ok(Object.isFrozen(BUILT_IN_SPORTS));
assert.ok(Object.isFrozen(SPORT_BY_ID.hockey.activityTypes));
assert.equal(createSportEntry({id:'badminton',name:'Badminton'}).custom,true);
assert.throws(()=>createSportEntry({id:'!',name:'X'}),/Identifiant/);
console.log('Catalogue multisport : validations réussies.');
