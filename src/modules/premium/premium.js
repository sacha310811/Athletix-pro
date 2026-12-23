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
    ? 'Simulation visuelle activée sur cet appareil · aucun droit Premium ni abonnement réel.'
    : 'Simulation locale désactivée · aucun abonnement actif.';
  status.classList.toggle('success', enabled);
  button.textContent = enabled ? 'Désactiver la simulation locale' : 'Activer la simulation locale';
  button.setAttribute('aria-pressed', String(enabled));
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
