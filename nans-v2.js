/* Presentation adapters for controls injected by the shared companion scripts. */
(() => {
  const icon = name => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const use = document.createElementNS(svg.namespaceURI, 'use');
    svg.setAttribute('class', 'nans-icon');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    use.setAttribute('href', 'assets/nans-icons.svg#' + name);
    svg.append(use);
    return svg;
  };

  function decorate(selector, name) {
    const node = document.querySelector(selector);
    if (node) node.prepend(icon(name));
  }

  const combat = document.querySelector('#combat');
  const sections = combat.querySelector('.combat-tabs');
  const tools = combat.querySelector('.rpg-combat-tools');
  const contextRow = document.createElement('div');
  contextRow.className = 'nans-combat-navigation';
  sections.before(contextRow);
  contextRow.append(sections);
  if (tools) contextRow.append(tools);

  document.querySelector('[data-v3-tab=social]')?.insertAdjacentHTML('afterbegin', window.CompanionDesign.icon('nav.social'));
  document.querySelector('[data-v3-tab=notes]')?.insertAdjacentHTML('afterbegin', window.CompanionDesign.icon('nav.journal'));
  document.querySelector('nav.tabs [data-rpg-group-tab]')?.insertAdjacentHTML('afterbegin', window.CompanionDesign.icon('nav.group'));
  document.querySelector('[data-opportunity]')?.insertAdjacentHTML('afterbegin', window.CompanionDesign.icon('ui.target'));
  decorate('#chargeOnlyBtn', 'sword');
  decorate('#chargeAxeBtn', 'axe');
  decorate('.charge-reset', 'bin');

  for (const [id, mode] of [['swordName', 'sword'], ['axeName', 'axe']]) {
    document.getElementById(id).addEventListener('click', () => {
      if (window.__CompanionBridge.read().mode !== mode) document.getElementById('modeSwitch').click();
    });
  }

})();
