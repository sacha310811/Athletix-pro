const STORAGE_KEY = 'athletix_pro_premium_preview_v1';

function readPreviewState() {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'enabled';
  } catch {
    return false;
  }
}

function renderPremiumPreview() {
  const enabled = readPreviewState();
  const status = document.getElementById('premiumDemoStatus');
  const button = document.getElementById('premiumDemoToggle');
  if (!status || !button) return;
  status.textContent = enabled
    ? 'Aperçu Premium activé sur cet appareil · aucun abonnement réel.'
    : 'Mode aperçu désactivé · tu consultes l’offre Free.';
  status.classList.toggle('success', enabled);
  button.textContent = enabled ? 'Revenir à l’offre Free' : 'Activer l’aperçu Premium';
}

function togglePremiumPreview() {
  try {
    localStorage.setItem(STORAGE_KEY, readPreviewState() ? 'disabled' : 'enabled');
  } catch {
    const status = document.getElementById('premiumDemoStatus');
    if (status) status.textContent = 'Le stockage local est indisponible sur cet appareil.';
    return;
  }
  renderPremiumPreview();
}

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('premiumDemoToggle')?.addEventListener('click', togglePremiumPreview);
  renderPremiumPreview();
});
