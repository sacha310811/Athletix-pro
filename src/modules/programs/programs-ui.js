import { buildSportProgram, formatProgramLevel } from './sport-program.mjs';
import { buildPlannedSessionRows, buildMultisportPlannedSessionRows, localDateKey, addLocalDays } from './planned-sessions.mjs';

const $ = id => document.getElementById(id);
const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, c => ({
  '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
}[c]));

let currentConfig = null;
let currentProgramsBySport = new Map();
let currentPlannedRows = [];

export function mountSportPrograms(config) {
  currentConfig = config;
  window.openAthletixPrograms = openSportPrograms;
  let section = $('apPrograms');
  if (!section) {
    section = document.createElement('section');
    section.id = 'apPrograms';
    section.className = 'hide';
    document.querySelector('main')?.append(section);
  }
  section.innerHTML = '<div class="ap-program-head"><div class="ap-kicker">ATHLETIX PRO · PLANIFICATION</div><h1>Mes programmes</h1><p class="ap-muted">Un planning multisport commun : course, musculation et autres sports alternent, avec une seule séance par jour.</p></div><div id="apProgramsMessage" class="ap-program-message" role="status"></div><div id="apProgramDashboard" class="ap-program-dashboard"></div><div id="apProgramsList"></div><div class="ap-planned-wrap"><h2>Mes prochaines séances</h2><p class="ap-muted">Les séances planifiées restent distinctes de ton historique jusqu’à ce que tu les marques comme terminées.</p><div id="apPlannedSessions"></div></div><p class="ap-program-footnote">Les programmes sont des repères adaptables, pas des obligations. Le planning commun répartit les sports sur des jours différents, avec au maximum une séance par jour et au moins un jour sans séance par semaine. Il doit aussi tenir compte des entraînements de club, des matchs et des temps de repos.</p>';
  if (!$('apProgramsMenuButton')) {
    const menu = $('mainMenu');
    const anchor = menu?.querySelector('.menu-heading:nth-of-type(2)');
    const button = document.createElement('button');
    button.id = 'apProgramsMenuButton';
    button.type = 'button';
    button.className = 'menu-choice';
    button.innerHTML = '<span>🗓️</span><span><b>Mes programmes</b><small>Plans adaptés à mes sports</small></span>';
    button.addEventListener('click', openSportPrograms);
    if (anchor) anchor.insertAdjacentElement('afterend', button);
    else menu?.append(button);
  }
  let homeCard = $('apProgramsHomeCard');
  if (!homeCard) {
    homeCard = document.createElement('div');
    homeCard.id = 'apProgramsHomeCard';
    homeCard.className = 'ap-program-home-card';
    homeCard.innerHTML = '<div><div class="ap-kicker">PLANIFICATION</div><b>Créer mes programmes sportifs</b><p>Un planning partagé : les séances de mes sports alternent.</p></div><button type="button" class="ap-btn ap-primary">Voir mes programmes →</button>';
    homeCard.querySelector('button').addEventListener('click', openSportPrograms);
    const dashboard = $('apSportDashboard');
    if (dashboard) dashboard.insertAdjacentElement('afterend', homeCard);
    else $('home')?.prepend(homeCard);
  } else {
    const dashboard = $('apSportDashboard');
    if (dashboard && homeCard.previousElementSibling !== dashboard) dashboard.insertAdjacentElement('afterend', homeCard);
  }
  mountCloudCalendarBlock();
  renderSportPrograms();
}

function mountCloudCalendarBlock() {
  const calendar = $('calendar');
  const form = $('calendarFormCard');
  if (!calendar || !form || $('apCloudCalendarCard')) return;
  const card = document.createElement('div');
  card.id = 'apCloudCalendarCard';
  card.className = 'card ap-cloud-calendar-card';
  card.innerHTML = '<div class="ap-kicker">ATHLETIX PRO · SYNCHRONISÉ</div><h2>Séances de mes programmes</h2><p class="ap-muted">Les séances prévues dans tes programmes apparaissent ici et sont enregistrées dans ton compte.</p><div id="apCloudCalendarList"></div>';
  form.insertAdjacentElement('beforebegin',card);
}

