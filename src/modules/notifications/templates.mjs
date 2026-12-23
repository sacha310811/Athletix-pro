/** Banque ATHLETIX PRO : 10 formulations par sport et par catégorie. */
const SPORTS = {
  hockey: { name: 'hockey', action: 'tes gestes techniques et tes déplacements', match: 'ton match', recovery: 'tes jambes et tes épaules', focus: 'lecture du jeu et placement' },
  running: { name: 'course à pied', action: 'ton allure et ta foulée', match: 'ta course', recovery: 'tes jambes et ta mobilité', focus: 'régularité et gestion de l’allure' },
  strength: { name: 'renforcement', action: 'tes mouvements et ta technique', match: 'ton défi sportif', recovery: 'les groupes musculaires sollicités', focus: 'qualité du mouvement et contrôle' },
  football: { name: 'football', action: 'tes passes et tes déplacements', match: 'ton match', recovery: 'tes jambes et tes appuis', focus: 'placement et jeu collectif' },
  swimming: { name: 'natation', action: 'ta technique de nage et ta respiration', match: 'ta compétition', recovery: 'tes épaules et ta mobilité', focus: 'technique et régularité des longueurs' },
  cycling: { name: 'cyclisme', action: 'ton pédalage et ta cadence', match: 'ta sortie ou compétition', recovery: 'tes jambes et ta mobilité', focus: 'cadence et gestion de l’effort' },
  tennis: { name: 'tennis', action: 'ton jeu de jambes et tes frappes', match: 'ton match', recovery: 'tes épaules et tes appuis', focus: 'placement et régularité des échanges' },
  basketball: { name: 'basketball', action: 'tes appuis, tes passes et tes tirs', match: 'ton match', recovery: 'tes jambes et tes chevilles', focus: 'lecture du jeu et précision des gestes' }
};

const WORDING = {
  session: [
    s => `C’est bientôt l’heure de ta séance de ${s.name}. Prépare ${s.action}.`,
    s => `Rendez-vous avec ${s.name} ! Commence progressivement et reste concentré sur ${s.action}.`,
    s => `Ta séance approche. Pense à ton matériel et à ${s.action}.`,
    s => `Place à ${s.name} : échauffe-toi calmement, puis travaille ${s.action}.`,
    s => `Petit rappel sportif : ta séance de ${s.name} arrive. Priorité à une bonne technique.`,
    s => `Ton créneau de ${s.name} approche. Hydrate-toi et prends le temps de t’échauffer.`,
    s => `Prêt pour ${s.name} ? Aujourd’hui, avance à ton rythme et soigne ${s.action}.`,
    s => `Ta prochaine séance est proche. Organise-toi pour profiter pleinement de ${s.name}.`,
    s => `C’est le moment de te mettre en route pour ${s.name}. Progressivité et concentration !`,
    s => `Rappel ATHLETIX : ${s.name} au programme. Fais de la qualité ta priorité.`
  ],
  match: [
    s => `Ton rendez-vous approche : ${s.match}. Prépare ton équipement et concentre-toi.`,
    s => `Jour de compétition ! Pour ${s.name}, pense à ton échauffement et à ton organisation.`,
    s => `Bientôt ${s.match}. Reste calme, attentif et prêt à donner le meilleur de toi-même.`,
    s => `Le match approche. Vérifie tes affaires et prends le temps de bien t’échauffer.`,
    s => `C’est bientôt l’heure de ${s.match}. Fais confiance à ta préparation.`,
    s => `Rappel compétition : anticipe ton départ et garde une routine simple avant ${s.match}.`,
    s => `Ton événement sportif arrive. Hydratation, échauffement progressif et concentration.`,
    s => `Prêt pour ${s.match} ? Pense à communiquer et à rester engagé dans le jeu.`,
    s => `Le prochain défi de ${s.name} approche. Prépare-toi sans précipitation.`,
    s => `ATHLETIX te rappelle ${s.match}. Profite du jeu et respecte ton rythme.`
  ],
  recovery: [
    s => `Place à la récupération : laisse souffler ${s.recovery}.`,
    s => `Aujourd’hui, prends le temps de récupérer après ${s.name}. Le repos fait partie du progrès.`,
    s => `Rappel récupération : mobilité douce si tu en as envie, hydratation et repos.`,
    s => `Accorde-toi une journée plus légère. Écoute tes sensations et récupère tranquillement.`,
    s => `La récupération compte aussi. Évite de forcer si la fatigue est présente.`,
    s => `Prends un moment pour relâcher ${s.recovery}. Pas besoin d’en faire trop aujourd’hui.`,
    s => `Ton corps assimile le travail réalisé : privilégie le sommeil et une récupération calme.`,
    s => `Journée récupération : bouger doucement est possible, mais le repos reste prioritaire.`,
    s => `Après tes efforts en ${s.name}, laisse-toi le temps de retrouver de bonnes sensations.`,
    s => `Petit rappel : récupérer fait partie de l’entraînement. Respecte tes limites aujourd’hui.`
  ],
  weekly: [
    s => `Ton point hebdomadaire ${s.name} est prêt : regarde tes séances et tes progrès.`,
    s => `Fin de semaine sportive : prends un instant pour revoir ce qui s’est bien passé en ${s.name}.`,
    s => `Bilan de la semaine : repère une réussite et un point à travailler en ${s.name}.`,
    s => `Ton récapitulatif ${s.name} t’attend. Pense aussi à prévoir des moments de repos.`,
    s => `Une semaine de plus dans ton parcours ${s.name}. Consulte ton historique et ton planning.`,
    s => `Fais le point sur ta régularité en ${s.name}, sans oublier la récupération.`,
    s => `Ton bilan ATHLETIX est l’occasion de célébrer tes efforts et d’ajuster ton planning.`,
    s => `Regarde les séances réalisées cette semaine et choisis un objectif réaliste pour la suite.`,
    s => `Petit bilan sportif : qu’as-tu appris cette semaine en ${s.name} ?`,
    s => `Prépare la semaine à venir en gardant un équilibre entre entraînement et repos.`
  ],
  coach: [
    s => `Conseil du coach : travaille ${s.focus} avec patience, pas dans la précipitation.`,
    s => `Astuce ${s.name} : privilégie un geste bien maîtrisé plutôt que de vouloir aller trop vite.`,
    s => `Le conseil du jour : échauffe-toi progressivement avant tout effort intense.`,
    s => `Pense à adapter ta séance à ton énergie du jour. La régularité se construit dans la durée.`,
    s => `Conseil ATHLETIX : fixe-toi un objectif simple et vérifie que ta technique reste propre.`,
    s => `Garde une bonne hydratation et fais des pauses lorsque tu en ressens le besoin.`,
    s => `Astuce du coach : la qualité, l’écoute de soi et la constance comptent davantage que la précipitation.`,
    s => `En ${s.name}, observe ce qui fonctionne et progresse étape par étape.`,
    s => `N’oublie pas : une bonne séance commence par un échauffement adapté.`,
    s => `Conseil du jour : respecte les temps de repos et signale toute douleur inhabituelle à un adulte ou encadrant.`
  ]
};

