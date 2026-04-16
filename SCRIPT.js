(async function() {
const commandes = [
  "C012510SON00000740",
  "C012510SON00000741",
];

  const delay = ms => new Promise(r => setTimeout(r, ms));

  function log(msg) {
    console.log('%c[SOLDE BOT] ' + msg, 'color: #1D9E75; font-weight: bold;');
  }

  function warn(msg) {
    console.warn('%c[SOLDE BOT] ' + msg, 'color: #E09B3D; font-weight: bold;');
  }

  function clickElement(selector, label) {
    const el = document.querySelector(selector);
    if (el) { el.click(); log('Cliqué: ' + label); return true; }
    console.warn('[SOLDE BOT] Élément non trouvé: ' + label + ' (' + selector + ')');
    return false;
  }

  function isSoldeDisabled() {
    const soldeLink = document.querySelector('a[aria-label="Solde"]');
    if (!soldeLink) return false;
    return soldeLink.classList.contains('s-disabled') || soldeLink.getAttribute('disabled') === 'true';
  }

  for (let i = 0; i < commandes.length; i++) {
    const cmd = commandes[i];
    log('=== Commande ' + (i+1) + '/' + commandes.length + ': ' + cmd + ' ===');

    // Étape 1 : coller la commande dans l'input
    const input = document.getElementById('2-81-input');
    if (!input) { console.error('[SOLDE BOT] Input #2-81-input introuvable !'); break; }
    input.focus();
    input.value = cmd;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
    log('Commande collée: ' + cmd);
    await delay(1000);

    // Étape 2 : appuyer sur Tabulation
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', code: 'Tab', keyCode: 9, bubbles: true }));
    input.dispatchEvent(new KeyboardEvent('keyup',   { key: 'Tab', code: 'Tab', keyCode: 9, bubbles: true }));
    log('Tabulation pressée');
    await delay(1000);

    // Étape 3 : vérifier si déjà soldée
    if (isSoldeDisabled()) {
      warn('⚠ Commande ' + cmd + ' déjà soldée — ignorée');
      continue;
    }

    // Étape 4 : cliquer sur "Solde"
    clickElement('a[aria-label="Solde"]', 'Solde');
    await delay(1000);

    // Étape 5 : confirmation — cliquer OK
    clickElement('a[data-s-dialog-btn="ok"]', 'Confirmation OK');
    await delay(1000);

    // Étape 6 : dialog motif — cliquer OK
    clickElement('a.s-mn-main-link[aria-label="OK"]', 'Motif OK');
    await delay(1000);

    log('✓ Commande ' + cmd + ' soldée avec succès');
  }

  log('=== Toutes les commandes ont été traitées ===');
})();