export function openSportPrograms() {
  if (!currentConfig) return;
  window.toggleMainMenu?.(false);
  window.go?.('apPrograms');
  renderSportPrograms();
}

async function renderSportPrograms() {
  const config = currentConfig;
  const list = $('apProgramsList');
  const message = $('apProgramsMessage');
  if (!config || !list || !message) return;
  const sports = config.sports || [];
  if (!sports.length) {
    list.innerHTML = '<div class="ap-card"><p class="ap-muted">Aucun sport n’est encore configuré dans ton profil.</p></div>';
    return;
  }
  list.innerHTML = '<div class="ap-card">Chargement de tes programmes…</div>';
  const {data:existing,error} = await config.supabase
    .from('training_programs')
    .select('id,sport_id,title,goal,level,schedule,program_data,updated_at')
    .eq('user_id',config.user.id)
    .eq('status','active')
    .in('sport_id',sports.map(row => row.sport_id));
  if (error) {
    list.innerHTML = '<div class="ap-card"><p>Impossible de charger les programmes. Réessaie plus tard.</p></div>';
    message.textContent = 'Erreur de lecture : ' + error.message;
    return;
  }
  const bySport = new Map((existing || []).map(row => [row.sport_id,row]));
  currentProgramsBySport = bySport;
  renderProgramDashboard(sports,bySport,currentPlannedRows);
  const custom = config.profile?.preferences?.customSports || [];
  list.innerHTML = sports.map(row => {
    const id = row.sport_id;
    const label = config.sportNames[id] || custom.find(item => item.id === id)?.name || id;
    const program = bySport.get(id);
    const goals = (row.goals || []).join(' · ') || 'Progression générale';
    const days = row.availability?.days || config.profile?.preferences?.weeklyAvailability || [];
    const dayText = days.map(day => config.dayOptions.find(item => item[0]===day)?.[1] || day).join(', ') || 'Aucun jour indiqué';
    const sessions = program?.program_data?.sessions || [];
    return '<article class="ap-program-card" data-sport-card="'+escapeHtml(id)+'"><div class="ap-program-card-top"><div><div class="ap-kicker">SPORT</div><h2>'+escapeHtml(label)+'</h2></div><span class="ap-program-level">'+escapeHtml(formatProgramLevel(row.experience_level))+'</span></div><p class="ap-muted">Objectifs : '+escapeHtml(goals)+'</p><p class="ap-program-days">Disponibilités : '+escapeHtml(dayText)+'</p>' +
      (program ? '<div class="ap-program-current"><b>'+escapeHtml(program.title)+'</b><span>Mis à jour le '+new Date(program.updated_at).toLocaleDateString('fr-BE')+'</span><div class="ap-program-session-list">'+sessions.map((session,index) => '<div class="ap-program-session"><b>Séance '+(index+1)+' · '+escapeHtml(session.title)+'</b><span>'+escapeHtml(session.focus)+' · '+Number(session.duration_minutes||0)+' min</span><p>'+escapeHtml(session.description)+'</p></div>').join('')+'</div><p class="ap-program-guidance">'+escapeHtml(program.program_data?.recovery || '')+'</p>' +
      '<p class="ap-program-guidance">'+escapeHtml(program.program_data?.safety || '')+'</p>' +
      '<div class="ap-program-guidance"><b>Spécificités du sport</b><p>'+escapeHtml(program.program_data?.sport_guidance||'')+'</p><b>Axes travaillés</b><div class="ap-sport-goals">'+(program.program_data?.focus_areas||[]).map(x=>'<span>'+escapeHtml(x)+'</span>').join('')+'</div><b>Repères à suivre</b><div class="ap-sport-goals">'+(program.program_data?.tracking_suggestions||[]).map(x=>'<span>'+escapeHtml(x)+'</span>').join('')+'</div></div>' +
      '<button type="button" class="ap-btn ap-primary ap-plan-program" data-program-id="'+escapeHtml(program.id)+'" data-sport="'+escapeHtml(id)+'">Planifier tout mon planning multisport</button><button type="button" class="ap-btn ap-secondary ap-generate-program" data-sport="'+escapeHtml(id)+'">Actualiser le programme</button></div>'
      : '<p class="ap-muted">Aucun programme actif pour ce sport.</p><button type="button" class="ap-btn ap-primary ap-generate-program" data-sport="'+escapeHtml(id)+'">Générer mon programme</button>') +
      '</article>';
  }).join('');
  list.querySelectorAll('.ap-generate-program').forEach(button => button.addEventListener('click', () => saveSportProgram(button.dataset.sport,button)));
  list.querySelectorAll('.ap-plan-program').forEach(button => button.addEventListener('click', () => planNextTwoWeeks(button.dataset.sport,button)));
  await refreshPlannedSessions();
}


