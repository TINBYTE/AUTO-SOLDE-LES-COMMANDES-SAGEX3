# Solde Bot — Script d'automatisation de soldage

Script JavaScript à exécuter dans la console du navigateur pour automatiser le processus de soldage de commandes en masse.

---

## Description

Ce script prend une liste de numéros de commandes et exécute automatiquement, pour chacune d'elles, le flux complet de soldage dans l'interface web :

1. Saisit le numéro de commande dans le champ de recherche
2. Déclenche la tabulation pour valider la recherche
3. Vérifie si l'action **Solde** est déjà désactivée (commande déjà soldée)
4. Si la commande n'est pas soldée : clique sur **Solde**
5. Confirme la première boîte de dialogue (OK)
6. Confirme la boîte de dialogue du motif (OK)

Un délai de **1 seconde** est respecté entre chaque étape pour laisser le temps à l'interface de répondre.

---

## Prérequis

- Un navigateur moderne (Chrome, Firefox, Edge)
- Accès à la page web contenant le champ d'entrée `#2-81-input`
- Les éléments HTML suivants doivent être présents sur la page :

| Élément | Sélecteur |
|---------|-----------|
| Champ de saisie | `#2-81-input` |
| Bouton Solde | `a[aria-label="Solde"]` |
| Confirmation OK | `a[data-s-dialog-btn="ok"]` |
| Motif OK | `a.s-mn-main-link[aria-label="OK"]` |

---

## Utilisation

### Étape 1 — Préparer la liste de commandes

Modifiez le tableau `commandes` dans le script avec vos numéros de commandes :

```javascript
const commandes = [
  "C032510SON00000025",
  "C032510SON00000016",
  // Ajouter autant de commandes que nécessaire
];
```

### Étape 2 — Ouvrir la console du navigateur

1. Ouvrez la page web cible
2. Appuyez sur **F12** (ou `Ctrl+Shift+I` / `Cmd+Option+I` sur Mac)
3. Cliquez sur l'onglet **Console**

### Étape 3 — Exécuter le script

Collez le script complet dans la console et appuyez sur **Entrée**.

---

## Déroulement du script

Pour chaque commande, le script exécute les étapes suivantes :

```
[SOLDE BOT] === Commande 1/2: C032510SON00000025 ===
[SOLDE BOT] Commande collée: C032510SON00000025
  — attente 1 seconde —
[SOLDE BOT] Tabulation pressée
  — attente 1 seconde —
[SOLDE BOT] ⚠ Commande C032510SON00000025 déjà soldée — ignorée

ou, si non soldée :
[SOLDE BOT] Cliqué: Solde
  — attente 1 seconde —
[SOLDE BOT] Cliqué: Confirmation OK
  — attente 1 seconde —
[SOLDE BOT] Cliqué: Motif OK
  — attente 1 seconde —
[SOLDE BOT] ✓ Commande C032510SON00000025 soldée avec succès
```

La progression est affichée en **vert** dans la console. Les avertissements (élément non trouvé ou commande déjà soldée) s'affichent en **orange**.

---

## Gestion des erreurs

| Situation | Comportement |
|-----------|-------------|
| Champ `#2-81-input` introuvable | Arrêt immédiat avec message d'erreur rouge |
| Commande déjà soldée | Message d'avertissement, commande ignorée, passage à la suivante |
| Bouton ou dialog introuvable | Avertissement orange, le script continue |
| Fin du traitement | Message de confirmation dans la console |

---

## Avertissements

- **Ne pas fermer** l'onglet ou naviguer hors de la page pendant l'exécution
- **Ne pas interagir** avec la page manuellement pendant que le script tourne
- Le script ne peut pas être mis en pause une fois lancé — pour arrêter, fermer l'onglet ou rafraîchir la page
- Vérifier que les sélecteurs CSS correspondent bien à ceux de votre version de l'interface avant d'exécuter sur un grand volume de commandes

### Note importante sur l'ID de l'input

- L'ID du champ de saisie (exemple : `#2-81-input`) peut changer a chaque nouvel acces/connexion a X3.
- Il faut donc verifier et mettre a jour cet ID au debut de chaque nouvelle connexion.
- Pendant une meme session (tant que vous ne vous deconnectez pas), cet ID reste normalement stable durant tout le soldage des commandes.

---

## Exemple de script complet

```javascript
(async function() {
  const commandes = [
    "C012510SON00000740",
    "C012510SON00000741"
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

    const input = document.getElementById('2-81-input');
    if (!input) { console.error('[SOLDE BOT] Input #2-81-input introuvable !'); break; }
    input.focus();
    input.value = cmd;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
    log('Commande collée: ' + cmd);
    await delay(1000);

    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', code: 'Tab', keyCode: 9, bubbles: true }));
    input.dispatchEvent(new KeyboardEvent('keyup',   { key: 'Tab', code: 'Tab', keyCode: 9, bubbles: true }));
    log('Tabulation pressée');
    await delay(1000);

    if (isSoldeDisabled()) {
      warn('⚠ Commande ' + cmd + ' déjà soldée — ignorée');
      continue;
    }

    clickElement('a[aria-label="Solde"]', 'Solde');
    await delay(1000);

    clickElement('a[data-s-dialog-btn="ok"]', 'Confirmation OK');
    await delay(1000);

    clickElement('a.s-mn-main-link[aria-label="OK"]', 'Motif OK');
    await delay(1000);

    log('✓ Commande ' + cmd + ' soldée avec succès');
  }

  log('=== Toutes les commandes ont été traitées ===');
})();
```

---

## Auteur

BOUHLALI Abdelfattah.