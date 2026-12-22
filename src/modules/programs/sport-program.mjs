const DAYS = [
  ['monday','Lundi'],['tuesday','Mardi'],['wednesday','Mercredi'],
  ['thursday','Jeudi'],['friday','Vendredi'],['saturday','Samedi'],['sunday','Dimanche']
];

const TEMPLATES = {
  hockey: [
    ['Technique individuelle','Conduite, contrôle et passes','Travail technique maîtrisé avec pauses régulières.',35],
    ['Jeu et déplacements','Déplacements, placement et prise d’information','Travail de coordination et de lecture du jeu.',40],
    ['Préparation générale','Mobilité, stabilité et coordination','Séance complémentaire légère, sans chercher l’épuisement.',30]
  ],
  football: [
    ['Technique individuelle','Contrôle, passes et conduite','Travail technique maîtrisé avec pauses régulières.',35],
    ['Déplacements et jeu','Coordination, placement et prise d’information','Travail progressif adapté au niveau.',40],
    ['Préparation générale','Mobilité et stabilité','Séance complémentaire légère.',30]
  ],
  running: [
    ['Endurance facile','Courir à une allure confortable','Rester capable de parler et privilégier la régularité.',25],
    ['Technique de course','Coordination et aisance','Courte séance technique, sans sprint maximal.',25],
    ['Sortie tranquille','Endurance à allure facile','Adapter la durée aux sensations et récupérer ensuite.',35]
  ],
  swimming: [
    ['Technique','Aisance et coordination dans l’eau','Privilégier la qualité du mouvement et les pauses.',30],
    ['Endurance facile','Nage continue à allure confortable','Adapter le volume à l’expérience et à la récupération.',30],
    ['Séance variée','Technique et nage libre','Garder une intensité maîtrisée.',30]
  ],
  cycling: [
    ['Sortie facile','Pédalage souple et régulier','Choisir un parcours adapté et respecter les règles de sécurité.',30],
    ['Technique','Cadence et maîtrise du vélo','Travail progressif sur un espace adapté.',30],
    ['Endurance tranquille','Sortie à allure confortable','Éviter de chercher la performance à chaque sortie.',40]
  ],
  tennis: [
    ['Technique','Régularité des frappes','Séance technique avec pauses et objectifs simples.',35],
    ['Déplacements','Coordination et placement','Rester fluide et privilégier la maîtrise.',30],
    ['Service et précision','Geste et contrôle','Volume modéré et récupération suffisante.',30]
  ],
  basketball: [
    ['Technique individuelle','Dribble et passes','Travail technique progressif.',35],
    ['Tirs et coordination','Placement et précision','Alterner les séries courtes et les pauses.',30],
    ['Jeu et déplacements','Coordination et lecture du jeu','Séance maîtrisée adaptée au niveau.',35]
  ],
  strength: [
    ['Renforcement général','Technique, mobilité et stabilité','Mouvements maîtrisés, sans charge maximale ni recherche de l’échec.',30],
    ['Renforcement complémentaire','Coordination et contrôle du mouvement','Garder une exécution confortable et demander conseil en cas de doute.',30]
  ]
};

const LEVEL_LABELS = {
  beginner: 'Débutant', intermediate: 'Intermédiaire',
  advanced: 'Avancé', returning: 'Reprise'
};

export function buildSportProgram({ sport, sportLabel, goals = [], level = 'beginner', availableDays = [] } = {}) {
  const sportId = String(sport || '').trim().toLowerCase();
  if (!sportId) throw new TypeError('Le sport est obligatoire.');
  const validLevel = Object.hasOwn(LEVEL_LABELS, level) ? level : 'beginner';
  const dayKeys = [...new Set((availableDays || []).filter(day => DAYS.some(([key]) => key === day)))];
  if (!dayKeys.length) throw new TypeError('Ajoute au moins un jour disponible dans ton profil.');
  const ordered = DAYS.map(([key]) => key).filter(key => dayKeys.includes(key));
  const templates = TEMPLATES[sportId] || [
    ['Technique','Apprentissage et maîtrise','Travail progressif adapté à la discipline.',30],
    ['Pratique','Mise en application','Séance à allure maîtrisée avec des pauses.',35],
    ['Préparation générale','Mobilité et coordination','Complément léger et récupération.',25]
  ];
  const maxSessions = sportId === 'strength' ? 2 : 3;
  const count = Math.min(ordered.length, templates.length, maxSessions);
  const selectedDays = count === 1 ? [ordered[0]] :
    Array.from({length:count}, (_,i) => ordered[Math.round(i*(ordered.length-1)/(count-1))]);
  const goal = (goals || []).map(x => String(x).trim()).filter(Boolean).slice(0,5).join(', ') || 'Progression générale';
  const sessions = selectedDays.map((day,index) => {
    const [title,focus,description,duration] = templates[index];
    const label = DAYS.find(([key]) => key === day)?.[1] || day;
    return {
      day, day_label: label, title, focus, description,
      duration_minutes: duration,
      order: index + 1
    };
  });
  const title = 'Programme ' + (sportLabel || sportId) + ' · ' + (LEVEL_LABELS[validLevel] || 'Débutant');
  return {
    title,
    goal,
    level: validLevel,
    schedule: sessions.map(({day,day_label,order}) => ({day,day_label,order})),
    program_data: {
      version: 1,
      sport_id: sportId,
      level_label: LEVEL_LABELS[validLevel],
      generated_at: new Date().toISOString(),
      sessions,
      recovery: 'Les jours libres restent des jours de repos ou de récupération douce. Une séance prévue peut être déplacée ou annulée si la fatigue, une gêne ou les autres entraînements le justifient.',
      safety: sportId === 'strength'
        ? 'Privilégier la technique et les mouvements maîtrisés. Pas de charge maximale ni d’entraînement à l’échec. Demander l’avis d’un adulte ou d’un entraîneur qualifié.'
        : 'Garder une intensité adaptée, faire des pauses et tenir compte des autres entraînements et de la récupération.'
    }
  };
}

export function formatProgramLevel(level) {
  return LEVEL_LABELS[level] || LEVEL_LABELS.beginner;
}
