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