function renderProgramDashboard(sports,programs,plannedRows){
 const target=$('apProgramDashboard');if(!target)return;
 const today=localDateKey(new Date()),nextWeek=localDateKey(addLocalDays(new Date(),7));
 const rows=(plannedRows||[]).filter(row=>row.status!=='cancelled');
 const upcoming=rows.filter(row=>row.status==='planned'&&row.scheduled_for>=today).sort((a,b)=>a.scheduled_for.localeCompare(b.scheduled_for));
 const completed=rows.filter(row=>row.status==='completed').length;
 const trackable=rows.filter(row=>row.status==='completed'||row.status==='planned');
 const progressPercent=trackable.length?Math.round(completed/trackable.length*100):0;
 const weekStart=localDateKey(addLocalDays(new Date(),-((new Date().getDay()+6)%7)));
 const weekEnd=localDateKey(addLocalDays(new Date(),6-((new Date().getDay()+6)%7)));
 const weekRows=rows.filter(row=>row.scheduled_for>=weekStart&&row.scheduled_for<=weekEnd);
 const weekDone=weekRows.filter(row=>row.status==='completed').length;
 const weekPlanned=weekRows.filter(row=>row.status==='planned').length;
 const activePrograms=(programs instanceof Map?programs.size:0);
 const next=upcoming.slice(0,3);
 const sportCards=(sports||[]).map(row=>{
  const id=row.sport_id,program=programs instanceof Map?programs.get(id):null;
  const name=currentConfig?.sportNames?.[id]||id;
  const sportRows=rows.filter(item=>item.sport_id===id&&(item.status==='completed'||item.status==='planned'));
  const done=sportRows.filter(item=>item.status==='completed').length;
  const pending=sportRows.filter(item=>item.status==='planned').length;
  const total=done+pending,percent=total?Math.round(done/total*100):0;
  const state=program?'Programme actif':'À créer';
  return '<button type="button" class="ap-dashboard-sport" data-target-sport="'+escapeHtml(id)+'"><span class="ap-dashboard-sport-main"><b>'+escapeHtml(name)+'</b><small>'+state+'</small><i class="ap-dashboard-progress"><i style="width:'+percent+'%"></i></i><small class="ap-dashboard-progress-label">'+done+'/'+total+' séance(s) terminée(s) · '+percent+'%</small></span><span class="ap-dashboard-sport-count">'+pending+' à faire</span><span class="ap-dashboard-arrow">›</span></button>';
 }).join('');
 const nextMarkup=next.length?next.map(row=>{
  const date=new Date(row.scheduled_for+'T12:00:00').toLocaleDateString('fr-BE',{weekday:'short',day:'numeric',month:'short'});
  const name=currentConfig?.sportNames?.[row.sport_id]||row.sport_id;
  return '<div class="ap-dashboard-next"><span class="ap-dashboard-date">'+escapeHtml(date)+'</span><span><b>'+escapeHtml(name)+' · '+escapeHtml(row.title)+'</b><small>'+Number(row.duration_minutes||0)+' min · '+escapeHtml(row.focus||'')+'</small></span></div>';
 }).join(''):'<p class="ap-muted">Aucune séance à venir. Tu peux planifier les 14 prochains jours depuis un programme.</p>';
 target.innerHTML='<div class="ap-dashboard-top"><div><div class="ap-kicker">VUE D’ENSEMBLE</div><h2>Mon tableau de bord</h2><p class="ap-muted">Tous tes sports, tes programmes et tes prochaines séances au même endroit.</p></div></div><div class="ap-dashboard-stats"><div><b>'+activePrograms+'/'+(sports||[]).length+'</b><small>Programmes actifs</small></div><div><b>'+upcoming.length+'</b><small>Séances à venir</small></div><div><b>'+completed+'</b><small>Séances terminées</small></div></div><div class="ap-dashboard-section ap-dashboard-week"><h3>Cette semaine</h3><div class="ap-dashboard-weekline"><span>'+weekDone+' terminée(s)</span><span>'+weekPlanned+' prévue(s)</span></div><div class="ap-dashboard-weekbar"><i style="width:'+(weekRows.length?Math.round(weekDone/weekRows.length*100):0)+'%"></i></div></div><div class="ap-dashboard-section"><h3>Avancement des programmes</h3><p class="ap-muted ap-dashboard-hint">Progression calculée sur les séances planifiées et terminées de la période affichée.</p><div class="ap-dashboard-overall"><b>'+progressPercent+'%</b><span>'+completed+' terminée(s) sur '+trackable.length+' séance(s) suivie(s)</span></div></div><div class="ap-dashboard-section"><h3>Par sport</h3><div class="ap-dashboard-sports">'+(sportCards||'<p class="ap-muted">Aucun sport configuré.</p>')+'</div></div><div class="ap-dashboard-section"><h3>Prochaines séances</h3><div class="ap-dashboard-next-list">'+nextMarkup+'</div></div><p class="ap-dashboard-foot">Les compteurs reflètent les séances visibles dans la période chargée. Les sports restent suivis séparément.</p>';
 target.querySelectorAll('[data-target-sport]').forEach(button=>button.addEventListener('click',()=>{
  const card=document.querySelector('[data-sport-card="'+CSS.escape(button.dataset.targetSport)+'"]');
  card?.scrollIntoView({behavior:'smooth',block:'start'});
  card?.classList.add('ap-program-card-focus');
  window.setTimeout(()=>card?.classList.remove('ap-program-card-focus'),1300);
 }));
}

