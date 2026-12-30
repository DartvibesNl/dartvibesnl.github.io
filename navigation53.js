/* DartVibesNL 17.1 — five-tab navigation shell.
 * Existing screen IDs and their original click handlers stay intact.
 */
(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const mainNav = $('mainNav53');
  const legacyNav = $('legacyNavigation53');
  const primaryIds = ['homeNav', 'trainNav', 'practiceNav52', 'statsNav', 'profileNav'];
  const primaryButtons = primaryIds.map($).filter(Boolean);

  if (!mainNav || !legacyNav || primaryButtons.length !== 5) return;

  legacyNav.hidden = true;
  legacyNav.setAttribute('aria-hidden', 'true');

  // Keep the visible top-level navigation to exactly five buttons.
  const moreButton = $('profileNav');
  if (moreButton) {
    const label = moreButton.lastChild;
    if (label && label.nodeType === Node.TEXT_NODE) label.textContent = 'Meer';
    moreButton.setAttribute('aria-label', 'Meer');
  }
  const profileHeading = $('profile')?.querySelector('.sectionhead h1');
  if (profileHeading) profileHeading.textContent = 'Meer';

  function setActive(primaryId) {
    for (const button of primaryButtons) {
      const active = button.id === primaryId;
      button.classList.toggle('active', active);
      if (active) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    }
  }

  // Legacy controls remain in the DOM with their original IDs. Their existing
  // onclick handlers still run; this only maps the active state to a main tab.
  const legacyTabMap = {
    careerNav52: 'practiceNav52',
    wrappedNav60: 'statsNav',
    hubNav60: 'profileNav',
    pdcNav60: 'profileNav',
    labNav: 'profileNav'
  };
  for (const [legacyId, primaryId] of Object.entries(legacyTabMap)) {
    $(legacyId)?.addEventListener('click', () => setActive(primaryId));
  }

  function shortcut(title, description, action, extraClass = '') {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'navShortcut53 ' + extraClass;
    const strong = document.createElement('strong');
    strong.textContent = title;
    const small = document.createElement('small');
    small.textContent = description;
    button.append(strong, small);
    button.addEventListener('click', action);
    return button;
  }

  function openLegacy(id, primaryId) {
    $(id)?.click();
    if (primaryId) setActive(primaryId);
  }

  function openToolByTitle(pattern) {
    const toolsButton = $('labNav');
    if (!toolsButton) return;
    toolsButton.click();
    setActive('profileNav');
    const cards = [...($('toolLibrary')?.querySelectorAll('button') || [])];
    const target = cards.find((button) => pattern.test(button.textContent || ''));
    if (target) target.click();
  }

  // Trainen: the existing Carrière/Road to Glory screen.
  const modes = $('modes');
  const libraryHeader = modes?.querySelector('.libraryHeader');
  if (modes && libraryHeader) {
    const trainingLinks = document.createElement('div');
    trainingLinks.className = 'navigationShortcuts53';
    trainingLinks.id = 'trainingShortcuts53';
    trainingLinks.append(shortcut(
      'Carrière · Road to Glory',
      'Speel je carrière en bouw je prijzenkast.',
      () => openLegacy('careerNav52', 'practiceNav52')
    ));
    trainingLinks.append(shortcut(
      'Trainingsplanner',
      'Bekijk en beheer je trainingsdoel.',
      () => openToolByTitle(/trainingsplanner/i)
    ));
    modes.insertBefore(trainingLinks, libraryHeader);

    // Toernooien maken horen bij de wedstrijdsectie.
    const matchLinks = document.createElement('div');
    matchLinks.className = 'navigationShortcuts53';
    matchLinks.id = 'matchShortcuts53';
    matchLinks.append(shortcut(
      'Lokaal toernooi maken',
      'Maak een knock-out- of pouleschema.',
      () => openToolByTitle(/^toernooi\b/i)
    ));
    modes.insertBefore(matchLinks, libraryHeader);

    function updateModeShortcuts() {
      const heading = ($('libraryHeading52')?.textContent || '').toLocaleLowerCase('nl');
      const isPractice = heading.includes('train');
      const isPlay = heading.includes('speel') || heading.includes('lokaal');
      trainingLinks.hidden = !isPractice;
      matchLinks.hidden = !isPlay;
    }

    for (const id of ['trainNav', 'practiceNav52']) {
      $(id)?.addEventListener('click', () => queueMicrotask(updateModeShortcuts));
    }
    const heading = $('libraryHeading52');
    if (heading && typeof MutationObserver !== 'undefined') {
      new MutationObserver(updateModeShortcuts).observe(heading, {
        childList: true,
        characterData: true,
        subtree: true
      });
    }
    updateModeShortcuts();
  }

  // Stats: Wrapped sits beside the existing graphs and achievements.
  const stats = $('stats');
  const statsHeader = stats?.querySelector('.sectionhead');
  if (stats && statsHeader) {
    const wrappedLink = shortcut(
      'Darts Wrapped',
      'Bekijk je week-, maand-, jaar- en seizoensoverzicht.',
      () => openLegacy('wrappedNav60', 'statsNav'),
      'wrappedShortcut53'
    );
    wrappedLink.id = 'wrappedShortcut53';
    statsHeader.after(wrappedLink);
  }

  // Meer: tools, calculator, app-instellingen, back-up en extra schermen.
  const profile = $('profile');
  const profileHeader = profile?.querySelector('.sectionhead');
  if (profile && profileHeader) {
    const morePanel = document.createElement('section');
    morePanel.id = 'moreHub53';
    morePanel.className = 'moreHub53';
    const title = document.createElement('h2');
    title.textContent = 'Snel naar';
    const description = document.createElement('p');
    description.className = 'muted';
    description.textContent = 'Extra functies, tools en gegevensbeheer.';
    const grid = document.createElement('div');
    grid.className = 'moreLinksGrid53';

    grid.append(
      shortcut(
        'Checkout Calculator',
        'Bereken een geldige finish in 1, 2 of 3 darts.',
        () => openToolByTitle(/checkout calculator/i)
      ),
      shortcut(
        'Alle tools',
        'Toernooi, herhaling, trefferslogboek en planner.',
        () => openLegacy('labNav', 'profileNav')
      ),
      shortcut(
        'App-instellingen',
        'Taal, geluid, beeld en speelvoorkeuren.',
        () => openProfileTab(2)
      ),
      shortcut(
        'Back-up & data',
        'Back-up, gegevens en installatie beheren.',
        () => openProfileTab(3)
      ),
      shortcut(
        'PDC Live & toernooien',
        'Open het PDC Live Centre en de toernooischermen.',
        () => openLegacy('pdcNav60', 'profileNav')
      ),
      shortcut(
        'Ontdekken',
        'Open de extra DartVibesNL-schermen.',
        () => openLegacy('hubNav60', 'profileNav')
      )
    );

    morePanel.append(title, description, grid);
    profileHeader.after(morePanel);

    function openProfileTab(index) {
      $('profileNav')?.click();
      setActive('profileNav');
      const tabs = [...(profile.querySelector('.profileTabs63')?.querySelectorAll('button') || [])];
      tabs[index]?.click();
    }
  }

  // The old gear menu remains available, but is no longer a sixth header item.
  const oldGear = document.querySelector('.top .gear87');
  const morePanel = $('moreHub53');
  if (oldGear && morePanel) {
    oldGear.classList.add('moreOptionsShortcut53');
    oldGear.textContent = 'Meer opties';
    oldGear.setAttribute('aria-label', 'Meer opties en extra functies');
    morePanel.append(oldGear);
  }

  // Keep the top-level active state correct when the user opens a legacy screen.
  setActive('homeNav');
})();
