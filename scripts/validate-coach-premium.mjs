import { readFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const index = await readFile(join(root, 'index.html'), 'utf8');
const premium = await readFile(join(root, 'src/modules/premium/premium.js'), 'utf8');
const billing = await readFile(join(root, 'docs/premium-billing-readiness.md'), 'utf8');

for (const token of [
  'id="coachActionTitle"',
  'id="coachActionText"',
  'id="coachActionSteps"',
  'function renderCoachActionPlan()',
  'renderCoachActionPlan();renderWeeklyCoachFocus();recoveryAssessment();',
  "r.level==='pain'",
  "week.days>=5",
  '49,99 €',
  '5,99 €',
  'Économie de 21,89 € sur 12 mois',
  'aucun paiement ni renouvellement',
  'aucun droit Premium réel'
]) {
  if (!index.includes(token)) throw new Error('Coach/Premium UI requirement missing: ' + token);
}
for (const token of [
  'Simulation visuelle activée',
  'aucun droit Premium ni abonnement réel',
  "button.setAttribute('aria-pressed', String(enabled))",
  'Désactiver la simulation locale'
]) {
  if (!premium.includes(token)) throw new Error('Premium simulation safety check missing: ' + token);
}
for (const token of [
  'Google Play Billing',
  'vérifie les jetons d\'achat',
  'Ne jamais faire confiance à un simple booléen',
  'Aucun paiement, abonnement, prélèvement ou droit Premium réel',
  'sans autorisation explicite'
]) {
  if (!billing.includes(token)) throw new Error('Premium billing readiness document incomplete: ' + token);
}
if (premium.includes('isPremium = true') || premium.includes('stripe.checkout')) {
  throw new Error('Real entitlement or payment flow must not be enabled in the demo.');
}
console.log('Coach weekly action plan and Premium safety checks passed.');