async function planNextTwoWeeks(sportId,button) {
  const config=currentConfig;
  if(!config)return;
  const programs=[...currentProgramsBySport.values()];
  const message=$('apProgramsMessage');
  if(!programs.length){
    if(message)message.textContent='Génère d’abord au moins un programme sportif.';
    return;
  }
  const startDate=new Date();
  const endDate=localDateKey(addLocalDays(startDate,13));
  let rows;
  try {
    rows=buildMultisportPlannedSessionRows({
      programs,userId:config.user.id,startDate,days:14,maxSessionsPerWeek:6,
      availableDays:[...new Set((config.sports||[]).flatMap(row=>row.availability?.days||config.profile?.preferences?.weeklyAvailability||[]))],
      sportAvailableDays:Object.fromEntries((config.sports||[]).map(row=>[row.sport_id,row.availability?.days||config.profile?.preferences?.weeklyAvailability||[]])),
      blockedDates:currentPlannedRows.filter(row=>row.status==='completed'&&row.scheduled_for>=localDateKey(startDate)&&row.scheduled_for<=endDate).map(row=>row.scheduled_for),
      reservedProgramDates:currentPlannedRows.filter(row=>row.status==='cancelled'&&row.scheduled_for>=localDateKey(startDate)&&row.scheduled_for<=endDate).map(row=>({program_id:row.program_id,scheduled_for:row.scheduled_for}))
    });
  } catch(error) {
    if(message)message.textContent=error.message;
    return;
  }
  if(!rows.length){
    if(message)message.textContent='Aucune séance ne peut être placée sur les jours disponibles.';
    return;
  }
  const hasPending=currentPlannedRows.some(row=>
    row.status==='planned'&&row.scheduled_for>=localDateKey(startDate)&&row.scheduled_for<=endDate
  );
  if(hasPending && !window.confirm('Réorganiser les séances prévues dans les 14 prochains jours ? Les séances non terminées seront remplacées par un planning multisport sans chevauchement. Les séances terminées seront conservées.'))return;

  button.disabled=true;button.textContent='Organisation du planning…';
  if(hasPending){
    const {error:deleteError}=await config.supabase.from('planned_training_sessions').delete()
      .eq('user_id',config.user.id).eq('status','planned')
      .gte('scheduled_for',localDateKey(startDate)).lte('scheduled_for',endDate);
    if(deleteError){
      button.disabled=false;button.textContent='Réessayer la planification';
      if(message)message.textContent='Impossible de réorganiser les anciennes séances : '+deleteError.message;
      return;
    }
  }
  const {error}=await config.supabase.from('planned_training_sessions').insert(rows);
  if(error){
    button.disabled=false;button.textContent='Réessayer la planification';
    if(message)message.textContent='Impossible d’enregistrer le planning multisport : '+error.message;
    return;
  }
  if(message)message.textContent=rows.length+' séances réparties entre tes sports : une seule par jour et au moins un jour de récupération par semaine.';
  await refreshPlannedSessions();
  button.disabled=false;button.textContent='Planifier tout mon planning multisport';
}
async function refreshPlannedSessions() {
  const config=currentConfig;
  if(!config)return;
  const start=localDateKey(addLocalDays(new Date(),-7));
  const end=localDateKey(addLocalDays(new Date(),30));
  const {data,error}=await config.supabase.from('planned_training_sessions')
    .select('id,program_id,sport_id,scheduled_for,title,focus,duration_minutes,status,completed_at')
    .eq('user_id',config.user.id).gte('scheduled_for',start).lte('scheduled_for',end)
    .order('scheduled_for',{ascending:true});
  if(error) {
    const message=$('apProgramsMessage');
    if(message)message.textContent='Impossible de charger le calendrier synchronisé : '+error.message;
    const fallback='<p class="ap-muted">Les séances planifiées ne sont pas disponibles pour le moment.</p>';
    if($('apPlannedSessions'))$('apPlannedSessions').innerHTML=fallback;
    if($('apCloudCalendarList'))$('apCloudCalendarList').innerHTML=fallback;
    return;
  }
  currentPlannedRows = data || [];
  renderPlannedSessions(currentPlannedRows);
  renderProgramDashboard(config.sports||[],currentProgramsBySport,currentPlannedRows);
}

