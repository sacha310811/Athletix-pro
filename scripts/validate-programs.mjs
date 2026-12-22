import assert from 'node:assert/strict';
import { buildSportProgram, formatProgramLevel } from '../src/modules/programs/sport-program.mjs';
import { buildPlannedSessionRows, buildMultisportPlannedSessionRows, localDateKey, addLocalDays } from '../src/modules/programs/planned-sessions.mjs';

const hockey = buildSportProgram({sport:'hockey',sportLabel:'Hockey',goals:['Vitesse','Technique'],level:'intermediate',availableDays:['monday','wednesday','friday','saturday']});
assert.equal(hockey.level,'intermediate');
assert.equal(hockey.goal,'Vitesse, Technique');
assert.equal(hockey.program_data.sessions.length,3);
assert.deepEqual(hockey.schedule.map(x=>x.day),['monday','friday','saturday']);
assert.ok(hockey.program_data.sessions.every(x=>x.duration_minutes>0));
assert.ok(hockey.program_data.focus_areas.includes('Contrôle et conduite'));
assert.ok(hockey.program_data.sport_guidance.length>20);
for(const sport of ['football','swimming','cycling','tennis','basketball','running']){
 const generated=buildSportProgram({sport,availableDays:['monday','wednesday','friday'],level:'beginner'});
 assert.ok(generated.program_data.focus_areas.length>=3,sport+' focus areas');
 assert.ok(generated.program_data.tracking_suggestions.length>=2,sport+' tracking');
 assert.ok(generated.program_data.sport_guidance.length>20,sport+' guidance');
}

const strength = buildSportProgram({sport:'strength',availableDays:['monday','tuesday','wednesday','thursday']});
assert.equal(strength.program_data.sessions.length,2);
assert.match(strength.program_data.safety,/Pas de charge maximale/);
const custom = buildSportProgram({sport:'badminton',sportLabel:'Badminton',availableDays:['sunday']});
assert.equal(custom.program_data.sessions.length,1);
assert.equal(custom.program_data.sessions[0].day,'sunday');
assert.throws(()=>buildSportProgram({sport:'running',availableDays:[]}),/jour disponible/);
assert.equal(formatProgramLevel('returning'),'Reprise');

const multisportStart = new Date(2026,11,21,12);
const multisport = buildMultisportPlannedSessionRows({
 userId:'user-1',startDate:multisportStart,days:14,availableDays:['monday','tuesday','wednesday','thursday','friday','saturday','sunday'],
 programs:[
  {id:'strength-1',sport_id:'strength',program_data:{sessions:[
   {day:'monday',title:'Musculation A',focus:'Technique',duration_minutes:30},
   {day:'wednesday',title:'Musculation B',focus:'Stabilité',duration_minutes:30}
  ]}},
  {id:'running-1',sport_id:'running',program_data:{sessions:[
   {day:'monday',title:'Course facile',focus:'Endurance',duration_minutes:25},
   {day:'wednesday',title:'Course technique',focus:'Coordination',duration_minutes:25},
   {day:'friday',title:'Sortie tranquille',focus:'Aisance',duration_minutes:35}
  ]}},
  {id:'hockey-1',sport_id:'hockey',program_data:{sessions:[
   {day:'monday',title:'Hockey technique',focus:'Contrôle',duration_minutes:35},
   {day:'wednesday',title:'Hockey jeu',focus:'Placement',duration_minutes:40},
   {day:'friday',title:'Hockey collectif',focus:'Jeu',duration_minutes:40}
  ]}}
 ]
});
assert.equal(multisport.length,12);
assert.equal(new Set(multisport.map(row=>row.scheduled_for)).size,multisport.length,'Une seule séance par date');
for(let week=0;week<2;week++){
 const weekRows=multisport.slice(week*6,(week+1)*6);
 assert.equal(weekRows.length,6,'Maximum six séances par semaine');
 assert.deepEqual(new Set(weekRows.map(row=>row.sport_id)),new Set(['strength','running','hockey']));
 assert.ok(weekRows.every((row,index)=>index===0||row.sport_id!==weekRows[index-1].sport_id),'Les sports doivent alterner sans séances identiques consécutives');
}
assert.ok(multisport.every(row=>row.user_id==='user-1'&&row.status==='planned'));
assert.throws(()=>buildMultisportPlannedSessionRows({userId:'user-1',programs:[],startDate:multisportStart}),/programmes multisports/);
const blocked = buildMultisportPlannedSessionRows({
 userId:'user-1',startDate:multisportStart,days:7,
 availableDays:['monday','tuesday','wednesday','thursday','friday','saturday','sunday'],
 blockedDates:['2026-12-21'],
 reservedProgramDates:[{program_id:'running-1',scheduled_for:'2026-12-22'}],
 programs:[
  {id:'strength-1',sport_id:'strength',program_data:{sessions:[{day:'monday',title:'Force',focus:'Technique',duration_minutes:30}]}},
  {id:'running-1',sport_id:'running',program_data:{sessions:[{day:'tuesday',title:'Course',focus:'Endurance',duration_minutes:25}]}}
 ]
});
assert.ok(!blocked.some(row=>row.scheduled_for==='2026-12-21'),'Une séance terminée bloque toute la journée');
assert.ok(!blocked.some(row=>row.program_id==='running-1'&&row.scheduled_for==='2026-12-22'),'Une date déjà annulée pour ce programme ne doit pas être réutilisée');
assert.equal(new Set(blocked.map(row=>row.scheduled_for)).size,blocked.length);

