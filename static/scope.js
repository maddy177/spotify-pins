// ======================================================================
//  Spotify Pins - playlist scope
//  Tick the playlists you want to see. Everything else (the song list,
//  the artist counts, Play and Shuffle) only looks at the ticked ones.
//  Loaded BEFORE app.js, because app.js asks it "is this playlist on?".
//  (Nothing here touches app.js's variables until the page has loaded.)
// ======================================================================

const SCOPE_KEY = "spotify-pins-scope"; // which playlists are switched OFF
const SETS_KEY = "spotify-pins-sets";   // your named selections

const scopeExcluded = new Set(); // ids of playlists that are switched off
let savedSets = [];              // [{ name: "Gym", included: [playlist ids] }, ...]
let scopeOpen = false;

const scopeToggle = document.getElementById("scope-toggle");
const scopePanel = document.getElementById("scope-panel");
const scopeSummary = document.getElementById("scope-summary");
const scopeSets = document.getElementById("scope-sets");
const scopeFilter = document.getElementById("scope-filter");
const scopeList = document.getElementById("scope-list");
const scopeSetName = document.getElementById("scope-set-name");
const scopeHint = document.getElementById("scope-hint");

// ---------- Remembering your choices between visits ----------
function readStorage(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return Array.isArray(value) ? value : [];
  } catch (error) {
    return []; // storage unavailable or damaged: start fresh
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    // not saving is fine
  }
}

for (const id of readStorage(SCOPE_KEY)) {
  if (typeof id === "string") scopeExcluded.add(id);
}
savedSets = readStorage(SETS_KEY).filter(
  (s) => s && typeof s.name === "string" && Array.isArray(s.included)
);

// ---------- What app.js uses ----------
function scopeAllows(playlistId) {
  return !scopeExcluded.has(playlistId);
}

// Forget playlists that no longer exist (deleted, or gone after a sync)
function pruneScope() {
  const known = new Set(data.playlists.map((p) => p.id));
  let changed = false;
  for (const id of [...scopeExcluded]) {
    if (!known.has(id)) {
      scopeExcluded.delete(id);
      changed = true;
    }
  }
  if (changed) writeStorage(SCOPE_KEY, [...scopeExcluded]);
}

// Opening a playlist from the sidebar or a popup switches it on if it was off
function includeInScope(playlistId) {
  if (!scopeExcluded.has(playlistId)) return;
  scopeExcluded.delete(playlistId);
  writeStorage(SCOPE_KEY, [...scopeExcluded]);
  renderScope();
  syncScopeCheckboxes();
  renderPlaylistList();
}

// ---------- Drawing the panel ----------
function includedIds() {
  return data.playlists.filter((p) => !scopeExcluded.has(p.id)).map((p) => p.id);
}

function visibleScopePlaylists() {
  const query = scopeFilter.value.trim().toLowerCase();
  return data.playlists.filter((p) => !query || p.name.toLowerCase().includes(query));
}

// How many songs each playlist has (counting only entries that pass "Added by")
function playlistSongCounts() {
  const mode = addedBySelect.value;
  const counts = new Map();
  for (const song of data.songs) {
    for (const p of song.playlists) {
      if (mode === "me" && !p.by_me) continue;
      if (mode === "others" && p.by_me) continue;
      counts.set(p.id, (counts.get(p.id) || 0) + 1);
    }
  }
  return counts;
}

function renderScopeList() {
  const counts = playlistSongCounts();
  const items = visibleScopePlaylists();
  scopeList.innerHTML = items.length
    ? items
        .map(
          (p) =>
            `<li class="scope-item"><label>` +
            `<input type="checkbox" data-id="${escapeHtml(p.id)}"${scopeExcluded.has(p.id) ? "" : " checked"}>` +
            `<span class="scope-name" title="${escapeHtml(p.name)}">${escapeHtml(p.name)}</span>` +
            `<span class="scope-count">${counts.get(p.id) || 0}</span></label>` +
            `<button class="scope-only" data-id="${escapeHtml(p.id)}" title="Show only this playlist">only</button></li>`
        )
        .join("")
    : `<li class="scope-empty">No playlist matches.</li>`;
}

// Tick or untick the boxes already on screen (keeps the list's scroll position)
function syncScopeCheckboxes() {
  for (const box of scopeList.querySelectorAll("input[type=checkbox]")) {
    box.checked = !scopeExcluded.has(box.dataset.id);
  }
}

function sameIds(a, b) {
  return a.length === b.length && a.every((id) => b.includes(id));
}

function renderScopeSets() {
  if (savedSets.length === 0) {
    scopeSets.innerHTML = "";
    return;
  }
  const known = new Set(data.playlists.map((p) => p.id));
  const now = includedIds();
  scopeSets.innerHTML = savedSets
    .map((set, index) => {
      const ids = set.included.filter((id) => known.has(id));
      const active = ids.length > 0 && sameIds(ids, now);
      return (
        `<span class="set-chip${active ? " active" : ""}">` +
        `<button class="set-apply" data-index="${index}" title="Show only these ${ids.length} playlists">` +
        `${escapeHtml(set.name)}<span>${ids.length}</span></button>` +
        `<button class="set-delete" data-index="${index}" aria-label="Delete the set ${escapeHtml(set.name)}">×</button></span>`
      );
    })
    .join("");
}