function renderPlannedSessions(rows) {
  const markup=rows.length?rows.map(row=>{
    const date=new Date(row.scheduled_for+'T12:00:00').toLocaleDateString('fr-BE',{weekday:'long',day:'numeric',month:'long'});
    const status=row.status==='completed'?'Terminée':row.status==='cancelled'?'Annulée':'À faire';
    const actions=row.status==='planned'
      ? '<div class="ap-plan-actions"><button type="button" class="ap-btn ap-primary ap-complete-plan" data-id="'+escapeHtml(row.id)+'">Marquer terminée</button><div class="ap-plan-reschedule"><input type="date" min="'+localDateKey(new Date())+'" value="'+escapeHtml(row.scheduled_for)+'" aria-label="Nouvelle date"><button type="button" class="ap-btn ap-secondary ap-reschedule-plan" data-id="'+escapeHtml(row.id)+'">Reporter</button></div><button type="button" class="ap-btn ap-danger ap-cancel-plan" data-id="'+escapeHtml(row.id)+'">Annuler</button></div>'
      : '<p class="ap-plan-status">'+(row.status==='completed'?'Ajoutée à ton historique.':'Cette séance a été annulée.')+'</p>';
    return '<article class="ap-planned-item"><div class="ap-planned-top"><b>'+escapeHtml(row.title)+'</b><span class="ap-plan-status-tag '+escapeHtml(row.status)+'">'+status+'</span></div><span class="ap-planned-meta">'+escapeHtml(date)+' · '+Number(row.duration_minutes||0)+' min</span><p>'+escapeHtml(row.focus||'')+'</p>'+actions+'</article>';
  }).join(''):'<p class="ap-muted">Aucune séance planifiée pour cette période. Ouvre un programme et planifie les 14 prochains jours.</p>';
  if($('apPlannedSessions'))$('apPlannedSessions').innerHTML=markup;
  if($('apCloudCalendarList'))$('apCloudCalendarList').innerHTML=markup;
  [ $('apPlannedSessions'), $('apCloudCalendarList') ].filter(Boolean).forEach(target=>{
    target.querySelectorAll('.ap-complete-plan').forEach(button=>button.addEventListener('click',()=>completePlannedSession(button.dataset.id,button)));
    target.querySelectorAll('.ap-reschedule-plan').forEach(button=>button.addEventListener('click',()=>reschedulePlannedSession(button.dataset.id,button)));
    target.querySelectorAll('.ap-cancel-plan').forEach(button=>button.addEventListener('click',()=>cancelPlannedSession(button.dataset.id,button)));
  });
}