const perSportDays = buildMultisportPlannedSessionRows({
 userId:'user-1',startDate:multisportStart,days:7,
 availableDays:['monday','tuesday'],
 sportAvailableDays:{strength:['monday'],running:['tuesday']},
 programs:[
  {id:'strength-days',sport_id:'strength',program_data:{sessions:[{day:'monday',title:'Musculation',focus:'Technique',duration_minutes:30}]}},
  {id:'running-days',sport_id:'running',program_data:{sessions:[{day:'monday',title:'Course',focus:'Endurance',duration_minutes:25}]}}
 ]
});
assert.equal(perSportDays.length,2,'Les deux sports doivent pouvoir être planifiés sur leurs jours respectifs');
assert.ok(perSportDays.every(row=>row.sport_id==='strength'?row.scheduled_for==='2026-12-21':row.scheduled_for==='2026-12-22'),'Chaque sport doit respecter exclusivement ses jours sélectionnés');
assert.equal(new Set(perSportDays.map(row=>row.scheduled_for)).size,2,'Les sports ne doivent jamais partager une date');


const start = new Date(2026,11,22,12);
const schedule = [
  {day:'monday',title:'Technique',focus:'Contrôle',duration_minutes:35},
  {day:'wednesday',title:'Déplacements',focus:'Coordination',duration_minutes:40},
  {day:'friday',title:'Match',focus:'Jeu',duration_minutes:60}
];
const planned = buildPlannedSessionRows({
  programId:'program-1',userId:'user-1',sportId:'hockey',
  sessions:schedule,startDate:start,days:14
});
assert.deepEqual(planned.map(x=>x.scheduled_for),['2026-12-23','2026-12-25','2026-12-28','2026-12-30','2027-01-01','2027-01-04']);
assert.ok(planned.every(x=>x.status==='planned'&&x.user_id==='user-1'&&x.duration_minutes>0));
assert.equal(localDateKey(addLocalDays(start,1)),'2026-12-23');
assert.throws(()=>buildPlannedSessionRows({programId:'x',userId:'u',sportId:'hockey',sessions:[],startDate:start}),/aucune séance/);
assert.throws(()=>buildPlannedSessionRows({programId:'x',userId:'u',sportId:'hockey',sessions:schedule,startDate:start,days:40}),/31 jours/);
console.log('Programmes et planification : validations réussies.');

