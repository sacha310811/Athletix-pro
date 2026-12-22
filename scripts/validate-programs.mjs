import assert from 'node:assert/strict';
import { buildSportProgram, formatProgramLevel } from '../src/modules/programs/sport-program.mjs';
import { buildPlannedSessionRows, localDateKey, addLocalDays } from '../src/modules/programs/planned-sessions.mjs';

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

