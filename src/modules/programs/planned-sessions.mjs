const DAY_KEYS = ['sunday','monday','tuesday','wednesday','thursday','friday','saturday'];

export function localDateKey(date) {
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) throw new TypeError('Date invalide.');
  return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
}

export function addLocalDays(date, amount) {
  const d = new Date(date.getFullYear(),date.getMonth(),date.getDate(),12);
  d.setDate(d.getDate()+amount);
  return d;
}


// Répartit les séances de tous les programmes sur un calendrier commun.
// Une seule séance par date et au moins un jour sans séance par semaine.
export function buildMultisportPlannedSessionRows({programs,userId,startDate=new Date(),days=14,maxSessionsPerWeek=6,availableDays=[],sportAvailableDays={},blockedDates=[],reservedProgramDates=[]}={}) {
  if (!userId || !Array.isArray(programs) || !programs.length) {
    throw new TypeError('Utilisateur et programmes multisports obligatoires.');
  }
  if (!(startDate instanceof Date) || Number.isNaN(startDate.getTime())) {
    throw new TypeError('Date de départ invalide.');
  }
  if (!Number.isInteger(days) || days<1 || days>31) {
    throw new TypeError('La période doit être comprise entre 1 et 31 jours.');
  }
  if (!Number.isInteger(maxSessionsPerWeek) || maxSessionsPerWeek<1 || maxSessionsPerWeek>6) {
    throw new TypeError('Le maximum hebdomadaire doit être compris entre 1 et 6 séances.');
  }

  const prepared = programs.map(program => {
    const sessions = Array.isArray(program?.program_data?.sessions) ? program.program_data.sessions : [];
    const valid = sessions.filter(session =>
      DAY_KEYS.includes(session?.day) &&
      Number.isInteger(Number(session.duration_minutes)) &&
      Number(session.duration_minutes)>0 &&
      Number(session.duration_minutes)<=600
    ).slice().sort((a,b)=>DAY_KEYS.indexOf(a.day)-DAY_KEYS.indexOf(b.day));
    return {program, sessions:valid};
  }).filter(item => item.program?.id && item.program?.sport_id && item.sessions.length);

  if (!prepared.length) throw new TypeError('Aucun programme actif ne contient de séance planifiable.');

  const allowedDays = new Set((Array.isArray(availableDays)&&availableDays.length?availableDays:prepared.flatMap(item=>item.sessions.map(session=>session.day))).filter(day=>DAY_KEYS.includes(day)));
  const sportDays = new Map(prepared.map(({program,sessions}) => {
    const configured = sportAvailableDays?.[program.sport_id];
    const daysForSport = Array.isArray(configured) && configured.length
      ? configured.filter(day=>DAY_KEYS.includes(day))
      : (Array.isArray(availableDays) && availableDays.length
        ? availableDays.filter(day=>DAY_KEYS.includes(day))
        : sessions.map(session=>session.day));
    return [program.sport_id,new Set(daysForSport)];
  }));
  const blockedDateSet = new Set(Array.isArray(blockedDates)?blockedDates:[]);
  const reservedSet = new Set((Array.isArray(reservedProgramDates)?reservedProgramDates:[]).map(item=>String(item.program_id)+'|'+String(item.scheduled_for)));
  const weeks = new Map();
  const start = new Date(startDate.getFullYear(),startDate.getMonth(),startDate.getDate(),12);
  for(let offset=0;offset<days;offset++){
    const date=addLocalDays(start,offset);
    const monday=new Date(date.getFullYear(),date.getMonth(),date.getDate(),12);
    monday.setDate(monday.getDate()-((monday.getDay()+6)%7));
    const key=localDateKey(monday);
    if(!weeks.has(key))weeks.set(key,[]);
    weeks.get(key).push(date);
  }

  const rows=[];
  for(const dates of weeks.values()){
    const eligibleDates=dates.filter(date=>allowedDays.has(DAY_KEYS[date.getDay()])&&!blockedDateSet.has(localDateKey(date)));
    const limit=Math.min(maxSessionsPerWeek,eligibleDates.length);
    if(!limit)continue;

    // Distribution équitable : un sport reçoit sa première séance avant
    // qu'un autre sport reçoive sa deuxième.
    const queues=prepared.map(item=>({
      program:item.program,
      sessions:item.sessions.map(session=>({...session}))
    }));
    const candidates=[];
    while(candidates.length<limit && queues.some(queue=>queue.sessions.length)){
      for(const queue of queues){
        if(candidates.length>=limit)break;
        const session=queue.sessions.shift();
        if(session)candidates.push({program:queue.program,session});
      }
    }

    const availableSlots=eligibleDates.slice();
    for(const candidate of candidates){
      const preferredDay=DAY_KEYS.indexOf(candidate.session.day);
      const choices=availableSlots
        .map((date,index)=>({date,index}))
        .filter(item=>sportDays.get(candidate.program.sport_id)?.has(DAY_KEYS[item.date.getDay()])&&!reservedSet.has(String(candidate.program.id)+'|'+localDateKey(item.date)))
        .sort((a,b)=>{
          const distance=date=>{
            const actual=date.getDay()===0?6:date.getDay()-1;
            return Math.min((actual-preferredDay+7)%7,(preferredDay-actual+7)%7);
          };
          return distance(a.date)-distance(b.date)||a.date-b.date;
        });
      if(!choices.length)continue;
      const date=availableSlots.splice(choices[0].index,1)[0];
      rows.push({
        user_id:userId,
        program_id:candidate.program.id,
        sport_id:candidate.program.sport_id,
        scheduled_for:localDateKey(date),
        title:String(candidate.session.title||'Séance').slice(0,120),
        focus:String(candidate.session.focus||''),
        duration_minutes:Number(candidate.session.duration_minutes),
        status:'planned'
      });
    }
  }
  return rows.sort((a,b)=>a.scheduled_for.localeCompare(b.scheduled_for));
}

export function buildPlannedSessionRows({programId,userId,sportId,sessions,startDate=new Date(),days=14}={}) {
  if (!programId || !userId || !sportId) throw new TypeError('Programme, utilisateur et sport obligatoires.');
  if (!Array.isArray(sessions) || !sessions.length) throw new TypeError('Le programme ne contient aucune séance.');
  if (!Number.isInteger(days) || days<1 || days>31) throw new TypeError('La période doit être comprise entre 1 et 31 jours.');
  const byDay = new Map();
  for (const session of sessions) {
    if (!DAY_KEYS.includes(session?.day) || byDay.has(session.day)) continue;
    const duration = Number(session.duration_minutes);
    if (!Number.isInteger(duration) || duration<1 || duration>600) continue;
    byDay.set(session.day,session);
  }
  const start = new Date(startDate.getFullYear(),startDate.getMonth(),startDate.getDate(),12);
  const rows = [];
  for (let offset=0;offset<days;offset++) {
    const date=addLocalDays(start,offset);
    const session=byDay.get(DAY_KEYS[date.getDay()]);
    if (!session) continue;
    rows.push({
      user_id:userId,program_id:programId,sport_id:sportId,
      scheduled_for:localDateKey(date),
      title:String(session.title||'Séance').slice(0,120),
      focus:String(session.focus||''),
      duration_minutes:Number(session.duration_minutes),
      status:'planned'
    });
  }
  return rows;
}