export const NOTIFICATION_CATEGORIES = Object.freeze(Object.keys(WORDING));
export const NOTIFICATION_SPORTS = Object.freeze(Object.keys(SPORTS));

export function getNotificationTemplates(sportId, category) {
  const sport = SPORTS[sportId] || { name: String(sportId || 'sport'), action: 'ta technique', match: 'ton événement sportif', recovery: 'ton corps', focus: 'ta technique et ta régularité' };
  const templates = WORDING[category];
  if (!templates) return [];
  return templates.map(make => make(sport));
}

export function pickNotificationMessage(sportId, category, seed = '') {
  const templates = getNotificationTemplates(sportId, category);
  if (!templates.length) return '';
  const text = String(seed);
  const dateMatch = text.match(/(\\d{4}-\\d{2}-\\d{2})/);
  if (dateMatch) {
    const day = Math.floor(Date.parse(dateMatch[1] + 'T00:00:00Z') / 86400000);
    const identity = String(sportId) + '|' + String(category);
    let offset = 2166136261;
    for (const char of identity) { offset ^= char.charCodeAt(0); offset = Math.imul(offset, 16777619); }
    return templates[((day + (offset >>> 0)) >>> 0) % templates.length];
  }
  let hash = 2166136261;
  for (const char of text) { hash ^= char.charCodeAt(0); hash = Math.imul(hash, 16777619); }
  return templates[(hash >>> 0) % templates.length];
}

export function validateNotificationTemplateBank() {
  for (const sport of NOTIFICATION_SPORTS) {
    for (const category of NOTIFICATION_CATEGORIES) {
      const templates = getNotificationTemplates(sport, category);
      if (templates.length !== 10 || new Set(templates).size !== 10) throw new Error(`Banque de notifications invalide : ${sport}/${category}`);
    }
  }
  return NOTIFICATION_SPORTS.length * NOTIFICATION_CATEGORIES.length * 10;
}
