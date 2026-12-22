import assert from 'node:assert/strict';
import { buildSportProgram, formatProgramLevel } from '../src/modules/programs/sport-program.mjs';

const hockey = buildSportProgram({sport:'hockey',sportLabel:'Hockey',goals:['Vitesse','Technique'],level:'intermediate',availableDays:['monday','wednesday','friday','saturday']});
assert.equal(hockey.level,'intermediate');
assert.equal(hockey.goal,'Vitesse, Technique');
assert.equal(hockey.program_data.sessions.length,3);
assert.deepEqual(hockey.schedule.map(x=>x.day),['monday','friday','saturday']);
assert.ok(hockey.program_data.sessions.every(x=>x.duration_minutes>0));
const strength = buildSportProgram({sport:'strength',availableDays:['monday','tuesday','wednesday','thursday']});
assert.equal(strength.program_data.sessions.length,2);
assert.match(strength.program_data.safety,/Pas de charge maximale/);
const custom = buildSportProgram({sport:'badminton',sportLabel:'Badminton',availableDays:['sunday']});
assert.equal(custom.program_data.sessions.length,1);
assert.equal(custom.program_data.sessions[0].day,'sunday');
assert.throws(()=>buildSportProgram({sport:'running',availableDays:[]}),/jour disponible/);
assert.equal(formatProgramLevel('returning'),'Reprise');
console.log('Programmes sportifs : validations réussies.');
