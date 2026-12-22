import { createNamespacedStorage } from '../../core/storage.mjs';

const DAY_IDS = new Set(['monday','tuesday','wednesday','thursday','friday','saturday','sunday']);
const SPORT_ID = /^[a-z0-9-]{2,32}$/;

function cleanText(value, max, label) {
  const text = String(value ?? '').trim();
  if (text.length > max) throw new TypeError(label + ' trop long.');
  return text;
}

/**
 * Profil sportif indépendant de l'interface.
 * Ne stocke volontairement aucune donnée médicale ou donnée de santé.
 */
export function createSportProfile(input = {}) {
  const sportsInput = Array.isArray(input.sports) ? input.sports : [];
  if (sportsInput.length < 2 || sportsInput.length > 3) {
    throw new TypeError('Choisis 2 ou 3 sports, avec la musculation et la course à pied obligatoires.');
  }

  const seen = new Set();
  const sports = sportsInput.map(item => {
    const id = String(item?.sportId ?? '').trim().toLowerCase();
    if (!SPORT_ID.test(id) || seen.has(id)) throw new TypeError('Sport invalide ou en double.');
    seen.add(id);
    return Object.freeze({
      sportId: id,
      discipline: cleanText(item?.discipline, 50, 'Discipline'),
      position: cleanText(item?.position, 50, 'Position'),
      experience: cleanText(item?.experience, 30, 'Expérience'),
      goals: Object.freeze((Array.isArray(item?.goals) ? item.goals : [])
        .slice(0, 8).map(goal => cleanText(goal, 80, 'Objectif')).filter(Boolean))
    });
  });

  if (!seen.has('strength') || !seen.has('running')) {
    throw new TypeError('La musculation et la course à pied sont obligatoires.');
  }

  const primarySportId = String(input.primarySportId ?? sports[0].sportId).trim().toLowerCase();
  if (!seen.has(primarySportId)) throw new TypeError('Le sport principal doit faire partie des sports choisis.');

  const availabilityInput = Array.isArray(input.weeklyAvailability) ? input.weeklyAvailability : [];
  const weeklyAvailability = [...new Set(availabilityInput.map(day => String(day).toLowerCase()))];
  if (weeklyAvailability.some(day => !DAY_IDS.has(day))) throw new TypeError('Jour de disponibilité invalide.');

  const equipment = [...new Set((Array.isArray(input.equipment) ? input.equipment : [])
    .slice(0, 20).map(item => cleanText(item, 50, 'Matériel')).filter(Boolean))];

  return Object.freeze({
    version: 1,
    primarySportId,
    sports: Object.freeze(sports),
    weeklyAvailability: Object.freeze(weeklyAvailability),
    equipment: Object.freeze(equipment),
    updatedAt: input.updatedAt ? new Date(input.updatedAt).toISOString() : new Date().toISOString()
  });
}

/** Store séparé : aucune lecture/écriture des anciennes clés ATHLETIX. */
export function createSportProfileStore(storage) {
  const db = createNamespacedStorage(storage, 'athletix-pro-profile');
  const KEY = 'sport-profile-v1';
  return Object.freeze({
    load() {
      const value = db.get(KEY);
      if (!value || value.version !== 1) return null;
      try { return createSportProfile(value); } catch { return null; }
    },
    save(profile) {
      const valid = createSportProfile(profile);
      db.set(KEY, valid);
      return valid;
    },
    clear() { db.remove(KEY); }
  });
}
