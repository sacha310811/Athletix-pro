import { readFile, access, mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { validateNotificationTemplateBank, getNotificationTemplates, pickNotificationMessage, NOTIFICATION_CATEGORIES, NOTIFICATION_SPORTS } from '../src/modules/notifications/templates.mjs';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const notificationTemplateCount = validateNotificationTemplateBank();
if (notificationTemplateCount !== 400) throw new Error('La banque de notifications doit contenir exactement 400 formulations.');
if (NOTIFICATION_CATEGORIES.length !== 5 || NOTIFICATION_SPORTS.length !== 8) throw new Error('Le catalogue de notifications doit couvrir 5 catégories et 8 sports.');
for (const sport of NOTIFICATION_SPORTS) for (const category of NOTIFICATION_CATEGORIES) {
  const messages = getNotificationTemplates(sport, category);
  if (messages.length !== 10 || messages.some(message => typeof message !== 'string' || message.length < 20)) throw new Error('Formulations de notification incomplètes : ' + sport + '/' + category);
  if (pickNotificationMessage(sport, category, 'validation-seed') !== pickNotificationMessage(sport, category, 'validation-seed')) throw new Error('Sélection de notification non déterministe.');
  if (pickNotificationMessage(sport, category, 'event@2026-12-23') === pickNotificationMessage(sport, category, 'event@2026-12-24')) throw new Error('Les formulations quotidiennes doivent tourner sans répétition consécutive : ' + sport + '/' + category);
}
const required = [
  'index.html', 'run.js', 'sw.js', 'calendar.js', 'auth.html', 'auth.js',
  'manifest.webmanifest', 'exercise-library.json', 'src/modules/programs/sport-program.mjs', 'src/modules/programs/programs-ui.js', 'src/modules/programs/planned-sessions.mjs', 'docs/database/training-programs.sql', 'docs/database/planned-training-sessions.sql', 'scripts/validate-programs.mjs',
  'anatomy-map.js', 'athletix-37.svg', 'athletix-app-38.svg',
  'scripts/prepare-web.mjs', 'capacitor.config.ts', 'src/modules/profile/sport-profile.mjs', 'src/modules/profile/onboarding.js', 'scripts/validate-profile.mjs', 'src/modules/auth/registration-policy.mjs', 'scripts/validate-registration.mjs'
];
for (const file of required) {
  try { await access(join(root, file)); }
  catch { throw new Error('Fichier requis manquant : ' + file); }
}

const index = await readFile(join(root, 'index.html'), 'utf8');
for (const token of [
  '<title>ATHLETIX PRO</title>',
  'content="ATHLETIX PRO"',
  'athletix_pro_v2_sets',
  'athletix_pro_run_data_v1',
  'athletix_pro_run_preferences_v1',
  'id="mainMenu"',
  'id="menuStrength"',
  'id="menuRunning"',
  'id="strength"',
  'function scrollAthletixPageTop()',
  'const pageChanged=window.athletixCurrentPageId!==id;',
  'if(pageChanged)scrollAthletixPageTop()',
  "behavior:'auto'", 'document.scrollingElement',
  'scrollAthletixPageTop()','ACCUEIL · MUSCULATION','render({page:id})','const entriesBySession=new Map()','window.athletixCurrentPageId=id'
]) {
  if (!index.includes(token)) throw new Error('Élément ATHLETIX PRO absent : ' + token);
}
for (const token of ["const hasEventTime=/^\\d{2}:\\d{2}$/.test(ev.time||'')", "settings.time:'08:00'", 'if(hasEventTime)at.setMinutes(at.getMinutes()-30)']) {
  if (!index.includes(token)) throw new Error('Calcul de l’heure des rappels natifs incorrect : ' + token);
}
for (const token of ['checkExactNotificationSetting()', 'changeExactNotificationSetting()', 'isExactNotification:exactAlarmsAllowed', 'plugin.getPending()', 'const native=getAthletixLocalNotifications(),isNative=!!(native&&window.Capacitor?.isNativePlatform?.())', 'if(native&&window.Capacitor?.isNativePlatform?.())return;', 'getDate()+90']) {
  if (!index.includes(token)) throw new Error('Protection des notifications Android manquante : ' + token);
}
const runSource = await readFile(join(root, 'run.js'), 'utf8');
const calendarSource = await readFile(join(root, 'calendar.js'), 'utf8');
if (!runSource.includes("RUN_DB_KEY='athletix_pro_run_data_v1'") || !runSource.includes("RUN_PREF_KEY='athletix_pro_run_preferences_v1'")) throw new Error('Clés de course ATHLETIX PRO incorrectes.');
if (!calendarSource.includes("athletix_pro_run_preferences_v1")) throw new Error('Clé de calendrier ATHLETIX PRO incorrecte.');
if (runSource.includes("'athletix_run_data_v1'") || runSource.includes("'athletix_run_preferences_v1'")) throw new Error('Anciennes clés de course partagées détectées.');

const inlineScripts = [];
let remaining = index;
while (true) {
  const start = remaining.indexOf('<script');
  if (start < 0) break;
  remaining = remaining.slice(start + 7);
  const openEnd = remaining.indexOf('>');
  const closeStart = remaining.indexOf('</script>');
  if (openEnd < 0 || closeStart < 0) throw new Error('Balise script HTML incomplète.');
  const attributes = remaining.slice(0, openEnd);
  if (!attributes.includes('src=')) inlineScripts.push(remaining.slice(openEnd + 1, closeStart));
  remaining = remaining.slice(closeStart + 9);
}
if (!inlineScripts.length) throw new Error('Aucun script intégré trouvé dans index.html');

const temp = await mkdtemp(join(tmpdir(), 'athletix-pro-check-'));
try {
  for (let i = 0; i < inlineScripts.length; i++) {
    const file = join(temp, 'inline-' + i + '.js');
    await writeFile(file, inlineScripts[i]);
    const result = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
    if (result.status !== 0) throw new Error('Syntaxe JavaScript invalide dans index.html :\n' + result.stderr);
  }
} finally {
  await rm(temp, { recursive: true, force: true });
}

for (const file of ['run.js', 'sw.js', 'calendar.js', 'anatomy-map.js', 'scripts/prepare-web.mjs', 'scripts/ensure-android-notification-permission.mjs']) {
  const result = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
  if (result.status !== 0) throw new Error('Syntaxe invalide dans ' + file + ':\n' + result.stderr);
}

const deletePage = await readFile(join(root, 'delete-account.html'), 'utf8');
for (const token of ['id="loginForm"', 'id="accountPanel"', 'DELETE_MY_ACCOUNT', "startsWith('athletix_pro_')", 'functions/v1/delete-account']) {
  if (!deletePage.includes(token)) throw new Error('Parcours de suppression incomplet : ' + token);
}
const deleteFunction = await readFile(join(root, 'supabase/functions/delete-account/index.ts'), 'utf8');
for (const token of [
  'authorization?.startsWith("Bearer ")',
  'body?.confirmation !== "DELETE_MY_ACCOUNT"',
  'auth.getUser(token)',
  'auth.admin.deleteUser(userData.user.id)',
  'SUPABASE_SERVICE_ROLE_KEY'
]) {
  if (!deleteFunction.includes(token)) throw new Error('Protection de la fonction de suppression absente : ' + token);
}
if (deleteFunction.includes('body.user_id') || deleteFunction.includes('body.userId')) throw new Error('La suppression ne doit jamais accepter un identifiant utilisateur fourni par le client.');
const deletionModule = deletePage.match(/<script type="module">([\s\S]*?)<\/script>/);
if (!deletionModule) throw new Error('Module JavaScript de suppression introuvable.');
const deletionTempDir = await mkdtemp(join(tmpdir(), 'athletix-pro-delete-check-'));
try {
  const deletionTemp = join(deletionTempDir, 'delete-account.mjs');
  await writeFile(deletionTemp, deletionModule[1]);
  const deletionCheck = spawnSync(process.execPath, ['--check', deletionTemp], { encoding: 'utf8' });
  if (deletionCheck.status !== 0) throw new Error('Syntaxe invalide dans delete-account.html :\\n' + deletionCheck.stderr);
} finally {
  await rm(deletionTempDir, { recursive: true, force: true });
}

const authPage = await readFile(join(root, 'auth.html'), 'utf8');
const authSource = await readFile(join(root, 'auth.js'), 'utf8');
for (const token of ['id="signupForm"', 'id="loginForm"', 'id="resetRequestForm"', 'id="newPasswordForm"', 'type="module"']) {
  if (!authPage.includes(token)) throw new Error('Élément de compte manquant : ' + token);
}
for (const token of ['supabase.auth.signUp', 'supabase.auth.signInWithPassword', 'supabase.auth.resetPasswordForEmail', 'supabase.auth.updateUser', 'evaluateRegistrationEligibility', '@2.120.1']) {
  if (!authSource.includes(token)) throw new Error('Fonction d’authentification manquante : ' + token);
}
if (authSource.includes('service_role') || authSource.includes('sb_secret_')) throw new Error('Une clé serveur/secrète ne doit jamais apparaître dans le client.');
const authTempDir = await mkdtemp(join(tmpdir(), 'athletix-pro-auth-check-'));
try {
  const authTemp = join(authTempDir, 'auth-module.mjs');
  await writeFile(authTemp, authSource);
  const authCheck = spawnSync(process.execPath, ['--check', authTemp], { encoding: 'utf8' });
  if (authCheck.status !== 0) throw new Error('Syntaxe invalide dans auth.js :\\n' + authCheck.stderr);
} finally {
  await rm(authTempDir, { recursive: true, force: true });
}


const plannedSource = await readFile(join(root, 'src/modules/programs/planned-sessions.mjs'), 'utf8');
const programsUiSource = await readFile(join(root, 'src/modules/programs/programs-ui.js'), 'utf8');
if (!plannedSource.includes('buildMultisportPlannedSessionRows') || !programsUiSource.includes('buildMultisportPlannedSessionRows')) throw new Error('Planification multisport commune absente.');
if (!programsUiSource.includes('maxSessionsPerWeek:6') || !programsUiSource.includes('blockedDates:')) throw new Error('Règles de répartition ou de récupération absentes.');

const onboardingSource = await readFile(join(root, 'src/modules/profile/onboarding.js'), 'utf8');
for (const token of ['apsDeleteAccount', 'delete-account.html']) {
  if (!onboardingSource.includes(token)) throw new Error('Accès à la suppression de compte absent des paramètres : ' + token);
}

for (const token of ["REQUIRED_SPORT_IDS = Object.freeze(['strength','running'])", 'const MAX_SPORTS = 3', 'Tu peux choisir 3 sports maximum']) {
  if (!onboardingSource.includes(token)) throw new Error('Règle de questionnaire absente : ' + token);
}
const onboardingTempDir = await mkdtemp(join(tmpdir(), 'athletix-pro-onboarding-check-'));
try {
  const onboardingTemp = join(onboardingTempDir, 'onboarding.mjs');
  await writeFile(onboardingTemp, onboardingSource);
  const onboardingCheck = spawnSync(process.execPath, ['--check', onboardingTemp], { encoding: 'utf8' });
  if (onboardingCheck.status !== 0) throw new Error('Syntaxe invalide dans onboarding.js :\\n' + onboardingCheck.stderr);
} finally {
  await rm(onboardingTempDir, { recursive: true, force: true });
}

for (const file of ['src/modules/programs/sport-program.mjs', 'src/modules/programs/programs-ui.js', 'src/modules/programs/planned-sessions.mjs']) {
  const result = spawnSync(process.execPath, ['--check', file], { cwd: root, encoding: 'utf8' });
  if (result.status !== 0) throw new Error('Syntaxe invalide dans ' + file + ':\\n' + result.stderr);
}

const nativeNotificationBridge = await readFile(join(root, 'src/modules/notifications/native-bridge.mjs'), 'utf8');
if (!nativeNotificationBridge.includes("@capacitor/local-notifications") || !nativeNotificationBridge.includes("ATHLETIX_LOCAL_NOTIFICATIONS")) throw new Error('Pont natif de notifications Android absent.');
if (!index.includes('native-notifications.js')) throw new Error('Pont natif de notifications non chargé avant le démarrage.');
for (const token of ['const notifications=[],scheduledIds=new Set()', 'const addScheduled=notification=>{if(scheduledIds.has(notification.id))return;', 'function checkCustomBrowserReminders(settings,now)', 'settings.sentCustom=[...sent].slice(-120)', 'function checkSessionReminders()']) { if (!index.includes(token)) throw new Error('Protection anti-doublon ou rappels complémentaires absents : ' + token); }
for (const token of ['id="notifySession"', 'id="notifyMatch"', 'id="notifyRecovery"', 'id="notifyWeekly"', 'id="notifyCoach"', 'id="weeklyReminderDay"', 'id="weeklyReminderTime"', 'id="coachReminderSport"', 'id="coachReminderTime"', 'function updateNotificationPreferences()', 'categories.weekly', 'categories.coach', "'weekly'", "'coach'", "getDate()+90"]) {
  if (!index.includes(token)) throw new Error('Réglage ou programmation de notification manquant : ' + token);
}
if (!nativeNotificationBridge.includes('ATHLETIX_NOTIFICATION_MESSAGES') || !nativeNotificationBridge.includes('pickNotificationMessage')) throw new Error('Banque de messages non exposée au pont Android.');


const manifest = JSON.parse(await readFile(join(root, 'manifest.webmanifest'), 'utf8'));
const exercises = JSON.parse(await readFile(join(root, 'exercise-library.json'), 'utf8'));
if (!manifest.name.includes('ATHLETIX PRO') || manifest.id === './') throw new Error('Identité PWA ATHLETIX PRO invalide.');
const capacitor = await readFile(join(root, 'capacitor.config.ts'), 'utf8');
if (!capacitor.includes('com.sacha310811.athletixpro')) throw new Error('Identifiant Android ATHLETIX PRO invalide.');

// Validate the first modular architecture foundation.
const architectureTest = spawnSync(process.execPath, ['scripts/validate-architecture.mjs'], { cwd: root, encoding: 'utf8' });
if (architectureTest.status !== 0) throw new Error('Validation architecture échouée :\n' + architectureTest.stderr + architectureTest.stdout);

const profileTest = spawnSync(process.execPath, ['scripts/validate-profile.mjs'], { cwd: root, encoding: 'utf8' });
if (profileTest.status !== 0) throw new Error('Validation du profil sportif échouée :\\n' + profileTest.stderr + profileTest.stdout);

const programTest = spawnSync(process.execPath, ['scripts/validate-programs.mjs'], { cwd: root, encoding: 'utf8' });
if (programTest.status !== 0) throw new Error('Validation des programmes sportifs échouée :\\n' + programTest.stderr + programTest.stdout);

const sportsTest = spawnSync(process.execPath, ['scripts/validate-sports.mjs'], { cwd: root, encoding: 'utf8' });
if (sportsTest.status !== 0) throw new Error('Validation du catalogue multisport échouée :\\n' + sportsTest.stderr + sportsTest.stdout);

const registrationTest = spawnSync(process.execPath, ['scripts/validate-registration.mjs'], { cwd: root, encoding: 'utf8' });
if (registrationTest.status !== 0) throw new Error('Validation de la politique d’inscription échouée :\\n' + registrationTest.stderr + registrationTest.stdout);

const coachPremiumTest = spawnSync(process.execPath, ['scripts/validate-coach-premium.mjs'], { cwd: root, encoding: 'utf8' });
if (coachPremiumTest.status !== 0) throw new Error('Validation du coach et de Premium échouée :\\n' + coachPremiumTest.stderr + coachPremiumTest.stdout);

console.log('ATHLETIX PRO 7.20.1 : contrôles statiques réussis.');
console.log('Scripts intégrés : ' + inlineScripts.length + ' | Exercices : ' + (Array.isArray(exercises) ? exercises.length : 'JSON chargé'));
