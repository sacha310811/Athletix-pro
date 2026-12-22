/**
 * Catalogue central des sports ATHLETIX PRO.
 * Chaque sport conserve son vocabulaire d'activités et ses indications de profil.
 * Les sports personnalisés restent acceptés par createSportEntry().
 */
const freezeSport = sport => Object.freeze({
  ...sport,
  activityTypes: Object.freeze([...sport.activityTypes]),
  configurable: true
});

export const BUILT_IN_SPORTS = Object.freeze([
  freezeSport({ id:'hockey', name:'Hockey', kind:'team', positionHint:'Poste : défenseur, milieu, attaquant, gardien…', activityTypes:['Technique','Tactique','Match','Condition physique','Récupération'] }),
  freezeSport({ id:'running', name:'Course à pied', kind:'endurance', positionHint:'Distance ou discipline : 5 km, 10 km, trail, sprint…', activityTypes:['Endurance','Fractionné','Sortie longue','Course','Récupération'] }),
  freezeSport({ id:'strength', name:'Renforcement', kind:'training', positionHint:'Spécialité : force, préparation physique, mobilité…', activityTypes:['Renforcement général','Haut du corps','Bas du corps','Mobilité','Récupération'] }),
  freezeSport({ id:'football', name:'Football', kind:'team', positionHint:'Poste : défenseur, milieu, attaquant, gardien…', activityTypes:['Technique','Tactique','Match','Condition physique','Récupération'] }),
  freezeSport({ id:'swimming', name:'Natation', kind:'endurance', positionHint:'Nage ou distance : libre, dos, 100 m, 400 m…', activityTypes:['Endurance','Technique','Vitesse','Séance libre','Récupération'] }),
  freezeSport({ id:'cycling', name:'Cyclisme', kind:'endurance', positionHint:'Discipline : route, VTT, piste, gravel…', activityTypes:['Endurance','Sortie route','VTT','Technique','Récupération'] }),
  freezeSport({ id:'tennis', name:'Tennis', kind:'racket', positionHint:'Pratique : simple, double…', activityTypes:['Technique','Match','Service','Déplacements','Récupération'] }),
  freezeSport({ id:'basketball', name:'Basketball', kind:'team', positionHint:'Poste : meneur, arrière, ailier, pivot…', activityTypes:['Technique','Tactique','Match','Tirs','Condition physique'] })
]);

export const SPORT_BY_ID = Object.freeze(Object.fromEntries(BUILT_IN_SPORTS.map(sport => [sport.id, sport])));

export function createSportEntry({ id, name, kind = 'custom' }) {
  const sportId = String(id || '').trim().toLowerCase();
  const sportName = String(name || '').trim();
  if (!/^[a-z0-9-]{2,32}$/.test(sportId)) throw new TypeError('Identifiant de sport invalide.');
  if (sportName.length < 2 || sportName.length > 50) throw new TypeError('Nom de sport invalide.');
  return Object.freeze({ id: sportId, name: sportName, kind: String(kind), configurable: true, custom: true });
}
