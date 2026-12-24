import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.1/+esm';
import { mountSportPrograms, programUiStyles } from '../programs/programs-ui.js';
import { BUILT_IN_SPORTS } from '../sports/catalog.mjs';

const SUPABASE_URL = 'https://hvwrclmmytxhgasypncx.supabase.co';
const SUPABASE_KEY = 'sb_publishable_TkxxTvunSuu9yydx9j292A_97RhC1fR';
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { autoRefreshToken: true, persistSession: true, detectSessionInUrl: true }
});
const $ = (id) => document.getElementById(id);
const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sportNames = Object.freeze(Object.fromEntries(BUILT_IN_SPORTS.map(sport => [sport.id, sport.name])));
const REQUIRED_SPORT_IDS = Object.freeze(['strength','running']);
const MAX_SPORTS = 3;
window.loadAthletixCloudActivities = async function(){
  const {data:{user:current},error:authError}=await supabase.auth.getUser();
  if(authError||!current)return [];
  const {data:rows,error}=await supabase.from('training_sessions')
    .select('id,user_id,sport_id,session_type,title,started_at,duration_seconds,session_data')
    .eq('user_id',current.id)
    .order('started_at',{ascending:false})
    .limit(500);
  if(error)throw error;
  return (rows||[]).filter(row=>!['strength','running','hockey'].includes(row.sport_id));
};
const activityTypes = Object.freeze(Object.fromEntries(BUILT_IN_SPORTS.map(sport => [sport.id, sport.activityTypes])));

const SPORT_METRICS = {
 hockey:[{key:'distance_km',label:'Distance parcourue',kind:'number',unit:'km',min:0,max:30,step:0.1},{key:'position_played',label:'Poste joué',options:['Gardien','Défenseur','Milieu','Attaquant']}],
 football:[{key:'distance_km',label:'Distance parcourue',kind:'number',unit:'km',min:0,max:50,step:0.1},{key:'position_played',label:'Poste joué',options:['Gardien','Défenseur','Milieu','Attaquant']}],
 running:[{key:'distance_km',label:'Distance parcourue',kind:'number',unit:'km',min:0,max:100,step:0.1},{key:'terrain',label:'Type de parcours',options:['Route','Piste','Sentier','Tapis']}],
 swimming:[{key:'distance_m',label:'Distance nagée',kind:'number',unit:'m',min:0,max:10000,step:25},{key:'stroke',label:'Nage principale',options:['Nage libre','Dos','Brasse','Papillon','4 nages']}],
 cycling:[{key:'distance_km',label:'Distance parcourue',kind:'number',unit:'km',min:0,max:300,step:0.1},{key:'terrain',label:'Type de sortie',options:['Route','VTT','Gravel','Piste','Vélo intérieur']}],
 tennis:[{key:'format',label:'Format',options:['Simple','Double','Entraînement']},{key:'sets_played',label:'Nombre de sets',kind:'number',min:0,max:10,step:1}],
 basketball:[{key:'role',label:'Poste joué',options:['Meneur','Arrière','Ailier','Ailier fort','Pivot']},{key:'session_focus',label:'Travail principal',options:['Dribble','Tirs','Passes','Défense','Jeu collectif']}]
};
function renderSportMetricFields(sportId){
 const fields=SPORT_METRICS[sportId]||[];if(!fields.length)return '';
 return '<div class="ap-sport-metrics"><div class="ap-kicker">REPÈRES PROPRES AU SPORT</div><p class="ap-muted">Facultatif : complète uniquement ce que tu connais.</p>'+
 fields.map(field=>{const id='apMetric_'+field.key;if(field.kind==='number')return '<label class="ap-field" for="'+id+'">'+escapeHtml(field.label)+' ('+escapeHtml(field.unit)+')</label><input class="ap-input" id="'+id+'" type="number" min="'+field.min+'" max="'+field.max+'" step="'+field.step+'" placeholder="Facultatif">';return '<label class="ap-field" for="'+id+'">'+escapeHtml(field.label)+'</label><select class="ap-input" id="'+id+'"><option value="">Non renseigné</option>'+field.options.map(option=>'<option value="'+escapeHtml(option)+'">'+escapeHtml(option)+'</option>').join('')+'</select>';}).join('')+'</div>';
}
function readSportMetricValues(sportId){
 const result={};
 for(const field of SPORT_METRICS[sportId]||[]){const value=$('apMetric_'+field.key)?.value?.trim()||'';if(!value)continue;if(field.kind==='number'){const number=Number(value);if(!Number.isFinite(number)||number<field.min||number>field.max)throw new Error('Vérifie le champ « '+field.label+' ».');result[field.key]=number;}else result[field.key]=value;}
 return result;
}
function renderSavedSportMetrics(metrics={}){
 const labels={distance_km:'Distance',distance_m:'Distance',position_played:'Poste',stroke:'Nage',terrain:'Parcours',format:'Format',sets_played:'Sets',role:'Poste',session_focus:'Travail'};
 const parts=Object.entries(metrics||{}).map(([key,value])=>labels[key]?labels[key]+': '+value+(key==='distance_km'?' km':key==='distance_m'?' m':''):null).filter(Boolean);
 return parts.length?'<span class="ap-muted">'+parts.map(escapeHtml).join(' · ')+'</span>':'';
}

const defaultActivityTypes = ['Entraînement','Technique','Condition physique','Compétition','Récupération'];
const goalOptions = ['Force', 'Vitesse', 'Endurance', 'Technique', 'Mobilité', 'Condition physique', 'Préparation à une compétition', 'Régularité'];
const equipmentOptions = ['Salle de sport', 'Haltères', 'Élastiques', 'Poids du corps', 'Terrain / stade', 'Vélo', 'Tapis de course', 'Aucun matériel'];
const dayOptions = [['monday','Lundi'],['tuesday','Mardi'],['wednesday','Mercredi'],['thursday','Jeudi'],['friday','Vendredi'],['saturday','Samedi'],['sunday','Dimanche']];
let user = null, profile = null, sports = [], busy = false;