async function completePlannedSession(id,button) {
  const config=currentConfig;if(!config)return;
  button.disabled=true;button.textContent='Enregistrement…';
  const {error}=await config.supabase.rpc('complete_planned_training_session',{p_planned_session_id:id,p_notes:null});
  if(error) {
    button.disabled=false;button.textContent='Réessayer';
    const message=$('apProgramsMessage');if(message)message.textContent='Impossible de terminer la séance : '+error.message;
    return;
  }
  const message=$('apProgramsMessage');if(message)message.textContent='Séance terminée et ajoutée à ton historique.';
  await refreshPlannedSessions();
}

async function reschedulePlannedSession(id,button) {
  const config=currentConfig;if(!config)return;
  const date=button.parentElement.querySelector('input[type="date"]')?.value;
  if(!date||!/^\d{4}-\d{2}-\d{2}$/.test(date)||date<localDateKey(new Date())) {
    const message=$('apProgramsMessage');if(message)message.textContent='Choisis une date valide à partir d’aujourd’hui.';
    return;
  }
  button.disabled=true;button.textContent='Report…';
  const {error}=await config.supabase.from('planned_training_sessions')
    .update({scheduled_for:date,updated_at:new Date().toISOString()})
    .eq('id',id).eq('user_id',config.user.id).eq('status','planned');
  if(error) {
    button.disabled=false;button.textContent='Réessayer';
    const message=$('apProgramsMessage');if(message)message.textContent='Impossible de reporter la séance. Vérifie qu’aucune autre séance du même programme n’est déjà prévue ce jour-là.';
    return;
  }
  const message=$('apProgramsMessage');if(message)message.textContent='Séance reportée.';
  await refreshPlannedSessions();
}

async function cancelPlannedSession(id,button) {
  const config=currentConfig;if(!config)return;
  if(!window.confirm('Annuler cette séance prévue ? Elle restera visible comme annulée.'))return;
  button.disabled=true;
  const {error}=await config.supabase.from('planned_training_sessions')
    .update({status:'cancelled',updated_at:new Date().toISOString()})
    .eq('id',id).eq('user_id',config.user.id).eq('status','planned');
  if(error) {
    button.disabled=false;
    const message=$('apProgramsMessage');if(message)message.textContent='Impossible d’annuler cette séance : '+error.message;
    return;
  }
  await refreshPlannedSessions();
}

