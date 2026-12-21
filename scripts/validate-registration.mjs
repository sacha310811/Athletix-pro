import assert from 'node:assert/strict';
import { evaluateRegistrationEligibility } from '../src/modules/auth/registration-policy.mjs';

const today = new Date('2026-12-21T12:00:00Z');
assert.deepEqual(
  evaluateRegistrationEligibility({ birthDate: '2013-12-21', today }),
  { eligible: true, reason: null, ageGroup: 'teen' }
);
assert.deepEqual(
  evaluateRegistrationEligibility({ birthDate: '2014-12-22', today }),
  { eligible: false, reason: 'minimum_age_13', ageGroup: null }
);
assert.deepEqual(
  evaluateRegistrationEligibility({ birthDate: '2000-01-01', today }),
  { eligible: true, reason: null, ageGroup: 'adult' }
);
assert.equal(
  evaluateRegistrationEligibility({ birthDate: '2027-01-01', today }).reason,
  'birth_date_in_future'
);
assert.equal(
  evaluateRegistrationEligibility({ birthDate: '2013-02-30', today }).reason,
  'invalid_birth_date'
);
assert.equal(
  evaluateRegistrationEligibility({ birthDate: '21/12/2013', today }).reason,
  'invalid_birth_date'
);

console.log('Politique d’inscription ATHLETIX PRO : tests réussis.');
