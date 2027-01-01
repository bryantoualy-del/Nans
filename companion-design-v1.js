/* UI adapter for the versioned RPG Connect DS-CAR stylesheet and pictograms. */
(() => {
  'use strict';
  const icons = {
  "action.concentration": "assets/icons/shared/v1.0.0/action.concentration.png",
  "action.economy.bonus": "assets/icons/shared/v1.0.0/action.economy.bonus.png",
  "action.economy.main": "assets/icons/shared/v1.0.0/action.economy.main.png",
  "action.economy.reaction": "assets/icons/shared/v1.0.0/action.economy.reaction.png",
  "actions.attack": "assets/icons/gold/v1.0.1/webp/actions/attack.webp",
  "actions.end-turn": "assets/icons/gold/v1.0.1/webp/actions/end-turn.webp",
  "actions.long-rest": "assets/icons/gold/v1.0.1/webp/actions/long-rest.webp",
  "actions.short-rest": "assets/icons/gold/v1.0.1/webp/actions/short-rest.webp",
  "characteristics.charisma": "assets/icons/gold/v1.0.1/webp/characteristics/charisma.webp",
  "characteristics.constitution": "assets/icons/gold/v1.0.1/webp/characteristics/constitution.webp",
  "characteristics.dexterity": "assets/icons/gold/v1.0.1/webp/characteristics/dexterity.webp",
  "characteristics.intelligence": "assets/icons/gold/v1.0.1/webp/characteristics/intelligence.webp",
  "characteristics.strength": "assets/icons/gold/v1.0.1/webp/characteristics/strength.webp",
  "characteristics.wisdom": "assets/icons/gold/v1.0.1/webp/characteristics/wisdom.webp",
  "nav.combat": "assets/icons/shared/v1.0.0/nav.combat.png",
  "nav.group": "assets/icons/shared/v1.0.0/nav.group.webp",
  "nav.journal": "assets/icons/shared/v1.0.0/nav.journal.webp",
  "nav.social": "assets/icons/shared/v1.0.0/nav.social.webp",
  "statistics.armor-class": "assets/icons/gold/v1.0.1/webp/statistics/armor-class.webp",
  "statistics.hit-dice": "assets/icons/gold/v1.0.1/webp/statistics/hit-dice.webp",
  "statistics.hp": "assets/icons/gold/v1.0.1/webp/statistics/hp.webp",
  "statistics.initiative": "assets/icons/gold/v1.0.1/webp/statistics/initiative.webp",
  "statistics.proficiency": "assets/icons/gold/v1.0.1/webp/statistics/proficiency.webp",
  "statistics.speed": "assets/icons/gold/v1.0.1/webp/statistics/speed.webp",
  "ui.close": "assets/icons/shared/v1.0.0/ui.close.webp",
  "ui.confirm": "assets/icons/shared/v1.0.0/ui.confirm.webp",
  "ui.refresh": "assets/icons/shared/v1.0.0/ui.refresh.webp",
  "ui.target": "assets/icons/shared/v1.0.0/ui.target.webp"
};
  function icon(id, cssClass = 'rpg-asset-icon') {
    return icons[id] ? '<img class="' + cssClass + '" src="' + icons[id] +
      '" alt="" aria-hidden="true">' : '';
  }
  window.CompanionDesign = Object.freeze({icon});

  const host = document.getElementById('combatCharacteristics');
  const names = [
    {abbr: 'FOR', name: 'Force', icon: 'strength'},
    {abbr: 'DEX', name: 'Dextérité', icon: 'dexterity'},
    {abbr: 'CON', name: 'Constitution', icon: 'constitution'},
    {abbr: 'INT', name: 'Intelligence', icon: 'intelligence'},
    {abbr: 'SAG', name: 'Sagesse', icon: 'wisdom'},
    {abbr: 'CHA', name: 'Charisme', icon: 'charisma'}
  ];
  const social = window.COMPANION_V3.social;
  const proficient = new Set(['FOR', 'CON']);
  const abilities = names.map(({abbr, name, icon}) => ({
    abbr, name, icon, score: social.scores[abbr], mod: social.abilities[abbr],
    save: window.__CompanionBridge.saveProfile(abbr).modifier, proficient: proficient.has(abbr)
  }));
  function test(ability) {
    window.CompanionV3.rollAbility(ability.abbr, ability.mod);
  }

  function signed(value) {
    return value < 0 ? '−' + Math.abs(value) : '+' + value;
  }

  for (const ability of abilities) {
    const tile = document.createElement('div');
    tile.className = 'rpg-ds-characteristic';
    tile.dataset.proficient = String(ability.proficient);
    tile.innerHTML = '<strong><span></span>' + icon('characteristics.' + ability.icon,
      'rpg-ds-characteristic-icon') + '<b></b></strong>' +
      '<button type="button"><span>Test</span><b></b></button>' +
      '<button type="button"><span>JDS</span><b></b></button>';

    const [score, check, save] = tile.children;
    score.querySelector('span').textContent = ability.abbr;
    score.querySelector('b').textContent = ability.score;
    check.querySelector('b').textContent = signed(ability.mod);
    save.querySelector('b').textContent = signed(ability.save);
    check.setAttribute('aria-label', 'Test de ' + ability.name + ' ' + signed(ability.mod));
    save.setAttribute('aria-label', 'Jet de sauvegarde de ' + ability.name + ' ' +
      signed(ability.save) + (ability.proficient ? ' · maîtrisé' : ''));
    check.addEventListener('click', () => test(ability));
    save.addEventListener('click', () => window.RPGPlayerSaves.prepareLocal(ability.abbr));
    host.append(tile);
  }
})();
