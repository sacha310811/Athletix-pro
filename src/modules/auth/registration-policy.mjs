const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Vérifie la règle d'accès minimale d'ATHLETIX PRO.
 * La date de naissance est utilisée uniquement pour cette décision :
 * ce module ne la stocke pas et ne remplace pas une vérification d'âge adaptée.
 */
export function evaluateRegistrationEligibility({ birthDate, today = new Date() } = {}) {
  if (typeof birthDate !== 'string' || !DATE_PATTERN.test(birthDate)) {
    return Object.freeze({ eligible: false, reason: 'invalid_birth_date', ageGroup: null });
  }

  const [, yearText, monthText, dayText] = birthDate.match(DATE_PATTERN);
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  const parsed = new Date(Date.UTC(year, month - 1, day));

  if (parsed.getUTCFullYear() !== year || parsed.getUTCMonth() !== month - 1 ||
      parsed.getUTCDate() !== day) {
    return Object.freeze({ eligible: false, reason: 'invalid_birth_date', ageGroup: null });
  }

  const reference = today instanceof Date ? today : new Date(today);
  if (Number.isNaN(reference.getTime())) {
    throw new TypeError('Date de référence invalide.');
  }

  const nowYear = reference.getUTCFullYear();
  const nowMonth = reference.getUTCMonth() + 1;
  const nowDay = reference.getUTCDate();
  if (parsed.getTime() > Date.UTC(nowYear, nowMonth - 1, nowDay)) {
    return Object.freeze({ eligible: false, reason: 'birth_date_in_future', ageGroup: null });
  }

  let age = nowYear - year;
  if (nowMonth < month || (nowMonth === month && nowDay < day)) age--;

  if (age < 13) {
    return Object.freeze({ eligible: false, reason: 'minimum_age_13', ageGroup: null });
  }

  return Object.freeze({
    eligible: true,
    reason: null,
    ageGroup: age < 18 ? 'teen' : 'adult'
  });
}
