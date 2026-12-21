import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.1/+esm';
import { evaluateRegistrationEligibility } from './src/modules/auth/registration-policy.mjs';

const SUPABASE_URL = 'https://hvwrclmmytxhgasypncx.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_TkxxTvunSuu9yydx9j292A_97RhC1fR';
const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: { autoRefreshToken: true, persistSession: true, detectSessionInUrl: true }
});

const $ = (id) => document.getElementById(id);
const notice = $('authNotice');
const forms = ['signupForm', 'loginForm', 'resetRequestForm', 'newPasswordForm'];
let currentSession = null;

function message(text, type = '') {
  notice.textContent = text;
  notice.className = 'notice show' + (type ? ' ' + type : '');
}
function clearMessage() {
  notice.textContent = '';
  notice.className = 'notice';
}
function showForm(id) {
  clearMessage();
  forms.forEach((formId) => $(formId).classList.toggle('hidden', formId !== id));
  $('authForms').classList.remove('hidden');
  $('signedIn').classList.add('hidden');
  $('confirmation').classList.add('hidden');
  $('tabSignup').classList.toggle('active', id === 'signupForm');
  $('tabLogin').classList.toggle('active', id === 'loginForm');
  $('tabSignup').classList.toggle('hidden', id === 'resetRequestForm' || id === 'newPasswordForm');
  $('tabLogin').classList.toggle('hidden', id === 'resetRequestForm' || id === 'newPasswordForm');
}
function showSignedIn(session) {
  currentSession = session;
  $('authForms').classList.add('hidden');
  $('confirmation').classList.add('hidden');
  $('signedIn').classList.remove('hidden');
  $('signedInEmail').textContent = session?.user?.email || 'Session active';
}
function showConfirmation() {
  $('authForms').classList.add('hidden');
  $('signedIn').classList.add('hidden');
  $('confirmation').classList.remove('hidden');
}
function friendlyError(error) {
  const text = String(error?.message || '').toLowerCase();
  if (text.includes('invalid login credentials')) return 'Adresse e-mail ou mot de passe incorrect.';
  if (text.includes('password')) return 'Le mot de passe doit contenir au moins 10 caractères.';
  if (text.includes('rate limit')) return 'Trop de tentatives. Attends un peu avant de réessayer.';
  if (text.includes('email')) return 'Vérifie l’adresse e-mail saisie.';
  return 'Une erreur est survenue. Vérifie les informations et réessaie.';
}
function setBusy(form, busy) {
  const button = form.querySelector('button[type="submit"]');
  if (button) { button.disabled = busy; button.style.opacity = busy ? '.65' : '1'; }
}

$('tabSignup').addEventListener('click', () => showForm('signupForm'));
$('tabLogin').addEventListener('click', () => showForm('loginForm'));
$('forgotButton').addEventListener('click', () => showForm('resetRequestForm'));
$('backLoginButton').addEventListener('click', () => showForm('loginForm'));
$('backToLogin').addEventListener('click', () => showForm('loginForm'));

$('signupForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  clearMessage();
  const name = $('signupName').value.trim();
  const birthDate = $('signupBirth').value;
  const email = $('signupEmail').value.trim().toLowerCase();
  const password = $('signupPassword').value;
  if (!name || name.length > 60) return message('Entre un prénom ou pseudo de 1 à 60 caractères.', 'error');
  const eligibility = evaluateRegistrationEligibility({ birthDate });
  if (!eligibility.eligible) {
    return message(eligibility.reason === 'minimum_age_13'
      ? 'L’inscription est réservée aux personnes âgées de 13 ans ou plus.'
      : 'Vérifie la date de naissance saisie.', 'error');
  }
  if (!$('ageConfirm').checked) return message('Confirme que ta date de naissance est exacte.', 'error');
  if (password.length < 10) return message('Choisis un mot de passe d’au moins 10 caractères.', 'error');
  setBusy(form, true);
  try {
    const redirectTo = new URL('./auth.html?confirmed=1', location.href).href;
    const { data, error } = await supabase.auth.signUp({
      email, password,
      options: { emailRedirectTo: redirectTo, data: { display_name: name } }
    });
    if (error) throw error;
    form.reset();
    if (data.session) showSignedIn(data.session);
    else showConfirmation();
  } catch (error) {
    message(friendlyError(error), 'error');
  } finally { setBusy(form, false); }
});

$('loginForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  clearMessage();
  setBusy(form, true);
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: $('loginEmail').value.trim().toLowerCase(),
      password: $('loginPassword').value
    });
    if (error) throw error;
    $('loginPassword').value = '';
    showSignedIn(data.session);
  } catch (error) {
    message(friendlyError(error), 'error');
  } finally { setBusy(form, false); }
});

$('resetRequestForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  clearMessage();
  setBusy(form, true);
  try {
    const redirectTo = new URL('./auth.html?recovery=1', location.href).href;
    const { error } = await supabase.auth.resetPasswordForEmail(
      $('resetEmail').value.trim().toLowerCase(), { redirectTo }
    );
    if (error) throw error;
    message('Si cette adresse correspond à un compte, un e-mail de réinitialisation a été envoyé.', 'success');
  } catch (error) {
    message(friendlyError(error), 'error');
  } finally { setBusy(form, false); }
});

$('newPasswordForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const password = $('newPassword').value;
  if (password.length < 10) return message('Choisis un mot de passe d’au moins 10 caractères.', 'error');
  setBusy(form, true);
  try {
    const { error } = await supabase.auth.updateUser({ password });
    if (error) throw error;
    $('newPassword').value = '';
    message('Mot de passe mis à jour. Tu peux maintenant utiliser ton compte.', 'success');
    const { data } = await supabase.auth.getSession();
    if (data.session) showSignedIn(data.session);
  } catch (error) {
    message(friendlyError(error), 'error');
  } finally { setBusy(form, false); }
});

$('signoutButton').addEventListener('click', async () => {
  const { error } = await supabase.auth.signOut();
  if (error) message('Impossible de fermer la session pour le moment.', 'error');
  else { currentSession = null; showForm('loginForm'); }
});

supabase.auth.onAuthStateChange((event, session) => {
  currentSession = session;
  if (event === 'PASSWORD_RECOVERY') showForm('newPasswordForm');
  else if (session) showSignedIn(session);
});

const params = new URLSearchParams(location.search);
if (params.has('recovery')) showForm('newPasswordForm');
else {
  const { data, error } = await supabase.auth.getSession();
  if (!error && data.session) showSignedIn(data.session);
  else if (params.has('confirmed')) {
    showForm('loginForm');
    message('Adresse e-mail confirmée. Connecte-toi pour continuer.', 'success');
  } else showForm('signupForm');
}