// The one-line summary on the closed panel ("All 47 playlists" or "31 of 47 playlists")
function renderScopeSummary() {
  const total = data.playlists.length;
  const on = includedIds().length;
  scopeSummary.textContent = on === total ? `All ${total} playlists` : `${on} of ${total} playlists`;
  scopeToggle.classList.toggle("filtered", on !== total);
}

// Redraw the whole panel: summary, saved sets and (if it is open) the list
function renderScope() {
  if (!data) return;
  renderScopeSummary();
  renderScopeSets();
  if (scopeOpen) renderScopeList();
}

// ---------- Reacting to changes ----------
// Something about the scope changed: remember it and redraw everything that depends on it
function scopeChanged() {
  writeStorage(SCOPE_KEY, [...scopeExcluded]);
  renderScopeSummary();
  renderScopeSets();
  renderPlaylistList(); // dims the switched-off playlists in the sidebar
  renderArtistList();   // artist counts only count what is switched on
  update();
}

function setScopeOnly(ids) {
  const keep = new Set(ids);
  scopeExcluded.clear();
  for (const p of data.playlists) {
    if (!keep.has(p.id)) scopeExcluded.add(p.id);
  }
  scopeChanged();
  syncScopeCheckboxes();
}

// All / None / Invert act on the playlists you can see (so you can filter first)
function bulkScope(action) {
  for (const p of visibleScopePlaylists()) {
    const off = scopeExcluded.has(p.id);
    if (action === "all") scopeExcluded.delete(p.id);
    else if (action === "none") scopeExcluded.add(p.id);
    else if (off) scopeExcluded.delete(p.id);
    else scopeExcluded.add(p.id);
  }
  scopeChanged();
  syncScopeCheckboxes();
}

// ---------- Saved sets ----------
let hintTimer;
function showScopeHint(text) {
  scopeHint.textContent = text;
  clearTimeout(hintTimer);
  hintTimer = setTimeout(() => (scopeHint.textContent = ""), 3000);
}

function saveCurrentSet() {
  const name = scopeSetName.value.trim();
  const included = includedIds();
  if (!name) return showScopeHint("Type a name first.");
  if (included.length === 0) return showScopeHint("Tick at least one playlist first.");

  const entry = { name, included };
  const existing = savedSets.findIndex((s) => s.name.toLowerCase() === name.toLowerCase());
  if (existing >= 0) savedSets[existing] = entry;
  else savedSets.push(entry);
  writeStorage(SETS_KEY, savedSets);
  scopeSetName.value = "";
  showScopeHint(existing >= 0 ? `Updated “${name}”.` : `Saved “${name}”.`);
  renderScopeSets();
}

// ---------- Wiring it up ----------
scopeToggle.addEventListener("click", () => {
  scopeOpen = !scopeOpen;
  scopePanel.hidden = !scopeOpen;
  scopeToggle.setAttribute("aria-expanded", String(scopeOpen));
  if (scopeOpen) renderScopeList();
});

scopeList.addEventListener("change", (event) => {
  const box = event.target.closest("input[type=checkbox]");
  if (!box) return;
  if (box.checked) scopeExcluded.delete(box.dataset.id);
  else scopeExcluded.add(box.dataset.id);
  scopeChanged();
});

scopeList.addEventListener("click", (event) => {
  const only = event.target.closest(".scope-only");
  if (only) setScopeOnly([only.dataset.id]);
});

scopeFilter.addEventListener("input", renderScopeList);
document.getElementById("scope-all").addEventListener("click", () => bulkScope("all"));
document.getElementById("scope-none").addEventListener("click", () => bulkScope("none"));
document.getElementById("scope-invert").addEventListener("click", () => bulkScope("invert"));

document.getElementById("scope-save").addEventListener("click", saveCurrentSet);
scopeSetName.addEventListener("keydown", (event) => {
  if (event.key === "Enter") saveCurrentSet();
});

scopeSets.addEventListener("click", (event) => {
  const apply = event.target.closest(".set-apply");
  if (apply) {
    const known = new Set(data.playlists.map((p) => p.id));
    setScopeOnly(savedSets[Number(apply.dataset.index)].included.filter((id) => known.has(id)));
    return;
  }
  const remove = event.target.closest(".set-delete");
  if (remove) {
    const index = Number(remove.dataset.index);
    if (!confirm(`Delete the set “${savedSets[index].name}”?`)) return;
    savedSets.splice(index, 1);
    writeStorage(SETS_KEY, savedSets);
    renderScopeSets();
  }
});