async function saveSportProgram(sportId,button) {
  const config = currentConfig;
  const row = config?.sports?.find(item => item.sport_id === sportId);
  if (!config || !row) return;
  const message = $('apProgramsMessage');
  const availableDays = row.availability?.days || config.profile?.preferences?.weeklyAvailability || [];
  let generated;
  try {
    generated = buildSportProgram({
      sport:sportId,
      sportLabel:config.sportNames[sportId] || config.profile?.preferences?.customSports?.find(item=>item.id===sportId)?.name || sportId,
      goals:row.goals,
      level:row.experience_level,
      availableDays
    });
  } catch (error) {
    message.textContent = error.message;
    return;
  }
  button.disabled = true;
  button.textContent = 'Enregistrement…';
  const payload = {
    user_id:config.user.id,
    sport_id:sportId,
    title:generated.title,
    goal:generated.goal,
    level:generated.level,
    schedule:generated.schedule,
    program_data:generated.program_data,
    status:'active',
    updated_at:new Date().toISOString()
  };
  const {data:existing,error:readError} = await config.supabase
    .from('training_programs').select('id')
    .eq('user_id',config.user.id).eq('sport_id',sportId).eq('status','active').maybeSingle();
  if (readError) {
    button.disabled = false;
    button.textContent = 'Réessayer';
    message.textContent = 'Impossible de vérifier le programme existant : ' + readError.message;
    return;
  }
  const result = existing
    ? await config.supabase.from('training_programs').update(payload).eq('id',existing.id).eq('user_id',config.user.id).select('id').single()
    : await config.supabase.from('training_programs').insert(payload).select('id').single();
  if (result.error) {
    button.disabled = false;
    button.textContent = 'Réessayer';
    message.textContent = 'Enregistrement impossible : ' + result.error.message;
    return;
  }
  message.textContent = 'Programme enregistré pour ' + (config.sportNames[sportId] || sportId) + '.';
  await renderSportPrograms();
}

