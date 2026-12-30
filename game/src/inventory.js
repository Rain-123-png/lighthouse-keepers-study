// Inventory bar + clue notebook rendering. Icons are hand-drawn inline SVG.
const ICONS = {
  brassKey: '<svg viewBox="0 0 48 48"><circle cx="15" cy="15" r="8" fill="none" stroke="#f6c453" stroke-width="5"/><path d="M21 21 L40 40 M33 33 l7-3 M28 28 l6-3" stroke="#f6c453" stroke-width="5" stroke-linecap="round"/></svg>',
  padlockKey: '<svg viewBox="0 0 48 48"><circle cx="14" cy="14" r="7" fill="none" stroke="#bfe6e1" stroke-width="5"/><path d="M20 20 L39 39 M32 32 l6-2" stroke="#bfe6e1" stroke-width="5" stroke-linecap="round"/></svg>',
  ironKey: '<svg viewBox="0 0 48 48"><circle cx="14" cy="24" r="9" fill="none" stroke="#c8d2d8" stroke-width="6"/><path d="M23 24 H43 M37 24 v8 M43 24 v6" stroke="#c8d2d8" stroke-width="6" stroke-linecap="round"/></svg>',
  logPage: '<svg viewBox="0 0 48 48"><path d="M12 5 h18 l7 8 v30 H12 Z" fill="#f4e8c8" stroke="#c9973f" stroke-width="2.5"/><path d="M17 18 h15 M17 25 h15 M17 32 h10" stroke="#8a6a34" stroke-width="2.5" stroke-linecap="round"/></svg>',
  matches: '<svg viewBox="0 0 48 48"><path d="M19 29 L9 12" stroke="#e8c98a" stroke-width="4" stroke-linecap="round"/><ellipse cx="8" cy="10" rx="3.2" ry="4.4" transform="rotate(-32 8 10)" fill="#c93b2e"/><path d="M29 29 L37 15" stroke="#e8c98a" stroke-width="4" stroke-linecap="round"/><path d="M38 2 C41 6 43 9 41.5 13 C40.5 16 36.5 16.5 35 14 C33.5 11.5 35.5 6 38 2 Z" fill="#ff9a3c"/><path d="M38.2 7 C39.6 9.4 40 11.4 39 13.2 C38.1 14.6 36.2 14.2 35.8 12.4 C35.4 10.4 36.8 8.4 38.2 7 Z" fill="#ffcf7d"/><path d="M7 27 h34 l-2.5 16 a3 3 0 0 1 -3 2.5 h-23 a3 3 0 0 1 -3 -2.5 Z" fill="#a33b2e" stroke="#f6c453" stroke-width="2.5"/><rect x="8.6" y="33" width="30.8" height="4" fill="#f6c453"/><rect x="19" y="39.5" width="10" height="3.4" rx="1.7" fill="#f4e8c8"/></svg>',
  crank: '<svg viewBox="0 0 48 48"><path d="M12 38 V20 h16 v-8" fill="none" stroke="#c8d2d8" stroke-width="5" stroke-linecap="round"/><rect x="24" y="5" width="17" height="9" rx="4" fill="#8a5a2e"/><circle cx="12" cy="40" r="5" fill="#f6c453"/></svg>',
  gear: '<svg viewBox="0 0 48 48"><g fill="#f6c453"><circle cx="24" cy="24" r="13"/><path d="M21 4 h6 v9 h-6 Z M21 35 h6 v9 h-6 Z M4 21 h9 v6 H4 Z M35 21 h9 v6 h-9 Z M8 8 l5-3 6 7 -5 3 Z M29 33 l5-3 6 7 -5 3 Z M40 8 l-5-3 -6 7 5 3 Z M19 33 l-5-3 -6 7 5 3 Z"/></g><circle cx="24" cy="24" r="6" fill="#3a2a12"/></svg>',
  crankAssembly: '<svg viewBox="0 0 48 48"><g fill="#f6c453"><circle cx="17" cy="30" r="10"/><path d="M14.5 14 h5 v7 h-5 Z M14.5 39 h5 v6 h-5 Z M1 27.5 h7 v5 H1 Z M26 27.5 h7 v5 h-7 Z"/></g><circle cx="17" cy="30" r="4.5" fill="#3a2a12"/><path d="M17 30 L34 13 h7" fill="none" stroke="#c8d2d8" stroke-width="4.5" stroke-linecap="round"/><rect x="37" y="8" width="10" height="8" rx="3.5" fill="#8a5a2e"/></svg>',
  fuse: '<svg viewBox="0 0 48 48"><rect x="8" y="18" width="9" height="13" rx="2" fill="#9aa7ad"/><rect x="31" y="18" width="9" height="13" rx="2" fill="#9aa7ad"/><rect x="17" y="16" width="14" height="17" rx="4" fill="rgba(160,225,220,.45)" stroke="#bfe6e1" stroke-width="2"/><path d="M17 24 h5 l2-4 2 8 2-4 h3" fill="none" stroke="#ffcf7d" stroke-width="2.5"/></svg>',
};

export function renderInventory(el, items, selected, itemDefs, onPick) {
  el.innerHTML = '';
  const slots = Math.max(8, items.length);
  for (let i = 0; i < slots; i++) {
    const id = items[i];
    const slot = document.createElement('div');
    if (!id) {
      slot.className = 'slot';
      el.appendChild(slot);
      continue;
    }
    slot.className = 'slot filled' + (id === selected ? ' selected' : '');
    slot.title = itemDefs[id].blurb;
    slot.dataset.item = id;
    slot.innerHTML = (ICONS[id] || '') + '<span>' + itemDefs[id].name + '</span>';
    slot.addEventListener('click', () => onPick(id));
    el.appendChild(slot);
  }
  if (items.length === 0) {
    const note = document.createElement('div');
    note.className = 'slot empty-note';
    note.textContent = 'empty pockets — for now';
    el.appendChild(note);
  }
}

export function renderNotebook(listEl, clues) {
  listEl.innerHTML = '';
  if (clues.length === 0) {
    const li = document.createElement('li');
    li.className = 'none';
    li.textContent = 'Nothing yet. The room is keeping its secrets.';
    listEl.appendChild(li);
    return;
  }
  for (const clue of clues) {
    const li = document.createElement('li');
    li.innerHTML = clue;
    listEl.appendChild(li);
  }
}
