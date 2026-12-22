import { buildSportProgram, formatProgramLevel } from './sport-program.mjs';

const $ = id => document.getElementById(id);
const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, c => ({
  '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
}[c]));

let currentConfig = null;

export function mountSportPrograms(config) {
  currentConfig = config;
  let section = $('apPrograms');
  if (!section) {
    section = document.createElement('section');
    section.id = 'apPrograms';
    section.className = 'hide';
    document.querySelector('main')?.append(section);
  }
  section.innerHTML = '<div class="ap-program-head"><div class="ap-kicker">ATHLETIX PRO · PLANIFICATION</div><h1>Mes programmes</h1><p class="ap-muted">Des propositions organisées selon tes sports, tes objectifs, ton niveau et tes jours disponibles.</p></div><div id="apProgramsMessage" class="ap-program-message" role="status"></div><div id="apProgramsList"></div><p class="ap-program-footnote">Les programmes sont des repères adaptables, pas des obligations. Ils ne remplacent pas les entraînements de club, les conseils de ton entraîneur ni les temps de repos.</p>';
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
    homeCard.innerHTML = '<div><div class="ap-kicker">PLANIFICATION</div><b>Créer mes programmes sportifs</b><p>Un planning distinct pour chaque sport de mon profil.</p></div><button type="button" class="ap-btn ap-primary">Voir mes programmes →</button>';
    homeCard.querySelector('button').addEventListener('click', openSportPrograms);
    const dashboard = $('apSportDashboard');
    if (dashboard) dashboard.insertAdjacentElement('afterend', homeCard);
    else $('home')?.prepend(homeCard);
  } else {
    const dashboard = $('apSportDashboard');
    if (dashboard && homeCard.previousElementSibling !== dashboard) dashboard.insertAdjacentElement('afterend', homeCard);
  }
  renderSportPrograms();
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
      (program ? '<div class="ap-program-current"><b>'+escapeHtml(program.title)+'</b><span>Mis à jour le '+new Date(program.updated_at).toLocaleDateString('fr-BE')+'</span><div class="ap-program-session-list">'+sessions.map(session => '<div class="ap-program-session"><b>'+escapeHtml(session.day_label)+' · '+escapeHtml(session.title)+'</b><span>'+escapeHtml(session.focus)+' · '+Number(session.duration_minutes||0)+' min</span><p>'+escapeHtml(session.description)+'</p></div>').join('')+'</div><p class="ap-program-guidance">'+escapeHtml(program.program_data?.recovery || '')+'</p>' +
      '<p class="ap-program-guidance">'+escapeHtml(program.program_data?.safety || '')+'</p>' +
      '<button type="button" class="ap-btn ap-primary ap-generate-program" data-sport="'+escapeHtml(id)+'">Actualiser le programme</button></div>'
      : '<p class="ap-muted">Aucun programme actif pour ce sport.</p><button type="button" class="ap-btn ap-primary ap-generate-program" data-sport="'+escapeHtml(id)+'">Générer mon programme</button>') +
      '</article>';
  }).join('');
  list.querySelectorAll('.ap-generate-program').forEach(button => button.addEventListener('click', () => saveSportProgram(button.dataset.sport,button)));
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
    .ap-program-home-card{display:flex;justify-content:space-between;align-items:center;gap:12px;background:linear-gradient(130deg,#251316,#151518);border:1px solid #5b292e;border-radius:16px;padding:15px;margin:12px 0 18px}
    .ap-program-home-card b{display:block;font-size:14px;margin:5px 0}.ap-program-home-card p{font-size:11px;color:#a1a1aa;margin:0}
    .ap-program-home-card button{flex:none;font-size:10px;padding:10px 12px}
    @media(max-width:520px){.ap-program-home-card{align-items:flex-start;flex-direction:column}.ap-program-home-card button{width:100%}}
  `;
  document.head.append(style);
}
