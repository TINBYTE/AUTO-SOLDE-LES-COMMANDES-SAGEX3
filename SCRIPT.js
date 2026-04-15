(async function() {
  const commandes = [
    "C2510SON00000025",
    "C2510SON00000016"
  ];
  const delay = ms => new Promise(r => setTimeout(r, ms));

  function log(msg) {
    console.log('%c[SOLDE BOT] ' + msg, 'color: #1D9E75; font-weight: bold;');
  }

  function clickElement(selector, label) {
    const el = document.querySelector(selector);
    if (el) { el.click(); log('Cliqué: ' + label); return true; }
    console.warn('[SOLDE BOT] Élément non trouvé: ' + label + ' (' + selector + ')');
    return false;
  }

  for (let i = 0; i < commandes.length; i++) {
    const cmd = commandes[i];
    log('=== Commande ' + (i+1) + '/' + commandes.length + ': ' + cmd + ' ===');

    // Étape 1 : coller la commande dans l'input
    const input = document.getElementById('49-81-input');
    if (!input) { console.error('[SOLDE BOT] Input #49-81-input introuvable !'); break; }
    input.focus();
    input.value = cmd;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
    log('Commande collée: ' + cmd);
    await delay(4000);

    // Étape 2 : appuyer sur Tabulation
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', code: 'Tab', keyCode: 9, bubbles: true }));
    input.dispatchEvent(new KeyboardEvent('keyup',   { key: 'Tab', code: 'Tab', keyCode: 9, bubbles: true }));
    log('Tabulation pressée');
    await delay(4000);

    // Étape 3 : cliquer sur "Solde"
    clickElement('a[aria-label="Solde"]', 'Solde');
    await delay(4000);

    // Étape 4 : confirmation — cliquer OK
    clickElement('a[data-s-dialog-btn="ok"]', 'Confirmation OK');
    await delay(4000);

    // Étape 5 : dialog motif — cliquer OK
    clickElement('a.s-mn-main-link[aria-label="OK"]', 'Motif OK');
    await delay(4000);

    log('✓ Commande ' + cmd + ' soldée avec succès');
  }

  log('=== Toutes les commandes ont été traitées ===');
})();