function renderSportDashboard(sportRows, primarySportId) {
  const home = $('home');
  if (!home) return;
  let panel = $('apSportDashboard');
  if (!panel) {
    panel = document.createElement('div');
    panel.id = 'apSportDashboard';
    panel.className = 'ap-sport-dashboard';
    const welcome = home.querySelector('.home-welcome');
    if (welcome) welcome.insertAdjacentElement('afterend', panel);
    else home.prepend(panel);
  }
  const custom = profile?.preferences?.customSports || [];
  const primary = primarySportId || (sportRows || []).find(x => x.is_primary)?.sport_id;
  const levelNames = {beginner:'Débutant',intermediate:'Intermédiaire',advanced:'Avancé',returning:'Reprise'};
  const cards = (sportRows || []).map(row => {
    const id = row.sport_id;
    const label = sportNames[id] || custom.find(x => x.id === id)?.name || id;
    const goals = (row.goals || []).map(escapeHtml);
    const destination = id === 'strength' ? 'strength' : id === 'running' ? 'running' : id === 'hockey' ? 'hockey' : '';
    const action = destination
      ? '<button type="button" class="ap-sport-open" data-open-sport="'+destination+'">Ouvrir mon espace <span>→</span></button>'
      : '<button type="button" class="ap-sport-open" data-open-generic="'+escapeHtml(id)+'">Ouvrir mon espace <span>→</span></button>';
    return '<article class="ap-sport-card'+(id===primary?' is-primary':'')+'">'+
      '<div class="ap-sport-card-top"><b>'+escapeHtml(label)+'</b>'+(id===primary?'<span class="ap-sport-primary">SPORT PRINCIPAL</span>':'')+'</div>'+
      '<p class="ap-sport-meta">'+escapeHtml(row.position || 'Discipline enregistrée')+' · '+escapeHtml(levelNames[row.experience_level] || 'Niveau non précisé')+'</p>'+
      '<div class="ap-sport-goals">'+(goals.length?goals.map(g=>'<span>'+g+'</span>').join(''):'<span>Objectifs à définir</span>')+'</div>'+
      action+'</article>';
  });
  panel.innerHTML = '<div class="ap-sport-heading"><div><div class="eyebrow">TON PROFIL SPORTIF</div><h2>Mes sports</h2></div><span class="ap-sport-count">'+cards.length+' discipline'+(cards.length>1?'s':'')+'</span></div>'+
    '<div class="ap-sport-grid">'+(cards.length?cards.join(''):'<p class="ap-muted">Aucun sport configuré. Ouvre les paramètres pour compléter ton profil.</p>')+'</div>';
  panel.querySelectorAll('[data-open-sport]').forEach(button => button.addEventListener('click', () => {
    const id = button.dataset.openSport;
    if (id === 'strength') {
      window.selectAthletixMode?.('strength');
    } else if (id === 'running') window.selectAthletixMode?.('running');
    else if (id === 'hockey') { window.toggleMainMenu?.(false); window.go?.('hockey'); }
  }));
  panel.querySelectorAll('[data-open-generic]').forEach(button => button.addEventListener('click', () => openGenericSport(button.dataset.openGeneric)));
}
function openGenericSport(sportId) {
  window.athletixActiveGenericSportId = sportId;
  window.athletixCurrentSportId = sportId;
  window.toggleMainMenu?.(false);
  document.querySelectorAll('#mainMenu .menu-choice').forEach(button => button.classList.remove('active'));
  document.querySelectorAll('#apOtherSportsMenu [data-sport-id]').forEach(button => button.classList.toggle('active',button.dataset.sportId===sportId));
  const row = sports.find(x => x.sport_id === sportId) || null;
  const custom = profile?.preferences?.customSports || [];
  const name = sportNames[sportId] || custom.find(x => x.id === sportId)?.name || sportId;
  let section = $('apGenericSport');
  if (!section) {
    section = document.createElement('section');
    section.id = 'apGenericSport';
    section.className = 'hide';
    document.querySelector('main')?.append(section);
  }
  const level = {beginner:'Débutant',intermediate:'Intermédiaire',advanced:'Avancé',returning:'Reprise'}[row?.experience_level] || 'Non précisé';
  const goals = (row?.goals || []).map(escapeHtml).join(' · ') || 'À définir';
  section.innerHTML = '<div class="ap-generic-head"><button type="button" class="ap-btn ap-secondary" id="apGenericBack">← Accueil</button><div class="ap-kicker">ATHLETIX PRO · ESPACE SPORTIF</div><h1 class="ap-title">'+escapeHtml(name)+'</h1><p class="ap-muted">Un espace dédié pour noter tes séances et suivre ton historique.</p></div>'+
    '<div class="ap-generic-profile"><b>Mon profil</b><p>Spécialité : '+escapeHtml(row?.position || 'Non précisée')+' · Niveau : '+level+'</p><p>Objectifs : '+goals+'</p></div>'+
    '<div class="ap-card"><div class="ap-kicker">NOUVELLE ACTIVITÉ</div><h2>Enregistrer une séance</h2><label class="ap-field" for="apGenericTitle">Nom de la séance</label><input class="ap-input" id="apGenericTitle" maxlength="80" placeholder="Ex. entraînement technique">'+
    '<label class="ap-field" for="apGenericType">Type d’activité</label><select class="ap-input" id="apGenericType">'+(activityTypes[sportId]||defaultActivityTypes).map(x=>'<option value="'+escapeHtml(x)+'">'+escapeHtml(x)+'</option>').join('')+'</select>'+
    '<label class="ap-field" for="apGenericDate">Date</label><input class="ap-input" id="apGenericDate" type="date" value="'+new Date().toISOString().slice(0,10)+'">'+
    '<label class="ap-field" for="apGenericDuration">Durée (minutes)</label><input class="ap-input" id="apGenericDuration" type="number" min="1" max="600" value="60">'+
    ''+renderSportMetricFields(sportId)+'<label class="ap-field" for="apGenericNotes">Notes</label><textarea class="ap-text" id="apGenericNotes" rows="3" maxlength="1000" placeholder="Ce que tu as travaillé, ton ressenti…"></textarea>'+
    '<div id="apGenericError" class="ap-alert"></div><div class="ap-actions"><button type="button" class="ap-btn ap-primary" id="apGenericSave">Enregistrer la séance</button></div></div>'+
    '<div class="ap-card"><div class="ap-kicker">MES STATISTIQUES</div><h2>Mon activité</h2><div id="apGenericStats" class="ap-generic-stats"><div class="ap-stat"><b>—</b><span>Séances</span></div><div class="ap-stat"><b>—</b><span>Minutes</span></div><div class="ap-stat"><b>—</b><span>30 derniers jours</span></div></div></div>'+
    '<div class="ap-card"><div class="ap-kicker">HISTORIQUE</div><h2>Mes dernières séances</h2><div id="apGenericHistory" class="ap-generic-history">Chargement…</div></div>';
  $('apGenericBack').addEventListener('click',()=>window.goToAthletixHome?.());
  $('apGenericSave').addEventListener('click',async()=>{
    const title=$('apGenericTitle').value.trim(), activityType=$('apGenericType').value, date=$('apGenericDate').value, duration=Number($('apGenericDuration').value), notes=$('apGenericNotes').value.trim();
    const errorBox=$('apGenericError'); errorBox.textContent='';
    let metrics; try { metrics=readSportMetricValues(sportId); } catch(metricError) { errorBox.textContent=metricError.message; return; }
    if(!title || !date || !Number.isInteger(duration) || duration<1 || duration>600){errorBox.textContent='Vérifie le nom, la date et la durée de ta séance.';return;}
    const {data:{user:current},error:authError}=await supabase.auth.getUser();
    if(authError || !current){errorBox.textContent='Ta session a expiré. Reconnecte-toi.';return;}
    const {error}=await supabase.from('training_sessions').insert({user_id:current.id,sport_id:sportId,session_type:'sport',title,started_at:new Date(date+'T12:00:00').toISOString(),duration_seconds:duration*60,notes,session_data:{source:'generic_sport_workspace',activity_type:activityType,metrics}});
    if(error){errorBox.textContent='Enregistrement impossible : '+error.message;return;}
    $('apGenericTitle').value='';$('apGenericNotes').value='';
    loadGenericSportHistory(sportId);
  });
  window.toggleMainMenu?.(false);
  window.go?.('apGenericSport');
  loadGenericSportHistory(sportId);
}
async function loadGenericSportHistory(sportId) {
  const target=$('apGenericHistory'); if(!target)return;
  const {data:{user:current}}=await supabase.auth.getUser();
  if(!current){target.textContent='Reconnecte-toi pour consulter ton historique.';return;}
  const {data,error}=await supabase.from('training_sessions').select('id,title,started_at,duration_seconds,notes,session_data').eq('user_id',current.id).eq('sport_id',sportId).order('started_at',{ascending:false}).limit(100);
  if(error){target.textContent='Impossible de charger l’historique.';return;}
  const rows=data||[];
  const now=Date.now(), monthAgo=now-30*86400000;
  const recent=rows.filter(x=>new Date(x.started_at).getTime()>=monthAgo).length;
  const minutes=Math.round(rows.reduce((sum,x)=>sum+Math.max(0,Number(x.duration_seconds)||0),0)/60);
  const stats=$('apGenericStats');
  if(stats) stats.innerHTML='<div class="ap-stat"><b>'+rows.length+'</b><span>Séances · 100 dernières max.</span></div><div class="ap-stat"><b>'+minutes+'</b><span>Minutes cumulées</span></div><div class="ap-stat"><b>'+recent+'</b><span>30 derniers jours</span></div>';
  target.innerHTML=rows.length?rows.slice(0,12).map(x=>'<article class="ap-generic-history-item"><b>'+escapeHtml(x.title)+'</b><span>'+escapeHtml(x.session_data?.activity_type||'Séance')+' · '+new Date(x.started_at).toLocaleDateString('fr-BE')+' · '+Math.round(Number(x.duration_seconds||0)/60)+' min</span><p>'+renderSavedSportMetrics(x.session_data?.metrics||{})+escapeHtml(x.notes||'')+'</p><button type="button" class="ap-btn ap-danger ap-delete-session" data-session-id="'+escapeHtml(x.id)+'">Supprimer cette séance</button></article>').join(''):'Aucune séance enregistrée pour le moment.';
  target.querySelectorAll('[data-session-id]').forEach(button=>button.addEventListener('click',async()=>{
    if(!confirm('Supprimer définitivement cette séance ?'))return;
    button.disabled=true;
    const {data:{user:owner}}=await supabase.auth.getUser();
    if(!owner){target.textContent='Reconnecte-toi pour modifier ton historique.';return;}
    const {error:deleteError}=await supabase.from('training_sessions').delete().eq('id',button.dataset.sessionId).eq('user_id',owner.id).eq('sport_id',sportId);
    if(deleteError){button.disabled=false;alert('Impossible de supprimer cette séance.');return;}
    loadGenericSportHistory(sportId);
  }));
}
function renderOtherSportsMenu(rows) {
  const host = $('apOtherSportsMenu');
  if (!host) return;
  const custom = profile?.preferences?.customSports || [];
  const coreIds = new Set(['strength','running','hockey']);
  const extras = (rows || []).filter(row => !coreIds.has(row.sport_id));
  if (!extras.length) { host.innerHTML = ''; return; }
  const icons = {football:'⚽',swimming:'🏊',cycling:'🚴',tennis:'🎾',basketball:'🏀'};
  host.innerHTML = '<div class="menu-heading">AUTRES SPORTS</div>' + extras.map(row => {
    const id = row.sport_id;
    const label = sportNames[id] || custom.find(item => item.id === id)?.name || id;
    return '<button type="button" class="menu-choice" data-sport-id="'+escapeHtml(id)+'"><span>'+ (icons[id] || '🏅') +'</span><span><b>'+escapeHtml(label)+'</b><small>Ouvrir mon espace sportif</small></span></button>';
  }).join('');
  host.querySelectorAll('[data-sport-id]').forEach(button => button.addEventListener('click', () => openGenericSport(button.dataset.sportId)));
}
function applySportConfiguration(sportRows, primarySportId) {
  const rows = sportRows || [];
  sports = rows;
  const ids = new Set(rows.map(x => x.sport_id));
  const strength = ids.has('strength');
  const running = ids.has('running');
  const hockey = ids.has('hockey');
  window.athletixHasStrength = strength;
  const menuVisibility = {menuStrength:strength,menuRunning:running,menuHockey:hockey};
  Object.entries(menuVisibility).forEach(([id,visible]) => {
    const button = $(id);
    if (button) button.style.display = visible ? '' : 'none';
  });
  renderOtherSportsMenu(rows);
  renderSportDashboard(rows, primarySportId);
  programUiStyles();
  mountSportPrograms({supabase,user,sports:rows,profile,sportNames,dayOptions});
  const primary = primarySportId || rows.find(x => x.is_primary)?.sport_id || rows[0]?.sport_id;
  window.athletixSelectedSportId = primary || 'strength';
  window.athletixCurrentSportId = 'strength';
  document.querySelectorAll('#mainMenu .menu-choice').forEach(button => button.classList.remove('active'));
  if (primary === 'running') $('menuRunning')?.classList.add('active');
  else if (primary === 'hockey') $('menuHockey')?.classList.add('active');
  else if (primary && !['strength','running','hockey'].includes(primary)) {
    document.querySelector('#apOtherSportsMenu [data-sport-id="'+CSS.escape(primary)+'"]')?.classList.add('active');
  } else $('menuStrength')?.classList.add('active');
  // Après le questionnaire, on conserve toujours l'accueil ATHLETIX et ses rubriques principales.
  window.toggleMainMenu?.(false);
  window.go?.('home');
  document.querySelectorAll('#mainMenu .menu-choice').forEach(button => {
    if (['menuStrength','menuRunning','menuHockey','apSettingsButton'].includes(button.id)) return;
    button.style.display = '';
  });
}
window.goToAthletixHome = function() {
  window.athletixCurrentSportId = 'strength';
  window.go?.('home');
};
window.selectAthletixMode = function(mode) {
  window.toggleMainMenu?.(false);
  if (!['strength','running','hockey'].includes(mode)) return;
  window.athletixCurrentSportId = mode;
  if (mode === 'strength') window.go?.('strength');
  else window.go?.(mode);
};
window.openAthletixSession = function() {
  const sportId = window.athletixCurrentSportId || window.athletixSelectedSportId || 'strength';
  if (sportId === 'strength') { window.go?.('workout'); return; }
  if (sportId === 'running') { window.go?.('running'); window.runShowTab?.('record'); return; }
  if (sportId === 'hockey') {
    window.go?.('hockey');
    return;
  }
  openGenericSport(sportId);
};
function injectStyles() {
  if ($('athProProfileStyles')) return;
  const style = document.createElement('style'); style.id = 'athProProfileStyles';
  style.textContent = `
  .ap-overlay{position:fixed;inset:0;z-index:10000;background:rgba(9,9,11,.97);overflow:auto;padding:22px 14px;color:#f5f5f6;font:15px/1.5 system-ui,sans-serif}
  .ap-shell{width:min(100%,760px);margin:18px auto 50px}.ap-card{background:#151518;border:1px solid #333338;border-radius:22px;padding:clamp(18px,4vw,30px);box-shadow:0 20px 70px #0008}
  .ap-kicker{color:#ff555c;font-size:11px;font-weight:800;letter-spacing:1.5px}.ap-title{font-size:clamp(25px,5vw,34px);line-height:1.15;margin:7px 0}.ap-muted{color:#a1a1aa;font-size:13px}
  .ap-progress{height:6px;border-radius:9px;background:#29292f;margin:20px 0;overflow:hidden}.ap-progress span{display:block;height:100%;background:linear-gradient(90deg,#ff3038,#ff777d);transition:width .2s}
  .ap-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:10px;margin:12px 0 18px}
  .ap-option{display:flex;align-items:center;gap:9px;border:1px solid #45454d;background:#111114;border-radius:12px;padding:12px;min-height:48px;color:#f5f5f6;font-size:13px}
  .ap-option:has(input:checked){border-color:#ff3038;background:#301317}.ap-option input{accent-color:#ff3038;width:17px;height:17px;flex:0 0 17px}.ap-option input:disabled{opacity:.7}.ap-required-sport{display:block;color:#ff858a;font-size:9px;letter-spacing:.5px;margin-top:3px}
  .ap-field{display:block;margin:15px 0 6px;font-size:12px;font-weight:700;color:#e4e4e7}.ap-input,.ap-select,.ap-text{width:100%;padding:12px 13px;border:1px solid #45454d;border-radius:11px;background:#09090b;color:#fff;font:inherit}
  .ap-actions{display:flex;gap:10px;justify-content:space-between;margin-top:24px;flex-wrap:wrap}.ap-btn{border:0;border-radius:12px;padding:13px 18px;font-weight:800;cursor:pointer}.ap-primary{background:linear-gradient(100deg,#ff3038,#ff777d);color:#ffffff}.ap-secondary{background:#29292f;color:#f5f5f6;border:1px solid #45454d}.ap-danger{background:#301317;color:#ffdce1;border:1px solid #713039}
  .ap-section{border-top:1px solid #333338;padding-top:18px;margin-top:18px}.ap-alert{display:none;background:#301317;border:1px solid #713039;border-radius:11px;padding:11px;margin:12px 0;color:#ffe5e7;font-size:13px}.ap-alert.show{display:block}
  .ap-pill{display:inline-flex;padding:5px 9px;border-radius:20px;background:#301317;color:#ffb5b8;font-size:11px;margin:3px}
  .ap-generic-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;margin-top:12px}.ap-stat{background:#111114;border:1px solid #333338;border-radius:12px;padding:12px;min-width:0}.ap-stat b{display:block;color:#ff666c;font-size:23px}.ap-stat span{display:block;color:#a1a1aa;font-size:10px;line-height:1.35;margin-top:4px}
  .ap-generic-head{margin:8px 0 16px}.ap-generic-head h1{margin-top:8px}.ap-generic-profile,.ap-generic-history-item{background:#151518;border:1px solid #333338;border-radius:14px;padding:14px;margin:10px 0}.ap-generic-profile p,.ap-generic-history-item p{color:#a1a1aa;font-size:12px;margin:7px 0 0}.ap-generic-history-item{display:flex;flex-direction:column;gap:4px}.ap-generic-history-item span{font-size:11px;color:#ff858a}
  .ap-sport-settings{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px;margin:12px 0}.ap-sport-setting-card{background:#111114;border:1px solid #38383f;border-radius:14px;padding:13px}.ap-sport-setting-card.is-primary{border-color:#ff3038}.ap-sport-setting-head{display:flex;align-items:center;justify-content:space-between;gap:8px}.ap-sport-setting-head span{font-size:9px;letter-spacing:.6px;color:#ffb5b8;background:#301317;border-radius:20px;padding:4px 7px}.ap-sport-setting-card p{font-size:12px;color:#b8b8c0;margin:8px 0}
  .ap-sport-dashboard{margin:18px 0 24px}.ap-sport-heading{display:flex;align-items:end;justify-content:space-between;gap:12px;margin:0 0 12px}.ap-sport-heading h2{margin:3px 0;font-size:21px}.ap-sport-count{font-size:11px;color:#a1a1aa;background:#29292f;border:1px solid #45454d;border-radius:20px;padding:5px 9px;white-space:nowrap}.ap-sport-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px}.ap-sport-card{background:#151518;border:1px solid #333338;border-radius:16px;padding:15px;min-width:0}.ap-sport-card.is-primary{border-color:#ff3038;box-shadow:inset 0 0 0 1px #ff3038}.ap-sport-card-top{display:flex;align-items:center;justify-content:space-between;gap:8px}.ap-sport-card-top b{font-size:16px}.ap-sport-primary{font-size:9px;letter-spacing:.7px;color:#ffb5b8;background:#301317;border-radius:20px;padding:4px 7px}.ap-sport-meta{color:#a1a1aa;font-size:12px;margin:7px 0}.ap-sport-goals{display:flex;flex-wrap:wrap;gap:5px;margin:10px 0}.ap-sport-goals span{font-size:10px;color:#e4e4e7;background:#29292f;border-radius:20px;padding:5px 8px}.ap-sport-open{width:100%;margin-top:8px;border:0;border-radius:10px;padding:10px 12px;background:#301317;color:#ffb5b8;font-weight:750;text-align:left;cursor:pointer}.ap-sport-open span{float:right}.ap-sport-status{display:block;color:#a1a1aa;font-size:11px;margin-top:12px}
  body.ap-lock{overflow:hidden}
  `;
  document.head.append(style);
}
function makeOverlay(id, html) {
  $(id)?.remove();
  const node = document.createElement('div'); node.id = id; node.className = 'ap-overlay'; node.innerHTML = html; document.body.append(node); document.body.classList.add('ap-lock'); return node;
}
function showMessage(node, text) { const alert = node.querySelector('.ap-alert'); if (alert) { alert.textContent = text; alert.classList.add('show'); } }
function selectedValues(root, name) { return [...root.querySelectorAll(`input[name="${name}"]:checked`)].map(el => el.value); }
function checkboxGroup(items, name, selected = [], locked = []) {
  return items.map(item => {
    const value = Array.isArray(item) ? item[0] : item, label = Array.isArray(item) ? item[1] : item;
    const required = locked.includes(value);
    return `<label class="ap-option"><input type="checkbox" name="${name}" value="${escapeHtml(value)}" ${selected.includes(value)?'checked':''} ${required?'disabled':''}><span>${escapeHtml(label)}${required?'<small class="ap-required-sport">Obligatoire</small>':''}</span></label>`;
  }).join('');
}
function buildQuestionnaire(existing = {}) {
  const prefs = existing.preferences || {};
  const oldSports = Array.isArray(existing.sports) ? existing.sports : [];
  const chosen = [...new Set([...REQUIRED_SPORT_IDS, ...oldSports.map(x => x.sport_id)])].slice(0, MAX_SPORTS);
  const known = Object.keys(sportNames);
  const allSports = [...known.map(id => [id,sportNames[id]]), ...(prefs.customSports || []).map(x => [x.id,x.name])];
  const root = makeOverlay('athProOnboarding', `
  <div class="ap-shell"><div class="ap-card">
   <div class="ap-kicker">CONFIGURATION PERSONNELLE · ATHLETIX PRO</div><h1 class="ap-title">Construisons ton espace sportif.</h1>
   <p class="ap-muted">Quelques questions pour adapter tes modules, tes objectifs et ton planning. Tu pourras tout modifier plus tard dans Paramètres.</p>
   <div class="ap-progress"><span id="apProgress" style="width:25%"></span></div><div id="apError" class="ap-alert"></div>
   <form id="apOnboardingForm">
    <section data-step="0"><h2>1. Quels sports pratiques-tu ?</h2><p class="ap-muted">Musculation et course à pied sont obligatoires. Choisis au maximum un autre sport (3 au total).</p>
     <div class="ap-grid">${checkboxGroup(allSports,'sports',chosen,REQUIRED_SPORT_IDS)}</div>
     <label class="ap-field" for="apCustomSport">Ajouter un sport personnalisé</label><div style="display:flex;gap:8px"><input class="ap-input" id="apCustomSport" maxlength="40" placeholder="Ex. volley, escalade…"><button class="ap-btn ap-secondary" type="button" id="apAddSport">Ajouter</button></div>
     <div id="apCustomList"></div>
    </section>
    <section data-step="1" hidden><h2>2. Ton profil sportif</h2>
     <label class="ap-field" for="apPrimary">Sport principal</label><select class="ap-select" id="apPrimary" required></select>
     <p class="ap-muted">Chaque sport possède son propre profil, ses objectifs et son niveau. Tu peux donc suivre plusieurs disciplines sans mélanger leurs informations.</p>
     <div id="apSportDetails"></div>
    </section>
    <section data-step="2" hidden><h2>3. Ton organisation</h2><p class="ap-muted">Choisis les jours souhaités pour chaque sport. Si deux sports tombent le même jour, le planning commun cherchera une autre date proche pour éviter les séances multiples.</p><div id="apSportDays"></div>
     <label class="ap-field" for="apDuration">Durée habituelle souhaitée</label><select class="ap-select" id="apDuration"><option value="30">Environ 30 minutes</option><option value="45" selected>Environ 45 minutes</option><option value="60">Environ 1 heure</option><option value="75">75 minutes ou plus</option><option value="flexible">Variable</option></select>
     <label class="ap-field">Matériel disponible</label><div class="ap-grid">${checkboxGroup(equipmentOptions,'equipment',prefs.equipment || [])}</div>
    </section>
    <section data-step="3" hidden><h2>4. Vérifie ton profil</h2><p class="ap-muted">Tes réponses serviront à configurer ton espace. Les informations de santé ne sont pas demandées ici.</p><div id="apSummary" class="ap-section"></div>
     <label class="ap-field" for="apDisplayName">Nom affiché</label><input class="ap-input" id="apDisplayName" maxlength="60" value="${escapeHtml(user?.user_metadata?.display_name || '')}" required>
    </section>
    <div class="ap-actions"><button type="button" id="apBack" class="ap-btn ap-secondary" hidden>Retour</button><span style="flex:1"></span><button type="button" id="apNext" class="ap-btn ap-primary">Continuer</button><button type="submit" id="apSave" class="ap-btn ap-primary" hidden>Enregistrer mon profil</button></div>
   </form>
  </div></div>`);
  let step = 0, customSports = [...(prefs.customSports || [])];
  const sections = [...root.querySelectorAll('[data-step]')];
  const sportDayChoices = Object.fromEntries(oldSports.map(x=>[x.sport_id,[...(x.availability?.days||prefs.weeklyAvailability||[])]]));
  const renderSportDayChoices = () => {
    const ids=selectedValues(root,'sports');
    const host=$('apSportDays');
    if(!host)return;
    host.innerHTML=ids.map(id=>{
      if(!sportDayChoices[id])sportDayChoices[id]=[...(prefs.weeklyAvailability||[])];
      const label=allSports.find(x=>x[0]===id)?.[1]||customSports.find(x=>x.id===id)?.name||id;
      return '<div class="ap-section"><h3>'+escapeHtml(label)+'</h3><div class="ap-grid">'+checkboxGroup(dayOptions,'days-'+id,sportDayChoices[id])+'</div></div>';
    }).join('');
    host.querySelectorAll('input[type="checkbox"]').forEach(input=>input.addEventListener('change',()=>{
      const id=input.name.slice(5);
      sportDayChoices[id]=selectedValues(root,input.name);
    }));
  };
  const sportDetails = Object.fromEntries(oldSports.map(x => [x.sport_id, {
    position: x.position || '',
    experience: x.experience_level || 'beginner',
    goals: Array.isArray(x.goals) ? x.goals : (prefs.goals || [])
  }]));
  const updatePrimary = () => {
    const ids = selectedValues(root,'sports');
    const select = $('apPrimary');
    const old = select.value;
    select.innerHTML = ids.map(id => `<option value="${escapeHtml(id)}">${escapeHtml(allSports.find(x=>x[0]===id)?.[1] || customSports.find(x=>x.id===id)?.name || id)}</option>`).join('');
    if (ids.includes(old)) select.value = old;
    if (ids.length && !select.value) select.value = ids[0];
    const hints = Object.fromEntries(BUILT_IN_SPORTS.map(sport => [sport.id, sport.positionHint]));
    ids.forEach(id => {
      if (!sportDetails[id]) sportDetails[id] = {position:'',experience:'beginner',goals:[]};
    });
    const details = $('apSportDetails');
    if (details) details.innerHTML = ids.map(id => {
      const sport = allSports.find(x=>x[0]===id)?.[1] || customSports.find(x=>x.id===id)?.name || id;
      const d = sportDetails[id];
      const key = escapeHtml(id);
      return `<div class="ap-section" data-sport-card="${key}">
        <h3>${escapeHtml(sport)}</h3>
        <label class="ap-field" for="apPosition-${key}">${escapeHtml(hints[id] || 'Poste ou spécialité dans ce sport')}</label>
        <input class="ap-input" id="apPosition-${key}" data-sport-position="${key}" maxlength="50" value="${escapeHtml(d.position)}" placeholder="Facultatif">
        <label class="ap-field" for="apExperience-${key}">Ton expérience en ${escapeHtml(sport.toLowerCase())}</label>
        <select class="ap-select" id="apExperience-${key}" data-sport-experience="${key}">
          <option value="beginner" ${d.experience==='beginner'?'selected':''}>Débutant</option>
          <option value="intermediate" ${d.experience==='intermediate'?'selected':''}>Intermédiaire</option>
          <option value="advanced" ${d.experience==='advanced'?'selected':''}>Avancé</option>
          <option value="returning" ${d.experience==='returning'?'selected':''}>Reprise</option>
        </select>
        <label class="ap-field">Objectifs pour ${escapeHtml(sport.toLowerCase())}</label>
        <div class="ap-grid">${checkboxGroup(goalOptions,'goals-'+key,d.goals)}</div>
      </div>`;
    }).join('');
    if (details) {
      details.querySelectorAll('[data-sport-position]').forEach(el => el.addEventListener('input', () => { sportDetails[el.dataset.sportPosition].position = el.value; }));
      details.querySelectorAll('[data-sport-experience]').forEach(el => el.addEventListener('change', () => { sportDetails[el.dataset.sportExperience].experience = el.value; }));
      details.querySelectorAll('[data-sport-card]').forEach(card => {
        const id = card.dataset.sportCard;
        card.querySelectorAll('input[name="goals-'+id+'"]').forEach(el => el.addEventListener('change', () => {
          sportDetails[id].goals = selectedValues(card,'goals-'+id);
        }));
      });
    }
  };
  const renderCustom = () => {
    const box = $('apCustomList'); if (box) box.innerHTML = customSports.map(x=>`<span class="ap-pill">${escapeHtml(x.name)}</span>`).join('');
  };
  const handleSportChange = el => {
    if (el.checked && selectedValues(root,'sports').length > MAX_SPORTS) {
      el.checked = false;
      showMessage(root,'Tu peux choisir 3 sports maximum : musculation, course à pied et un sport supplémentaire.');
    }
    updatePrimary();
  };
  root.querySelectorAll('input[name="sports"]').forEach(el => el.addEventListener('change', () => handleSportChange(el)));
  $('apAddSport').addEventListener('click', () => {
    const input = $('apCustomSport'), name = input.value.trim();
    if (name.length < 2) return;
    if (selectedValues(root,'sports').length >= MAX_SPORTS) return showMessage(root,'Tu as déjà choisi 3 sports. Décoche ton sport supplémentaire avant d’en ajouter un autre.');
    let id = name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,28);
    if (!id) id = 'custom-sport';
    if (allSports.some(x=>x[0]===id) || customSports.some(x=>x.id===id)) return showMessage(root,'Ce sport existe déjà dans la liste.');
    customSports.push({id,name}); allSports.push([id,name]);
    const holder = root.querySelector('section[data-step="0"] .ap-grid');
    holder.insertAdjacentHTML('beforeend',checkboxGroup([[id,name]],'sports',[id]));
    const customCheckbox = holder.lastElementChild.querySelector('input');
    customCheckbox.addEventListener('change', () => handleSportChange(customCheckbox));
    input.value=''; updatePrimary(); renderCustom();
  });
  const renderStep = () => {
    sections.forEach((section,i)=>section.hidden=i!==step);
    $('apProgress').style.width=((step+1)*25)+'%';
    $('apBack').hidden=step===0; $('apNext').hidden=step===3; $('apSave').hidden=step!==3;
    if(step===2) renderSportDayChoices();
    if(step===3) {
      const ids=selectedValues(root,'sports'),names=ids.map(id=>allSports.find(x=>x[0]===id)?.[1]||customSports.find(x=>x.id===id)?.name||id);
      const goalSummary=ids.map(id=>{const sport=allSports.find(x=>x[0]===id)?.[1]||customSports.find(x=>x.id===id)?.name||id;return escapeHtml(sport)+': '+(sportDetails[id]?.goals||[]).map(escapeHtml).join(', ')}).filter(x=>!x.endsWith(': ')).join(' · '); $('apSummary').innerHTML='<p><b>Sports :</b> '+names.map(escapeHtml).join(', ')+'</p><p><b>Objectifs par sport :</b> '+(goalSummary||'Aucun objectif')+'</p><p><b>Disponibilités :</b> '+selectedValues(root,'sports').map(id=>(allSports.find(x=>x[0]===id)?.[1]||id)+': '+(sportDayChoices[id]||[]).map(x=>dayOptions.find(d=>d[0]===x)?.[1]||x).join(', ')).join(' · ')+'</p>';
    }
  };
  $('apNext').addEventListener('click',()=>{
    if(step===0) {
      const ids=selectedValues(root,'sports');
      if(!REQUIRED_SPORT_IDS.every(id=>ids.includes(id))) return showMessage(root,'La musculation et la course à pied sont obligatoires.');
      if(ids.length>MAX_SPORTS) return showMessage(root,'Choisis 3 sports maximum.');
    }
    if(step===1 && !selectedValues(root,'sports').some(id => (sportDetails[id]?.goals || []).length)) return showMessage(root,'Choisis au moins un objectif pour au moins un de tes sports.');
    if(step===2 && selectedValues(root,'sports').some(id=>!(sportDayChoices[id]||[]).length)) return showMessage(root,'Choisis au moins un jour pour chaque sport.');
    step=Math.min(3,step+1); renderStep();
  });
  $('apBack').addEventListener('click',()=>{step=Math.max(0,step-1);renderStep()});
  root.querySelector('#apOnboardingForm').addEventListener('submit',async e=>{
    e.preventDefault(); if(busy)return; busy=true; $('apSave').disabled=true; $('apSave').textContent='Enregistrement…';
    try {
      const ids=selectedValues(root,'sports'), primary=$('apPrimary').value, equipment=selectedValues(root,'equipment');
      const daysBySport=Object.fromEntries(ids.map(id=>[id,[...(sportDayChoices[id]||[])]]));
      const days=[...new Set(ids.flatMap(id=>daysBySport[id]))];
      const goals = [...new Set(ids.flatMap(id => sportDetails[id]?.goals || []))];
      const displayName=$('apDisplayName').value.trim();
      if(!displayName) throw new Error('Entre un nom affiché.');
      if (!user?.id) throw new Error('Ta session a expiré. Reconnecte-toi puis réessaie.');
      if (!REQUIRED_SPORT_IDS.every(id=>ids.includes(id))) throw new Error('La musculation et la course à pied sont obligatoires.');
      if (ids.length > MAX_SPORTS) throw new Error('Choisis 3 sports maximum.');
      if (!ids.length || !ids.includes(primary)) throw new Error('Sélectionne un sport principal parmi tes sports.');
      const selected=ids.map(id=>({user_id:user.id,sport_id:id,is_primary:id===primary,discipline:id==='running'?'running':null,position:sportDetails[id]?.position.trim()||null,experience_level:sportDetails[id]?.experience||'beginner',goals:sportDetails[id]?.goals||[],equipment,availability:{days:daysBySport[id]}}));
      const {error:profileError}=await supabase.from('profiles').upsert({user_id:user.id,display_name:displayName,onboarding_completed:false,preferences:{goals,weeklyAvailability:days,equipment,sessionDuration:$('apDuration').value,customSports,primarySportId:primary}}, {onConflict:'user_id'});
      if(profileError) throw profileError;
      // user_id is required by the INSERT RLS policy: auth.uid() must own every row.
      // Upsert first, then remove only sports that were deselected; this avoids wiping
      // the complete sport profile before a potentially failing insert.
      const {error:sportError}=await supabase.from('user_sports').upsert(selected,{onConflict:'user_id,sport_id'});
      if(sportError) throw sportError;
      const keepList='('+ids.map(id=>'"'+id.replace(/"/g,'')+'"').join(',')+')';
      const {error:deleteError}=await supabase.from('user_sports').delete().eq('user_id',user.id).not('sport_id','in',keepList);
      if(deleteError) throw deleteError;
      const {error:completeError}=await supabase.from('profiles').update({onboarding_completed:true}).eq('user_id',user.id);
      if(completeError) throw completeError;
      await supabase.auth.updateUser({data:{display_name:displayName}});
      profile={onboarding_completed:true,display_name:displayName,preferences:{goals,weeklyAvailability:days,equipment,sessionDuration:$('apDuration').value,customSports,primarySportId:primary}};
      closeOverlay(root); addSettingsEntry(); setWelcomeName(displayName); applySportConfiguration(selected, primary);
    } catch(error) {
      showMessage(root,error.message || 'Impossible d’enregistrer le profil. Réessaie.');
      $('apSave').disabled=false; $('apSave').textContent='Enregistrer mon profil';
    } finally {busy=false;}
  });
  updatePrimary(); renderCustom(); renderStep();
}
function closeOverlay(root){root.remove();document.body.classList.remove('ap-lock')}
function setWelcomeName(name) {
  const heading=document.querySelector('.home-welcome-copy h1');
  if(heading) heading.innerHTML='Salut '+escapeHtml(name)+' !<br><span>On avance à ton rythme.</span>';
}
function addSettingsEntry() {
  if($('apSettingsButton')) return;
  const menu=$('mainMenu'); if(!menu)return;
  const button=document.createElement('button'); button.id='apSettingsButton'; button.type='button'; button.className='menu-choice';
  button.innerHTML='<span>⚙️</span><span><b>Paramètres</b><small>Compte et personnalisation</small></span>';
  button.addEventListener('click',()=>{window.toggleMainMenu?.(false);openSettings()});
  menu.append(button);
  const foot=menu.querySelector('.menu-foot'); if(foot)foot.textContent='ATHLETIX PRO';
}
async function openSettings() {
  const {data:{user:current},error}=await supabase.auth.getUser(); if(error||!current){location.replace('./auth.html');return;}
  const {data:p}=await supabase.from('profiles').select('*').eq('user_id',current.id).maybeSingle();
  const {data:s}=await supabase.from('user_sports').select('*').eq('user_id',current.id);
  const prefs=p?.preferences||{};
  const root=makeOverlay('athProSettings',`
   <div class="ap-shell"><div class="ap-card"><div class="ap-kicker">ATHLETIX PRO</div><h1 class="ap-title">Paramètres</h1><p class="ap-muted">Gère ton compte et adapte ton espace sportif.</p><div id="apSettingsError" class="ap-alert"></div>
    <div class="ap-section"><h2>Mon compte</h2><p class="ap-muted">${escapeHtml(current.email)}</p><label class="ap-field" for="apsName">Nom affiché</label><input id="apsName" class="ap-input" maxlength="60" value="${escapeHtml(p?.display_name||current.user_metadata?.display_name||'')}">
     <label class="ap-field" for="apsPassword">Changer le mot de passe</label><input id="apsPassword" class="ap-input" type="password" minlength="10" placeholder="Nouveau mot de passe (10 caractères minimum)">
    </div>
    <div class="ap-section"><h2>Mes sports</h2><div class="ap-sport-settings">${(s||[]).map(x=>{const sportName=sportNames[x.sport_id]||prefs.customSports?.find(c=>c.id===x.sport_id)?.name||x.sport_id;const level={beginner:'Débutant',intermediate:'Intermédiaire',advanced:'Avancé',returning:'Reprise'}[x.experience_level]||'Non précisé';return `<article class="ap-sport-setting-card${x.is_primary?' is-primary':''}"><div class="ap-sport-setting-head"><b>${escapeHtml(sportName)}</b>${x.is_primary?'<span>SPORT PRINCIPAL</span>':''}</div><p><b>Poste / spécialité :</b> ${escapeHtml(x.position||'Non précisé')}</p><p><b>Expérience :</b> ${level}</p><div class="ap-sport-goals">${(x.goals||[]).map(g=>`<span>${escapeHtml(g)}</span>`).join('')||'<span>Objectifs à définir</span>'}</div></article>`}).join('')||'<p class="ap-muted">Aucun sport enregistré.</p>'}</div>
     <p class="ap-muted">Pour modifier tes sports, tes objectifs, ton matériel ou tes disponibilités, utilise « Modifier mon questionnaire ».</p>
    </div>
    <div class="ap-section"><h2>Préférences communes</h2><p>Durée habituelle : <b>${escapeHtml(prefs.sessionDuration||'45')} min</b></p><p>Matériel : ${(prefs.equipment||[]).map(escapeHtml).join(', ')||'Non renseigné'}</p><p>Disponibilités : ${(prefs.weeklyAvailability||[]).map(x=>dayOptions.find(d=>d[0]===x)?.[1]||x).map(escapeHtml).join(', ')||'Non renseignées'}</p></div>
    <div class="ap-actions"><button id="apsClose" class="ap-btn ap-secondary">Fermer</button><button id="apsEdit" class="ap-btn ap-secondary">Modifier mon questionnaire</button><button id="apsSave" class="ap-btn ap-primary">Enregistrer</button></div>
    <div class="ap-section"><button id="apsLogout" class="ap-btn ap-danger">Se déconnecter</button><p class="ap-muted">Tu peux aussi demander la suppression définitive de ton compte et des données associées.</p><button id="apsDeleteAccount" class="ap-btn ap-danger" type="button">Supprimer mon compte</button></div>
   </div></div>`);
  $('apsClose').addEventListener('click',()=>{closeOverlay(root)});
  $('apsEdit').addEventListener('click',()=>{closeOverlay(root);buildQuestionnaire({preferences:prefs,sports:s||[]})});
  $('apsSave').addEventListener('click',async()=>{
    const name=$('apsName').value.trim(),password=$('apsPassword').value;
    try{
      if(!name) throw new Error('Le nom affiché ne peut pas être vide.');
      const {error:pe}=await supabase.from('profiles').upsert({user_id:current.id,display_name:name,onboarding_completed:true,preferences:prefs},{onConflict:'user_id'}); if(pe)throw pe;
      const {error:ue}=await supabase.auth.updateUser({data:{display_name:name,...(password?{}:{})}}); if(ue)throw ue;
      if(password){if(password.length<10)throw new Error('Le mot de passe doit contenir au moins 10 caractères.');const {error:pw}=await supabase.auth.updateUser({password});if(pw)throw pw;}
      setWelcomeName(name); $('apsPassword').value=''; $('apsSave').textContent='Enregistré ✓';
    }catch(err){showMessage(root,err.message||'Impossible d’enregistrer les modifications.')}
  });
  $('apsLogout').addEventListener('click',async()=>{await supabase.auth.signOut();location.replace('./auth.html')});
  $('apsDeleteAccount').addEventListener('click',()=>{location.href='./delete-account.html'});
}
async function start() {
  injectStyles();
  const {data:{user:current},error}=await supabase.auth.getUser();
  if(error||!current){location.replace('./auth.html');return;}
  user=current;
  const {data:p,error:profileError}=await supabase.from('profiles').select('*').eq('user_id',user.id).maybeSingle();
  if(profileError){console.error('Lecture du profil ATHLETIX PRO impossible',profileError);return;}
  if(!p){
    const {error:insertError}=await supabase.from('profiles').insert({user_id:user.id,display_name:user.user_metadata?.display_name||null,onboarding_completed:false,preferences:{}});
    if(insertError){console.error('Création du profil ATHLETIX PRO impossible',insertError);return;}
    profile={onboarding_completed:false,preferences:{}};
  } else profile=p;
  if(!profile.onboarding_completed){
    const {data:s}=await supabase.from('user_sports').select('*').eq('user_id',user.id);
    buildQuestionnaire({preferences:profile.preferences,sports:s||[]});
  } else {setWelcomeName(profile.display_name||user.user_metadata?.display_name||'');addSettingsEntry(); const {data:s}=await supabase.from('user_sports').select('*').eq('user_id',user.id); applySportConfiguration(s||[],profile.preferences?.primarySportId);}
  window.dispatchEvent(new CustomEvent('athletix-profile-ready'));
}
start().catch(error=>console.error('Initialisation ATHLETIX PRO',error));
