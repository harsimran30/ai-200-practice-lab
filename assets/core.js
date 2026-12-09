/* Shared helpers: storage, lookup, stable shuffle, scheduling. */
(function () {
  "use strict";
  var KEY = "ai200-prep.v1";
  var DAY = 86400000;

  function blank() {
    return { v: 1, q: {}, cards: {}, mock: { active: null, history: [] }, daily: null, ui: {} };
  }
  var storageOk = true;
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return blank();
      var s = JSON.parse(raw);
      var b = blank();
      for (var k in b) if (!(k in s)) s[k] = b[k];
      return s;
    } catch (e) { storageOk = false; return blank(); }
  }
  var state = load();
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); return true; }
    catch (e) { storageOk = false; return false; }
  }

  /* lookups */
  var skills = {}, objectives = {}, domainOf = {};
  AI200.domains.forEach(function (d) {
    d.objectives.forEach(function (o) {
      objectives[o.id] = o;
      o.skills.forEach(function (s) { skills[s.id] = s; domainOf[s.id] = d; s.objective = o; s.domain = d; });
    });
  });
  var qById = {}, cardById = {};
  AI200.questions.forEach(function (q) { qById[q.id] = q; });
  AI200.cards.forEach(function (c) { cardById[c.id] = c; });

  /* stable PRNG + shuffle */
  function hash(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(arr, rand) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rand() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  /* Display order of options: stable per question id, so letters never move between visits. */
  function optionOrder(q) {
    if (q.fixed) return q.o.map(function (_, i) { return i; });
    return shuffle(q.o.map(function (_, i) { return i; }), rng(hash(q.id)));
  }
  var LETTERS = "ABCDEFGH";

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  /* Minimal inline markup: `code` and **bold**. Input is escaped first. */
  function fmt(s) {
    return esc(s).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  }
  function sameSet(a, b) {
    if (a.length !== b.length) return false;
    var x = a.slice().sort(), y = b.slice().sort();
    for (var i = 0; i < x.length; i++) if (x[i] !== y[i]) return false;
    return true;
  }

  /* ---- Card scheduling ----
     exposure  = learner saw the explanation (question feedback or card back).
     transfer  = learner later answered a fresh scenario on the same rule.
     Missed and guessed concepts come back sooner. */
  function cardState(id) {
    if (!state.cards[id]) state.cards[id] = { exp: 0, lastExp: 0, due: 0, ivl: 0, tr: [], applied: 0, used: [] };
    return state.cards[id];
  }
  function startOfDay(t) { var d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); }
  /* outcome: "missed" | "guessed" | "knew" | "revealed" */
  function recordExposure(cardId, outcome, noCount) {
    if (!cardById[cardId]) return;
    var c = cardState(cardId), now = Date.now();
    if (!noCount) c.exp += 1;
    c.lastExp = now;
    var days = outcome === "knew" ? 4 : outcome === "guessed" ? 2 : 1;
    var due = startOfDay(now) + days * DAY;
    // A new exposure never pushes an earlier due date later.
    c.due = c.due && c.due > now ? Math.min(c.due, due) : due;
    if (outcome !== "knew") c.ivl = Math.min(c.ivl || days, days);
    save();
  }
  function recordTransfer(cardId, ok, conf, sourceId) {
    var c = cardState(cardId), now = Date.now();
    var later = c.lastExp && startOfDay(now) > startOfDay(c.lastExp);
    c.tr.push({ at: now, ok: ok, conf: conf, src: sourceId, later: !!later });
    if (ok && conf === "knew" && later) c.applied += 1;
    if (sourceId && c.used.indexOf(sourceId) < 0) c.used.push(sourceId);
    var ivl;
    if (!ok) ivl = 1;
    else if (conf === "guessed") ivl = 2;
    else ivl = Math.max(3, Math.round((c.ivl || 2) * 2.5));
    c.ivl = ivl;
    c.due = startOfDay(now) + ivl * DAY;
    c.lastExp = now; c.exp += 1; // the card back is shown after every review
    save();
  }
  function dueCards(now) {
    now = now || Date.now();
    return AI200.cards.filter(function (k) { var c = state.cards[k.id]; return c && c.due && c.due <= now; })
      .sort(function (a, b) { return state.cards[a.id].due - state.cards[b.id].due; });
  }
  function cardStats() {
    var seen = 0, applied = 0, due = dueCards().length;
    AI200.cards.forEach(function (k) {
      var c = state.cards[k.id];
      if (c && c.exp) seen++;
      if (c && c.applied) applied++;
    });
    return { seen: seen, applied: applied, due: due, total: AI200.cards.length };
  }
  function questionsForCard(id) { return AI200.questions.filter(function (q) { return q.c === id; }); }

  window.Core = {
    state: function () { return state; }, save: save, storageOk: function () { return storageOk; },
    reset: function () { state = blank(); save(); },
    skills: skills, objectives: objectives, domainOf: domainOf, qById: qById, cardById: cardById,
    hash: hash, rng: rng, shuffle: shuffle, optionOrder: optionOrder, LETTERS: LETTERS,
    esc: esc, fmt: fmt, sameSet: sameSet,
    cardState: cardState, recordExposure: recordExposure, recordTransfer: recordTransfer,
    dueCards: dueCards, cardStats: cardStats, questionsForCard: questionsForCard, startOfDay: startOfDay, DAY: DAY
  };
})();