export function programUiStyles() {
  if ($('athProProgramStyles')) return;
  const style = document.createElement('style');
  style.id = 'athProProgramStyles';
  style.textContent = `
    .ap-program-dashboard{background:#111113;border:1px solid #35353b;border-radius:18px;padding:15px;margin:12px 0 18px}
    .ap-dashboard-top h2{font-size:20px;margin:5px 0}.ap-dashboard-top p{font-size:11px;margin:0 0 12px}
    .ap-dashboard-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;margin:12px 0}
    .ap-dashboard-stats>div{background:#1b1b1f;border:1px solid #303036;border-radius:12px;padding:11px 8px;min-width:0}
    .ap-dashboard-stats b{display:block;color:#ff666d;font-size:21px}.ap-dashboard-stats small{display:block;color:#aaa;font-size:9px;line-height:1.35;margin-top:3px}
    .ap-dashboard-weekline{display:flex;justify-content:space-between;color:#aaa;font-size:10px;margin-bottom:6px}.ap-dashboard-weekbar,.ap-dashboard-progress{display:block;height:7px;background:#303036;border-radius:20px;overflow:hidden}.ap-dashboard-weekbar i,.ap-dashboard-progress i{display:block;height:100%;background:linear-gradient(90deg,#ff3038,#ff858a);border-radius:20px}.ap-dashboard-overall{display:flex;align-items:center;gap:10px;background:#1a1a1e;border:1px solid #303036;border-radius:11px;padding:10px}.ap-dashboard-overall b{font-size:22px;color:#ff7379}.ap-dashboard-overall span{font-size:10px;color:#aaa}.ap-dashboard-hint{font-size:9px;margin:-3px 0 8px}.ap-dashboard-sport-main{display:grid;gap:5px;flex:1;min-width:0}.ap-dashboard-progress{height:5px;width:100%}.ap-dashboard-progress-label{font-size:8px!important;color:#aaa!important}
    .ap-dashboard-section{margin-top:15px}.ap-dashboard-section h3{font-size:13px;margin:0 0 8px}
    .ap-dashboard-sports{display:grid;gap:6px}.ap-dashboard-sport{display:flex;align-items:center;gap:8px;width:100%;text-align:left;background:#1a1a1e;border:1px solid #303036;border-radius:11px;padding:10px;color:#f3f3f4}
    .ap-dashboard-sport>span:first-child{display:grid;gap:3px;flex:1;min-width:0}.ap-dashboard-sport b{font-size:11px}.ap-dashboard-sport small{font-size:9px;color:#999}.ap-dashboard-sport-count{font-size:9px;color:#b8b8c0;text-align:right}.ap-dashboard-arrow{font-size:20px;color:#ff555c}
    .ap-dashboard-next-list{display:grid;gap:7px}.ap-dashboard-next{display:flex;gap:10px;align-items:flex-start;padding:9px;background:#1a1a1e;border-radius:10px}
    .ap-dashboard-date{flex:0 0 65px;color:#ff9da1;font-size:10px;text-transform:capitalize}.ap-dashboard-next>span:last-child{display:grid;gap:3px;min-width:0}.ap-dashboard-next b{font-size:10px}.ap-dashboard-next small{font-size:9px;color:#999;line-height:1.4}
    .ap-dashboard-foot{font-size:9px;color:#777;margin:12px 0 0}.ap-program-card-focus{border-color:#ff555c!important;box-shadow:0 0 0 2px #ff303833}
    @media(max-width:420px){.ap-dashboard-stats b{font-size:18px}.ap-dashboard-sport-count{max-width:110px}}
    .ap-program-head{margin:8px 0 18px}.ap-program-message{min-height:18px;color:#ff9da1;font-size:12px;margin:8px 0}
    .ap-program-card{background:#151518;border:1px solid #333338;border-radius:17px;padding:16px;margin:12px 0}
    .ap-program-card h2{margin:4px 0;font-size:19px}.ap-program-card-top{display:flex;justify-content:space-between;align-items:center;gap:10px}
    .ap-program-level{font-size:10px;color:#ffb5b8;background:#301317;border-radius:20px;padding:5px 9px}
    .ap-program-days{font-size:11px;color:#b8b8c0}.ap-program-current{border-top:1px solid #34343a;margin-top:12px;padding-top:12px}
    .ap-program-current>span{display:block;color:#888891;font-size:10px;margin-top:4px}
    .ap-program-session-list{margin:10px 0}.ap-program-session{padding:10px 0;border-top:1px solid #303036}
    .ap-program-session b{display:block;font-size:12px}.ap-program-session span{display:block;color:#ff9da1;font-size:10px;margin-top:4px}
    .ap-program-session p,.ap-program-guidance{font-size:11px;color:#a1a1aa;line-height:1.5;margin:6px 0}
    .ap-program-footnote{font-size:10px;color:#85858d;line-height:1.5;margin:16px 3px}
    .ap-planned-wrap{margin:22px 0}.ap-planned-wrap h2{font-size:18px}.ap-planned-item{background:#151518;border:1px solid #333338;border-radius:13px;padding:13px;margin:9px 0}
    .ap-planned-top{display:flex;justify-content:space-between;align-items:center;gap:8px}.ap-planned-top b{font-size:13px}.ap-planned-meta{display:block;color:#ff9da1;font-size:10px;margin-top:6px}
    .ap-planned-item>p{font-size:11px;color:#aaa;margin:7px 0}.ap-plan-status-tag{font-size:10px;padding:4px 8px;border-radius:15px;background:#28282e;color:#ccc}.ap-plan-status-tag.completed{color:#a7e4ba;background:#173022}.ap-plan-status-tag.cancelled{color:#aaa}
    .ap-plan-actions{display:flex;flex-wrap:wrap;gap:7px;align-items:center;margin-top:10px}.ap-plan-actions button{font-size:10px;padding:8px 10px}.ap-plan-reschedule{display:flex;gap:5px;align-items:center}.ap-plan-reschedule input{max-width:145px;background:#202025;color:#fff;border:1px solid #444;border-radius:8px;padding:7px;font-size:10px}
    .ap-cloud-calendar-card{margin-top:12px}.ap-cloud-calendar-card h2{margin:6px 0;font-size:17px}
    .ap-program-home-card{display:flex;justify-content:space-between;align-items:center;gap:12px;background:linear-gradient(130deg,#251316,#151518);border:1px solid #5b292e;border-radius:16px;padding:15px;margin:12px 0 18px}
    .ap-program-home-card b{display:block;font-size:14px;margin:5px 0}.ap-program-home-card p{font-size:11px;color:#a1a1aa;margin:0}
    .ap-program-home-card button{flex:none;font-size:10px;padding:10px 12px}
    @media(max-width:520px){.ap-program-home-card{align-items:flex-start;flex-direction:column}.ap-program-home-card button{width:100%}.ap-plan-actions{align-items:stretch}.ap-plan-reschedule{width:100%}.ap-plan-reschedule input{flex:1;max-width:none}}
  `;
  document.head.append(style);
}
