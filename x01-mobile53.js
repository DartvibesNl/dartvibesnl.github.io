/* DartVibesNL 17.1 — mobile X01 input tabs and viewport lock. */
(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const numeric = $('uNumeric');
  const quickScores = $('quick29');
  const board = $('uBoard');
  const game = $('uGame');
  if (!numeric || !quickScores || !board || !game) return;

  const entry = numeric.parentElement;
  if (!entry?.classList.contains('entrySurface25')) return;

  // Build three mutually exclusive panels by moving the existing live controls.
  // Their original IDs and event handlers remain untouched.
  const tabList = document.createElement('div');
  tabList.id = 'uInputTabs53';
  tabList.className = 'uInputTabs53';
  tabList.setAttribute('role', 'tablist');
  tabList.setAttribute('aria-label', 'X01 invoermethode');

  const panels = document.createElement('div');
  panels.id = 'uMethodPanels53';
  panels.className = 'uMethodPanels53';

  const numberPane = document.createElement('section');
  numberPane.id = 'uNumberPane53';
  numberPane.className = 'uMethodPane53';
  numberPane.setAttribute('role', 'tabpanel');

  const quickPane = document.createElement('section');
  quickPane.id = 'uQuickPane53';
  quickPane.className = 'uMethodPane53';
  quickPane.setAttribute('role', 'tabpanel');
  quickPane.setAttribute('aria-label', 'Quick Scores');
  const quickHint = document.createElement('p');
  quickHint.className = 'uQuickHint53';
  quickHint.textContent = 'Tik op een score om je beurt direct in te voeren.';
  quickPane.append(quickHint);

  const boardPane = document.createElement('section');
  boardPane.id = 'uBoardPane53';
  boardPane.className = 'uMethodPane53';
  boardPane.setAttribute('role', 'tabpanel');
  boardPane.setAttribute('aria-label', 'Digitaal dartbord');

  const shared = document.createElement('div');
  shared.id = 'uCommonControls53';
  shared.className = 'uCommonControls53';

  const methods = [
    { id: 'number', label: 'Cijferblok' },
    { id: 'quick', label: 'Quick Scores' },
    { id: 'board', label: 'Dartbord' }
  ];
  const buttons = new Map();

  for (const method of methods) {
    const button = document.createElement('button');
    button.type = 'button';
    button.id = 'uTab' + method.id.charAt(0).toUpperCase() + method.id.slice(1) + '53';
    button.className = 'uInputTab53';
    button.textContent = method.label;
    button.setAttribute('role', 'tab');
    button.setAttribute('aria-controls', {
      number: 'uNumberPane53',
      quick: 'uQuickPane53',
      board: 'uBoardPane53'
    }[method.id]);
    button.setAttribute('aria-selected', 'false');
    button.tabIndex = -1;
    button.addEventListener('click', () => selectMethod(method.id));
    tabList.append(button);
    buttons.set(method.id, button);
  }

  // Move, rather than clone, all existing controls. The original listeners
  // attached by game.js continue to work after these moves.
  numberPane.append(numeric);
  quickPane.append(quickScores);
  boardPane.append(board);
  panels.append(numberPane, quickPane, boardPane);

  const sharedIds = [
    'uDoubleOpenLabel',
    'uAttemptsLabel',
    'cricketToggle27',
    'cricketInput24',
    'uHitGrid',
    'uButtons',
    'uVisitChips',
    'uMessage'
  ];
  for (const id of sharedIds) {
    const node = $(id);
    if (node) shared.append(node);
  }

  const footerActions = [...game.querySelectorAll(':scope > .actions')][1];
  if (footerActions) shared.append(footerActions);

  entry.insertBefore(tabList, entry.firstChild);
  entry.insertBefore(panels, tabList.nextSibling);
  entry.append(shared);

  let activeTab = 'number';
  let activeMatchId = null;
  let lastEngineInput = null;

  function paintTabs() {
    for (const [mode, button] of buttons) {
      const active = mode === activeTab;
      button.classList.toggle('active', active);
      button.setAttribute('aria-selected', String(active));
      button.tabIndex = active ? 0 : -1;
    }
    numberPane.hidden = activeTab !== 'number';
    quickPane.hidden = activeTab !== 'quick';
    boardPane.hidden = activeTab !== 'board';
    numeric.hidden = activeTab !== 'number';
    quickScores.hidden = activeTab !== 'quick';
    if (activeTab === 'quick') quickScores.style.setProperty('display', 'grid', 'important');
    else quickScores.style.removeProperty('display');
    numeric.classList.remove('quickOnly53');
    $('uDoubleOpenLabel')?.toggleAttribute('data-shared53', activeTab === 'quick');
    $('uAttemptsLabel')?.toggleAttribute('data-shared53', activeTab === 'quick');
  }

  function applyForMatch(state) {
    const isActiveX01 = !!state && state.kind === 'x01' && !game.hidden;
    tabList.hidden = !isActiveX01;

    if (!isActiveX01) {
      numberPane.hidden = false;
      quickPane.hidden = true;
      boardPane.hidden = false;
      numeric.classList.remove('quickOnly53');
      $('uQuickPane53').hidden = true;
      syncViewport();
      return;
    }

    if (state.id !== activeMatchId) {
      activeMatchId = state.id;
      activeTab = state.input === 'board' ? 'board' : 'number';
      lastEngineInput = state.input;
    } else if (state.input !== lastEngineInput) {
      lastEngineInput = state.input;
      activeTab = state.input === 'board' ? 'board' : 'number';
    }

    if (state.input !== 'number' && state.input !== 'board') {
      activeTab = 'number';
      lastEngineInput = 'number';
      window.setX01InputMode53?.('number');
      return;
    }

    paintTabs();
    syncViewport();
  }

  function selectMethod(mode) {
    const engineMode = mode === 'board' ? 'board' : 'number';
    activeTab = mode;
    lastEngineInput = engineMode;
    if (typeof window.setX01InputMode53 === 'function') {
      window.setX01InputMode53(engineMode);
    } else {
      const input = $('uInput');
      if (input) {
        input.value = engineMode;
        input.dispatchEvent(new Event('change', { bubbles: true }));
      }
    }
    paintTabs();
    syncViewport();
  }

  // A Quick Score is a complete one-tap entry: the existing score input
  // handler fills #uTotal first, then the original submit button processes it.
  quickScores.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-score]');
    if (!button || button.disabled) return;
    $('uSubmitTotal')?.click();
  });

  // Keyboard navigation between tabs.
  tabList.addEventListener('keydown', (event) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const order = methods.map(x => x.id);
    const current = order.indexOf(activeTab);
    const next = event.key === 'Home' ? 0
      : event.key === 'End' ? order.length - 1
      : (current + (event.key === 'ArrowRight' ? 1 : -1) + order.length) % order.length;
    selectMethod(order[next]);
    buttons.get(order[next]).focus();
  });

  window.applyX01InputTabs53 = applyForMatch;
  window.selectX01InputTab53 = selectMethod;

  function syncViewport() {
    const state = window.getX01InputState53?.();
    const panel = $('unifiedPanel');
    const active = !!state
      && state.kind === 'x01'
      && !game.hidden
      && !panel?.hidden
      && panel?.classList.contains('playing22')
      && !$('lab')?.hidden;
    document.body.classList.toggle('x01Full53', active);
  }

  const observer = new MutationObserver(syncViewport);
  for (const node of [document.body, $('lab'), $('unifiedPanel'), game]) {
    if (node) observer.observe(node, {
      attributes: true,
      attributeFilter: ['class', 'hidden']
    });
  }

  // Initialize correctly when the browser restores an unfinished match.
  const initialState = window.getX01InputState53?.();
  if (initialState?.kind === 'x01') {
    activeMatchId = initialState.id;
    activeTab = initialState.input === 'board' ? 'board' : 'number';
    lastEngineInput = initialState.input;
  }
  applyForMatch(initialState);
  syncViewport();
})();
