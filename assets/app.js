(function () {
  "use strict";
  var C = window.Core, S = C.state, esc = C.esc, fmt = C.fmt;
  var view = document.getElementById("view");
  var mode = "study";
  var MOCK_SIZE = 40;

  document.getElementById("guideLink").href = AI200.meta.guideUrl;
  document.getElementById("guideDate").textContent = AI200.meta.guideUpdated;
  document.getElementById("checkedDate").textContent = AI200.meta.checked;

  function notice() {
    var n = document.getElementById("storageNotice");
    if (!C.storageOk()) { n.hidden = false; n.textContent = "This browser blocked local storage. Your progress will be lost when you close the page."; }
  }
  function persist() { C.save(); notice(); }

  /* ---------- helpers ---------- */
  function qs(sel, root) { return (root || document).querySelector(sel); }
  function qsa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function qrec(id) { var s = S(); if (!s.q[id]) s.q[id] = {}; return s.q[id]; }
  function skillLabel(q) { var sk = C.skills[q.sk]; return sk.domain.id + " · " + sk.id + " " + sk.name; }
  function lettersFor(q, idxs) {
    var order = C.optionOrder(q);
    return idxs.map(function (i) { return C.LETTERS[order.indexOf(i)]; }).sort().join(", ");
  }
  function needCount(q) { return q.t === "multi" ? q.a.length : 1; }
  function caseText(q) { return q.cs ? AI200.cases[q.cs] : null; }

  /* Highlight decisive phrases (q.k) once feedback is visible. */
  function marked(text, keys) {
    var out = esc(text);
    (keys || []).forEach(function (k) {
      var ek = esc(k), i = out.indexOf(ek);
      if (i >= 0) out = out.slice(0, i) + "\u0001" + ek + "\u0002" + out.slice(i + ek.length);
    });
    out = out.replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    return out.replace(/\u0001/g, "<mark>").replace(/\u0002/g, "</mark>");
  }
  function multiline(html) { return html.replace(/\n/g, "<br>"); }

  /* ---------- question renderer ----------
     opts: { sel:[], locked:bool, feedback:bool, mode:'study'|'mock'|'mockReview'|'review',
             verdictHtml, extraAfterFeedback(html), onChange(sel) } */
  function renderQuestion(host, q, opts) {
    var order = C.optionOrder(q), multi = q.t === "multi", n = needCount(q), cs = caseText(q);
    var keys = opts.feedback ? q.k : null;
    var h = [];
    h.push('<div class="qhead"><div><div class="tag">' + esc(C.skills[q.sk].domain.short) + " · " + esc(q.sk) + '</div><div class="meta">' + esc(C.skills[q.sk].name) + "</div></div>");
    if (opts.headRight) h.push("<div>" + opts.headRight + "</div>");
    h.push("</div>");
    if (cs) {
      h.push('<details class="case" open><summary>Case study: ' + esc(cs.title) + '</summary><div class="exhibit">' +
        cs.body.map(function (line) { return "<p>" + marked(line, keys) + "</p>"; }).join("") + "</div></details>");
    }
    h.push('<h2 class="sr" id="qtitle">Question</h2>');
    h.push('<p class="scenario">' + multiline(marked(q.s, keys)) + "</p>");
    h.push('<p class="ask">' + marked(q.ask, keys) + "</p>");
    h.push("<fieldset><legend>" + (multi ? "<strong>Multi-select:</strong> choose <strong>" + n + "</strong> answers. Each correct answer is part of the solution." : "Choose <strong>one</strong> answer.") + "</legend>");
    order.forEach(function (oi, pos) {
      var o = q.o[oi], checked = opts.sel.indexOf(oi) >= 0, cls = "option";
      if (opts.feedback) cls += q.a.indexOf(oi) >= 0 ? " is-correct" : checked ? " is-wrong" : "";
      h.push('<label class="' + cls + '"><input type="' + (multi ? "checkbox" : "radio") + '" name="opt" value="' + oi + '"' +
        (checked ? " checked" : "") + (opts.locked ? " disabled" : "") + '><span class="letter">' + C.LETTERS[pos] + '</span><span>' + fmt(o[0]) + "</span></label>");
    });
    h.push("</fieldset>");
    h.push('<div class="actions" id="qactions"></div>');
    h.push('<p class="quiet" id="qmsg" role="status" aria-live="polite"></p>');
    h.push('<div id="tutorBox" hidden><label class="quiet" for="tutorText">Clipboard unavailable. Select and copy this prompt:</label><textarea id="tutorText" class="tutorText" readonly></textarea></div>');
    if (opts.feedback) h.push(feedbackHtml(q, opts));
    host.innerHTML = h.join("");
    qsa('input[name="opt"]', host).forEach(function (inp) {
      inp.addEventListener("change", function () {
        var sel = qsa('input[name="opt"]:checked', host).map(function (x) { return +x.value; });
        if (opts.onChange) opts.onChange(sel);
      });
    });
    return host;
  }

  function feedbackHtml(q, opts) {
    var order = C.optionOrder(q), h = [];
    h.push('<section class="review" id="feedback" tabindex="-1" aria-labelledby="fbTitle">');
    if (opts.verdictHtml) h.push(opts.verdictHtml);
    h.push('<h3 id="fbTitle">Answer: ' + lettersFor(q, q.a) + "</h3>");
    h.push("<h4>Words that decide it</h4><p>" + fmt(q.clue) + "</p>");
    h.push("<h4>What the correct " + (q.a.length > 1 ? "options do" : "option does") + " here</h4><p>" + fmt(q.does) + "</p>");
    h.push('<h4>Option by option</h4><ul class="rationales">');
    order.forEach(function (oi, pos) {
      var o = q.o[oi], ok = q.a.indexOf(oi) >= 0, picked = opts.sel.indexOf(oi) >= 0;
      h.push("<li><p><strong class=\"" + (ok ? "right" : "wrong") + "\">" + C.LETTERS[pos] + " — " + (ok ? "Correct" : "Falls short") + "</strong>" +
        (picked ? ' <span class="meta">(your choice)</span>' : "") + "</p><p>" + fmt(o[1]) + "</p>" +
        (!ok && o[2] ? '<p class="fix"><strong>What would make it right:</strong> ' + fmt(o[2]) + "</p>" : "") + "</li>");
    });
    h.push("</ul><h4>Verify in Microsoft Learn</h4><ul class=\"sources\">");
    q.src.forEach(function (s) { h.push('<li><a href="' + esc(s[1]) + '" target="_blank" rel="noopener">' + esc(s[0]) + "</a></li>"); });
    h.push("</ul>");
    var card = C.cardById[q.c];
    if (card) h.push('<p class="quiet">Concept card: <a href="flashcards/#' + esc(card.id) + '">' + esc(card.title) + "</a></p>");
    if (opts.extra) h.push(opts.extra);
    h.push("</section>");
    return h.join("");
  }

  /* ---------- tutor prompt ---------- */
  function tutorPrompt(q, info) {
    var sk = C.skills[q.sk], order = C.optionOrder(q), cs = caseText(q), L = [];
    L.push("I am preparing for Microsoft Exam AI-200: Developing AI Cloud Solutions on Azure. Please act as an independent second-opinion tutor.");
    L.push("");
    L.push("Exam objective: " + sk.domain.name + " > " + sk.objective.name + " > " + sk.name);
    if (cs) { L.push(""); L.push("Case study: " + cs.title); cs.body.forEach(function (b) { L.push(b.replace(/`/g, "")); }); }
    L.push(""); L.push("Scenario: " + q.s.replace(/`/g, ""));
    L.push("Question: " + q.ask.replace(/`/g, ""));
    L.push("Selection: " + (q.t === "multi" ? "choose exactly " + q.a.length + " options" : "choose exactly one option"));
    L.push("Options:");
    order.forEach(function (oi, pos) { L.push(C.LETTERS[pos] + ". " + q.o[oi][0].replace(/`/g, "")); });
    L.push(""); L.push("Microsoft Learn references:");
    q.src.forEach(function (s) { L.push("- " + s[0] + ": " + s[1]); });
    L.push("");
    L.push("Please:");
    L.push("1. Solve it yourself first, using only the stated requirements.");
    L.push("2. Quote the words in the scenario that decide the answer.");
    L.push("3. Explain what the correct option does in this situation, and why each other option falls short.");
    L.push("4. Flag any ambiguity: if another option also satisfies every stated requirement, say so and explain.");
    L.push("5. Support technical claims with Microsoft Learn documentation, and say when you are unsure.");
    if (info && info.mine && info.mine.length) {
      L.push(""); L.push("After you have solved it: my answer was " + lettersFor(q, info.mine) + ".");
    }
    if (info && info.keySeen) L.push("The practice app's answer key says " + lettersFor(q, q.a) + ". Do not let this change your independent answer; tell me if you disagree.");
    return L.join("\n");
  }
  function copyTutor(q, info, host) {
    var text = tutorPrompt(q, info), msg = qs("#qmsg", host), box = qs("#tutorBox", host), ta = qs("#tutorText", host);
    function fallback() {
      box.hidden = false; ta.value = text; ta.focus(); ta.select();
      msg.textContent = "Copy the selected text, then paste it into ChatGPT or Claude.";
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () {
        msg.textContent = "Tutor prompt copied. Paste it into ChatGPT or Claude. Nothing was sent automatically.";
        box.hidden = false; ta.value = text;
      }, fallback);
    } else fallback();
  }

  /* ---------- STUDY MODE ---------- */
  function studyList() {
    var ui = S().ui.study || (S().ui.study = { d: "", sk: "", st: "all", id: null });
    return AI200.questions.filter(function (q) {
      var sk = C.skills[q.sk];
      if (ui.d && sk.domain.id !== ui.d) return false;
      if (ui.sk && q.sk !== ui.sk) return false;
      var r = S().q[q.id] || {};
      if (ui.st === "new") return !r.first && !r.revealed;
      if (ui.st === "missed") return r.first && !r.first.ok;
      if (ui.st === "flagged") return !!r.flag;
      if (ui.st === "guessed") return r.first && r.first.conf === "guessed";
      return true;
    }).sort(function (a, b) { return a.sk < b.sk ? -1 : a.sk > b.sk ? 1 : a.id < b.id ? -1 : 1; });
  }
  function qState(id) {
    var r = S().q[id];
    if (!r) return "";
    if (r.first) return r.first.ok ? "correct" : "missed";
    if (r.revealed) return "revealed";
    return "";
  }

  function renderStudy() {
    var ui = S().ui.study || (S().ui.study = { d: "", sk: "", st: "all", id: null });
    var list = studyList();
    var idx = Math.max(0, list.findIndex(function (q) { return q.id === ui.id; }));
    var q = list[idx];
    var h = [];
    h.push('<div class="filters panel" style="padding:12px 14px">');
    h.push('<label>Domain<select id="fDomain"><option value="">All domains</option>' + AI200.domains.map(function (d) {
      return '<option value="' + d.id + '"' + (ui.d === d.id ? " selected" : "") + ">" + d.id + " " + esc(d.name) + " (" + d.min + "–" + d.max + "%)</option>";
    }).join("") + "</select></label>");
    h.push('<label>Objective<select id="fSkill"><option value="">All objectives</option>' + AI200.domains.filter(function (d) { return !ui.d || d.id === ui.d; }).map(function (d) {
      return d.objectives.map(function (o) {
        return '<optgroup label="' + o.id + " " + esc(o.name) + '">' + o.skills.map(function (s) {
          var n = AI200.questions.filter(function (x) { return x.sk === s.id; }).length;
          return '<option value="' + s.id + '"' + (ui.sk === s.id ? " selected" : "") + ">" + s.id + " " + esc(s.name) + " (" + n + ")</option>";
        }).join("") + "</optgroup>";
      }).join("");
    }).join("") + "</select></label>");
    h.push('<label>Show<select id="fStatus">' + [["all", "All questions"], ["new", "Not attempted"], ["missed", "Missed on first try"], ["guessed", "Guessed on first try"], ["flagged", "Flagged"]].map(function (x) {
      return '<option value="' + x[0] + '"' + (ui.st === x[0] ? " selected" : "") + ">" + x[1] + "</option>";
    }).join("") + "</select></label></div>");
    h.push('<div class="layout"><article id="qArticle"></article><aside id="side"></aside></div>');
    view.innerHTML = h.join("");
    qs("#fDomain").onchange = function () { ui.d = this.value; ui.sk = ""; ui.id = null; persist(); renderStudy(); };
    qs("#fSkill").onchange = function () { ui.sk = this.value; ui.id = null; persist(); renderStudy(); };
    qs("#fStatus").onchange = function () { ui.st = this.value; ui.id = null; persist(); renderStudy(); };
    if (!q) { qs("#qArticle").innerHTML = '<p>No questions match this filter.</p>'; renderStudySide(list, -1); return; }
    ui.id = q.id; persist();
    showStudyQuestion(list, idx);
  }

  function showStudyQuestion(list, idx, retry) {
    var q = list[idx], r = qrec(q.id), art = qs("#qArticle");
    var done = !!(r.first || r.revealed);
    var showFb = done && !retry;
    var sel = retry ? [] : (r.last ? r.last.sel : r.first ? r.first.sel : []);
    var verdict = "";
    if (showFb) {
      if (r.first) {
        verdict = '<p class="verdict ' + (r.first.ok ? "right" : "wrong") + '">' + (r.first.ok ? "Correct on your first scored attempt." : "Not correct on your first scored attempt.") + "</p>";
        if (r.last && r.last.at !== r.first.at) verdict += '<p class="quiet">Latest practice try (not scored): ' + (r.last.ok ? "correct" : "not correct") + " · first attempt is kept.</p>";
      } else verdict = '<p class="verdict neutral">Answer revealed. Not scored.</p>' + (r.last ? '<p class="quiet">Practice try after reveal: ' + (r.last.ok ? "correct" : "not correct") + " (not scored).</p>" : "");
    }
    var extra = "";
    if (showFb && r.first && r.first.ok && !r.first.conf) {
      extra = '<div class="conf" id="confBox"><p><strong>Be honest: did you know it or guess?</strong> Guessed concepts return sooner in Review today.</p><div class="actions"><button type="button" data-conf="knew">I knew it</button><button type="button" data-conf="guessed">I guessed</button></div></div>';
    } else if (showFb && r.first && r.first.conf) {
      extra = '<p class="quiet">You marked this first attempt as: ' + (r.first.conf === "knew" ? "knew it" : "guessed") + ".</p>";
    }
    var flagBtn = '<button type="button" class="small flag" id="flagBtn" aria-pressed="' + !!r.flag + '">' + (r.flag ? "Flagged" : "Flag") + "</button>";
    var cur = sel.slice();
    renderQuestion(art, q, {
      sel: sel, locked: showFb, feedback: showFb, verdictHtml: verdict, extra: extra,
      headRight: '<span class="meta">' + (idx + 1) + " of " + list.length + "</span> " + flagBtn,
      onChange: function (s) { cur = s; }
    });
    var act = qs("#qactions", art);
    var b = [];
    if (!showFb) {
      b.push('<button type="button" class="primary" id="checkBtn">Check answer</button>');
      if (!done) b.push('<button type="button" id="revealBtn">Reveal answer (not scored)</button>');
    } else {
      b.push('<button type="button" id="retryBtn">Try again (not scored)</button>');
    }
    b.push('<button type="button" id="tutorBtn">Copy tutor prompt</button>');
    b.push('<span style="flex:1"></span><button type="button" id="prevBtn"' + (idx === 0 ? " disabled" : "") + '>Previous</button><button type="button" id="nextBtn"' + (idx >= list.length - 1 ? " disabled" : "") + ">Next</button>");
    act.innerHTML = b.join("");
    var msg = qs("#qmsg", art);
    qs("#flagBtn").onclick = function () { r.flag = !r.flag; persist(); this.setAttribute("aria-pressed", r.flag); this.textContent = r.flag ? "Flagged" : "Flag"; renderStudySide(list, idx); };
    qs("#tutorBtn").onclick = function () { copyTutor(q, { mine: r.first ? r.first.sel : cur, keySeen: !!(r.first || r.revealed) }, art); };
    qs("#prevBtn").onclick = function () { go(-1); };
    qs("#nextBtn").onclick = function () { go(1); };
    function go(d) { var n = list[idx + d]; if (!n) return; S().ui.study.id = n.id; persist(); showStudyQuestion(list, idx + d); renderStudySide(list, idx + d); qs("#qArticle").scrollIntoView({ block: "start" }); qs("#qArticle .scenario").focus && art.focus(); }
    var chk = qs("#checkBtn");
    if (chk) chk.onclick = function () {
      if (cur.length !== needCount(q)) { msg.textContent = "Select exactly " + needCount(q) + (needCount(q) > 1 ? " answers." : " answer."); return; }
      var ok = C.sameSet(cur, q.a), now = Date.now();
      var attempt = { sel: cur.slice(), ok: ok, at: now };
      if (!r.first && !r.revealed) { r.first = attempt; C.recordExposure(q.c, ok ? "knew" : "missed"); }
      r.last = attempt;
      persist();
      showStudyQuestion(list, idx); renderStudySide(list, idx); focusFb();
    };
    var rev = qs("#revealBtn");
    if (rev) rev.onclick = function () { r.revealed = true; r.revealedAt = Date.now(); C.recordExposure(q.c, "revealed"); persist(); showStudyQuestion(list, idx); renderStudySide(list, idx); focusFb(); };
    var rt = qs("#retryBtn");
    if (rt) rt.onclick = function () { showStudyQuestion(list, idx, true); };
    qsa("[data-conf]", art).forEach(function (btn) {
      btn.onclick = function () {
        r.first.conf = btn.getAttribute("data-conf");
        if (r.first.conf === "guessed") C.recordExposure(q.c, "guessed", true);
        persist(); showStudyQuestion(list, idx); renderStudySide(list, idx);
      };
    });
    keyTarget = { next: function () { go(1); }, prev: function () { go(-1); }, flag: function () { qs("#flagBtn").click(); } };
  }
  function focusFb() { var f = qs("#feedback"); if (f) f.focus(); }

  function renderStudySide(list, idx) {
    var side = qs("#side"); if (!side) return;
    var scored = 0, correct = 0, revealed = 0;
    list.forEach(function (q) { var r = S().q[q.id]; if (r && r.first) { scored++; if (r.first.ok) correct++; } else if (r && r.revealed) revealed++; });
    var h = [];
    h.push("<h3>This set</h3><progress max=\"" + list.length + "\" value=\"" + scored + "\"></progress>");
    h.push('<p class="stat">First attempts: <strong>' + scored + "</strong> of " + list.length + "<br>Correct first time: <strong>" + correct + "</strong>" + (scored ? " (" + Math.round(correct * 100 / scored) + "%)" : "") + "<br>Revealed, not scored: " + revealed + "</p>");
    h.push('<div class="map" role="list" aria-label="Question map">');
    list.forEach(function (q, i) {
      var r = S().q[q.id] || {};
      h.push('<button type="button" role="listitem" data-i="' + i + '" data-s="' + qState(q.id) + '"' + (i === idx ? ' aria-current="true"' : "") + (r.flag ? ' class="flagged"' : "") +
        ' aria-label="Question ' + (i + 1) + (qState(q.id) ? ", " + qState(q.id) : "") + (r.flag ? ", flagged" : "") + '">' + (i + 1) + "</button>");
    });
    h.push("</div><p class=\"quiet\">Green: correct first try · red: missed · grey: revealed · dot: flagged.</p>");
    var cs = C.cardStats();
    h.push('<p class="stat">Concepts seen: ' + cs.seen + " of " + cs.total + "<br>Applied correctly later: " + cs.applied + "<br>Due for review: " + cs.due + "</p>");
    side.innerHTML = h.join("");
    qsa(".map button", side).forEach(function (b) {
      b.onclick = function () { var i = +b.getAttribute("data-i"); S().ui.study.id = list[i].id; persist(); showStudyQuestion(list, i); renderStudySide(list, i); };
    });
    updateBadge();
  }

  /* ---------- MOCK EXAM ---------- */
  function mockAllocation() {
    var mids = AI200.domains.map(function (d) { return (d.min + d.max) / 2; });
    var tot = mids.reduce(function (a, b) { return a + b; }, 0);
    var raw = mids.map(function (m) { return m / tot * MOCK_SIZE; });
    var alloc = raw.map(Math.floor), left = MOCK_SIZE - alloc.reduce(function (a, b) { return a + b; }, 0);
    var rem = raw.map(function (r, i) { return { i: i, r: r - Math.floor(r) + Math.random() * 1e-6 }; }).sort(function (a, b) { return b.r - a.r; });
    for (var k = 0; k < left; k++) alloc[rem[k].i]++;
    return alloc;
  }
  function buildMock() {
    var alloc = mockAllocation(), rand = Math.random, ids = [];
    AI200.domains.forEach(function (d, di) {
      var pool = AI200.questions.filter(function (q) { return C.skills[q.sk].domain.id === d.id; });
      // round-robin across objectives so each domain sample spreads over its skills
      var bySkill = {};
      C.shuffle(pool, rand).forEach(function (q) { (bySkill[q.sk] = bySkill[q.sk] || []).push(q); });
      var keys = C.shuffle(Object.keys(bySkill), rand), picked = [];
      while (picked.length < alloc[di]) {
        var moved = false;
        for (var i = 0; i < keys.length && picked.length < alloc[di]; i++) { var b = bySkill[keys[i]]; if (b.length) { picked.push(b.shift().id); moved = true; } }
        if (!moved) break;
      }
      ids = ids.concat(picked);
    });
    ids = C.shuffle(ids, rand);
    return { ids: ids, ans: {}, flags: {}, idx: 0, start: Date.now(), alloc: alloc };
  }

  function renderMock() {
    var m = S().mock;
    if (m.active && m.active.submitted) return renderMockResults(m.active);
    if (m.active) return renderMockRun();
    var alloc = mockAllocation();
    var h = ['<div class="panel"><h2>Mixed mock exam</h2>'];
    h.push('<p style="margin-top:8px">40 questions drawn without duplicates. Domain counts follow the midpoints of the published weights, so each mock has about:</p><table style="margin:10px 0"><tr><th>Domain</th><th>Published weight</th><th>Questions</th></tr>');
    AI200.domains.forEach(function (d, i) { h.push("<tr><td>" + d.id + " " + esc(d.name) + "</td><td>" + d.min + "–" + d.max + "%</td><td>" + alloc[i] + (i === 0 || i > 1 ? " (±1)" : "") + "</td></tr>"); });
    h.push("</table>");
    h.push('<p class="note">Answer keys, hints, explanations and the tutor prompt stay hidden until you submit. You can change answers and flag questions before submitting. The real exam allows 120 minutes and reports a scaled score (700 to pass). This mock reports only a practice percentage.</p>');
    h.push('<div class="actions"><button type="button" class="primary" id="startMock">Start a new mock exam</button></div>');
    if (m.history.length) {
      h.push("<h3 style=\"margin-top:20px\">Previous mocks</h3><table><tr><th>Date</th><th>Practice result</th>" + AI200.domains.map(function (d) { return "<th>" + d.id + "</th>"; }).join("") + "</tr>");
      m.history.slice().reverse().forEach(function (x) {
        h.push("<tr><td>" + new Date(x.at).toLocaleString() + "</td><td>" + x.correct + "/" + x.total + "</td>" + AI200.domains.map(function (d) { var b = x.byDomain[d.id] || { c: 0, n: 0 }; return "<td>" + b.c + "/" + b.n + "</td>"; }).join("") + "</tr>");
      });
      h.push("</table>");
    }
    h.push("</div>");
    view.innerHTML = h.join("");
    qs("#startMock").onclick = function () { S().mock.active = buildMock(); persist(); renderMock(); };
  }

  var timerHandle = null;
  function renderMockRun() {
    var m = S().mock.active, q = C.qById[m.ids[m.idx]];
    if (!q) { m.idx = 0; q = C.qById[m.ids[0]]; }
    view.innerHTML = '<div class="layout"><article id="qArticle"></article><aside id="side"></aside></div>';
    var art = qs("#qArticle");
    var sel = m.ans[q.id] || [];
    var flagged = !!m.flags[q.id];
    renderQuestion(art, q, {
      sel: sel, locked: false, feedback: false,
      headRight: '<span class="meta">Mock ' + (m.idx + 1) + " of " + m.ids.length + '</span> <button type="button" class="small flag" id="flagBtn" aria-pressed="' + flagged + '">' + (flagged ? "Flagged" : "Flag for review") + "</button>",
      onChange: function (s) { if (s.length) m.ans[q.id] = s; else delete m.ans[q.id]; persist(); renderMockSide(); }
    });
    qs("#qactions", art).innerHTML = '<button type="button" id="prevBtn"' + (m.idx === 0 ? " disabled" : "") + '>Previous</button><button type="button" class="primary" id="nextBtn"' + (m.idx >= m.ids.length - 1 ? " disabled" : "") + '>Next</button><span style="flex:1"></span><button type="button" id="submitBtn">Submit exam…</button>';
    qs("#qmsg", art).textContent = q.t === "multi" ? "Select exactly " + q.a.length + " answers. Partial selections score as incorrect." : "";
    qs("#flagBtn").onclick = function () { m.flags[q.id] = !m.flags[q.id]; persist(); renderMockRun(); };
    qs("#prevBtn").onclick = function () { mgo(-1); };
    qs("#nextBtn").onclick = function () { mgo(1); };
    qs("#submitBtn").onclick = submitMock;
    renderMockSide();
    keyTarget = { next: function () { mgo(1); }, prev: function () { mgo(-1); }, flag: function () { qs("#flagBtn").click(); } };
  }
  function mgo(d) { var m = S().mock.active; var n = m.idx + d; if (n < 0 || n >= m.ids.length) return; m.idx = n; persist(); renderMockRun(); qs("#qArticle").scrollIntoView({ block: "start" }); }
  function renderMockSide() {
    var m = S().mock.active, side = qs("#side"); if (!side) return;
    var answered = m.ids.filter(function (id) { return m.ans[id] && m.ans[id].length; }).length;
    var flagged = m.ids.filter(function (id) { return m.flags[id]; }).length;
    var h = ["<h3>Mock exam</h3><progress max=\"" + m.ids.length + "\" value=\"" + answered + "\"></progress>"];
    h.push('<p class="stat">Answered: <strong>' + answered + "</strong> of " + m.ids.length + "<br>Flagged: " + flagged + '<br>Elapsed: <span id="elapsed"></span> <span class="quiet">(exam: 120 min)</span></p>');
    h.push('<div class="map" role="list" aria-label="Mock question map">');
    m.ids.forEach(function (id, i) {
      var a = m.ans[id] && m.ans[id].length;
      h.push('<button type="button" role="listitem" data-i="' + i + '"' + (a ? ' data-s="answered"' : "") + (i === m.idx ? ' aria-current="true"' : "") + (m.flags[id] ? ' class="flagged"' : "") +
        ' aria-label="Question ' + (i + 1) + (a ? ", answered" : ", unanswered") + (m.flags[id] ? ", flagged" : "") + '">' + (i + 1) + "</button>");
    });
    h.push('</div><p class="quiet">Blue: answered · dot: flagged. No correctness is shown until you submit.</p><div class="actions"><button type="button" class="small" id="abandon">Abandon this mock</button></div>');
    side.innerHTML = h.join("");
    qsa(".map button", side).forEach(function (b) { b.onclick = function () { m.idx = +b.getAttribute("data-i"); persist(); renderMockRun(); }; });
    qs("#abandon").onclick = function () { if (confirm("Abandon this mock exam? Its answers will be discarded.")) { S().mock.active = null; persist(); renderMock(); } };
    tick();
  }
  function tick() {
    clearInterval(timerHandle);
    function up() {
      var el = qs("#elapsed"), m = S().mock.active; if (!el || !m) { clearInterval(timerHandle); return; }
      var s = Math.floor((Date.now() - m.start) / 1000); el.textContent = Math.floor(s / 60) + " min " + (s % 60) + " s";
    }
    up(); timerHandle = setInterval(up, 1000);
  }
  function submitMock() {
    var m = S().mock.active;
    var un = m.ids.filter(function (id) { return !(m.ans[id] && m.ans[id].length); }).length;
    var fl = m.ids.filter(function (id) { return m.flags[id]; }).length;
    var txt = "Submit the mock exam?" + (un ? "\n" + un + " unanswered question(s) will score as incorrect." : "") + (fl ? "\n" + fl + " question(s) are still flagged." : "");
    if (!confirm(txt)) return;
    var byDomain = {}, correct = 0;
    m.result = {};
    m.ids.forEach(function (id) {
      var q = C.qById[id], d = C.skills[q.sk].domain.id, a = m.ans[id] || [];
      var ok = a.length === q.a.length && C.sameSet(a, q.a);
      m.result[id] = ok; if (ok) correct++;
      byDomain[d] = byDomain[d] || { c: 0, n: 0 }; byDomain[d].n++; if (ok) byDomain[d].c++;
      if (!ok) C.recordExposure(q.c, "missed");
    });
    m.submitted = true; m.end = Date.now();
    S().mock.history.push({ at: m.end, total: m.ids.length, correct: correct, byDomain: byDomain, mins: Math.round((m.end - m.start) / 60000) });
    persist(); renderMock();
  }
  function renderMockResults(m, reviewId) {
    clearInterval(timerHandle);
    if (reviewId) return renderMockReview(m, reviewId);
    var correct = 0, byDomain = {};
    m.ids.forEach(function (id) { var q = C.qById[id], d = C.skills[q.sk].domain.id; byDomain[d] = byDomain[d] || { c: 0, n: 0 }; byDomain[d].n++; if (m.result[id]) { byDomain[d].c++; correct++; } });
    var h = ['<div class="panel"><h2>Mock exam results</h2>'];
    h.push('<p class="verdict" style="margin-top:8px">Practice result: ' + correct + " of " + m.ids.length + " correct (" + Math.round(correct * 100 / m.ids.length) + "%)</p>");
    h.push('<p class="note" style="margin-top:8px">This is a raw practice percentage, not a Microsoft scaled score. Microsoft scores the real exam on a scale where 700 passes; a percentage here does not convert to that scale. Use the domain breakdown to decide what to study next.</p>');
    h.push('<table style="margin-top:12px"><tr><th>Domain</th><th>Weight</th><th>Correct</th><th style="width:30%">Share</th></tr>');
    AI200.domains.forEach(function (d) {
      var b = byDomain[d.id] || { c: 0, n: 0 }, p = b.n ? Math.round(b.c * 100 / b.n) : 0;
      h.push("<tr><td>" + d.id + " " + esc(d.name) + "</td><td>" + d.min + "–" + d.max + "%</td><td>" + b.c + " / " + b.n + "</td><td><div class=\"bar\" role=\"img\" aria-label=\"" + p + " percent\"><span style=\"width:" + p + "%\"></span></div></td></tr>");
    });
    h.push("</table><p class=\"quiet\" style=\"margin-top:8px\">Time used: " + Math.round((m.end - m.start) / 60000) + " minutes. Missed concepts were added to Review today.</p>");
    h.push('<h3 style="margin-top:18px">Review each question</h3><table><tr><th>#</th><th>Result</th><th>Objective</th><th></th></tr>');
    m.ids.forEach(function (id, i) {
      var q = C.qById[id];
      h.push("<tr><td>" + (i + 1) + "</td><td class=\"" + (m.result[id] ? "right" : "wrong") + "\">" + (m.result[id] ? "Correct" : (m.ans[id] ? "Incorrect" : "Unanswered")) + (m.flags[id] ? " · flagged" : "") + "</td><td>" + esc(q.sk + " " + C.skills[q.sk].name) + '</td><td><button type="button" class="small" data-rev="' + id + '">Review</button></td></tr>');
    });
    h.push('</table><div class="actions"><button type="button" class="primary" id="newMock">Start another mock</button></div></div>');
    view.innerHTML = h.join("");
    qsa("[data-rev]").forEach(function (b) { b.onclick = function () { renderMockReview(m, b.getAttribute("data-rev")); }; });
    qs("#newMock").onclick = function () { S().mock.active = buildMock(); persist(); renderMock(); };
  }
  function renderMockReview(m, id) {
    var i = m.ids.indexOf(id), q = C.qById[id], sel = m.ans[id] || [];
    view.innerHTML = '<div class="layout"><article id="qArticle"></article><aside id="side" class="panel"></aside></div>';
    var art = qs("#qArticle");
    renderQuestion(art, q, {
      sel: sel, locked: true, feedback: true,
      verdictHtml: '<p class="verdict ' + (m.result[id] ? "right" : "wrong") + '">' + (m.result[id] ? "Correct in the mock." : sel.length ? "Incorrect in the mock." : "Unanswered in the mock.") + "</p>",
      headRight: '<span class="meta">Mock review ' + (i + 1) + " of " + m.ids.length + "</span>"
    });
    qs("#qactions", art).innerHTML = '<button type="button" id="backBtn">Back to results</button><button type="button" id="tutorBtn">Copy tutor prompt</button><span style="flex:1"></span><button type="button" id="prevBtn"' + (i === 0 ? " disabled" : "") + '>Previous</button><button type="button" id="nextBtn"' + (i >= m.ids.length - 1 ? " disabled" : "") + ">Next</button>";
    qs("#backBtn").onclick = function () { renderMockResults(m); };
    qs("#tutorBtn").onclick = function () { copyTutor(q, { mine: sel, keySeen: true }, art); };
    qs("#prevBtn").onclick = function () { renderMockReview(m, m.ids[i - 1]); };
    qs("#nextBtn").onclick = function () { renderMockReview(m, m.ids[i + 1]); };
    qs("#side").innerHTML = '<p class="quiet">Mock answers are kept separately from your Study first attempts.</p>';
    keyTarget = { next: function () { if (m.ids[i + 1]) renderMockReview(m, m.ids[i + 1]); }, prev: function () { if (i > 0) renderMockReview(m, m.ids[i - 1]); } };
  }

  /* ---------- REVIEW TODAY ---------- */
  function todayKey() { var d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
  function buildDaily(addNew) {
    var due = C.dueCards().slice(0, 5).map(function (c) { return c.id; });
    if (addNew && due.length < 5) {
      var unseen = AI200.cards.filter(function (c) { var s = S().cards[c.id]; return !s || !s.exp; });
      // spread new concepts across domains
      var byD = {}; unseen.forEach(function (c) { var d = C.skills[c.sk].domain.id; (byD[d] = byD[d] || []).push(c.id); });
      var ds = Object.keys(byD).sort();
      while (due.length < 5 && ds.some(function (d) { return byD[d].length; })) ds.forEach(function (d) { if (due.length < 5 && byD[d].length) due.push(byD[d].shift()); });
    }
    S().daily = { date: todayKey(), queue: due, idx: 0, step: "predict", res: {} };
    persist();
  }
  function pickSource(card) {
    var cs = C.cardState(card.id), used = cs.used || [];
    var fresh = C.questionsForCard(card.id).filter(function (q) { var r = S().q[q.id]; return !(r && (r.first || r.revealed)); }).map(function (q) { return q.id; });
    var cands = ["tr:" + card.id].concat(fresh);
    for (var i = 0; i < cands.length; i++) if (used.indexOf(cands[i]) < 0) return cands[i];
    return "tr:" + card.id;
  }
  function transferQuestion(card) {
    var t = card.tr;
    return { id: "tr:" + card.id, sk: card.sk, t: "single", s: t.s, ask: t.ask, o: t.o.map(function (x) { return [x, ""]; }), a: [t.a], k: t.k || [], clue: t.why, does: card.rule, src: [card.src], c: card.id, isTransfer: true };
  }
  function renderReview() {
    var d = S().daily;
    if (!d || d.date !== todayKey()) { buildDaily(false); d = S().daily; }
    var h = [];
    if (!d.queue.length) {
      var st = C.cardStats();
      h.push('<div class="panel"><h2>Review today</h2><p style="margin-top:8px">Nothing is due right now.</p>');
      h.push('<p class="quiet" style="margin-top:6px">Concepts enter this queue when you answer or reveal a Study question, miss a mock question, or add new concepts here. Missed and guessed concepts return after one or two days. Concepts you knew return later each time.</p>');
      h.push('<p class="stat">Concepts seen: ' + st.seen + " of " + st.total + " · Applied correctly later: " + st.applied + "</p>");
      h.push('<div class="actions"><button type="button" class="primary" id="addNew">Add up to 5 new concepts</button></div></div>');
      view.innerHTML = h.join("");
      qs("#addNew").onclick = function () { buildDaily(true); if (!S().daily.queue.length) alert("You have seen every concept. Nothing new to add."); renderReview(); };
      return;
    }
    if (d.idx >= d.queue.length) return renderReviewDone(d);
    var card = C.cardById[d.queue[d.idx]];
    if (!d.src || d.srcFor !== card.id) { d.src = pickSource(card); d.srcFor = card.id; d.step = "predict"; d.sel = []; persist(); }
    var q = d.src.indexOf("tr:") === 0 ? transferQuestion(card) : C.qById[d.src];
    view.innerHTML = '<div class="layout"><article id="qArticle"></article><aside id="side"></aside></div>';
    var art = qs("#qArticle"), side = qs("#side");
    side.innerHTML = "<h3>Review today</h3><p class=\"stat\">Card " + (d.idx + 1) + " of " + d.queue.length + "</p><p class=\"quiet\" style=\"margin-top:8px\">Step 1: predict the rule from the scenario alone. Step 2: choose. Step 3: rate honestly. <strong>Knew it</strong> spaces the card out. <strong>Guessed</strong> or a miss brings it back in 1–2 days.</p>" + statsHtml();
    if (d.step === "predict") {
      var cs = caseText(q);
      art.innerHTML = '<div class="tag">' + esc(C.skills[card.sk].domain.short) + " · " + esc(card.sk) + '</div><h2 style="margin-top:4px">Fresh scenario</h2>' +
        (cs ? '<details class="case" open><summary>Case study: ' + esc(cs.title) + '</summary><div class="exhibit">' + cs.body.map(function (l) { return "<p>" + fmt(l) + "</p>"; }).join("") + "</div></details>" : "") +
        '<p class="scenario">' + multiline(fmt(q.s)) + '</p><p class="ask">' + fmt(q.ask) + '</p>' +
        '<label for="predict"><strong>Before you see the options:</strong> what would you do, and which words in the scenario decide it?</label><textarea id="predict" rows="3" placeholder="Type your prediction (optional, kept only on this screen)"></textarea>' +
        '<div class="actions"><button type="button" class="primary" id="showOpts">Show options</button></div>';
      qs("#showOpts").onclick = function () { d.pred = qs("#predict").value; d.step = "answer"; persist(); renderReview(); };
      qs("#predict").focus();
      return;
    }
    if (d.step === "answer") {
      var cur = d.sel || [];
      renderQuestion(art, q, { sel: cur, locked: false, feedback: false, headRight: '<span class="meta">Review ' + (d.idx + 1) + " of " + d.queue.length + "</span>", onChange: function (s) { cur = s; } });
      if (d.pred) qs(".ask", art).insertAdjacentHTML("afterend", '<p class="quiet">Your prediction: ' + esc(d.pred) + "</p>");
      qs("#qactions", art).innerHTML = '<button type="button" class="primary" id="checkBtn">Check</button>';
      qs("#checkBtn").onclick = function () {
        if (cur.length !== needCount(q)) { qs("#qmsg", art).textContent = "Select exactly " + needCount(q) + (needCount(q) > 1 ? " answers." : " answer."); return; }
        d.sel = cur; d.ok = C.sameSet(cur, q.a); d.step = "rate";
        if (!q.isTransfer) { var r = qrec(q.id); if (!r.first && !r.revealed) r.first = { sel: cur.slice(), ok: d.ok, at: Date.now(), viaReview: true }; r.last = { sel: cur.slice(), ok: d.ok, at: Date.now() }; }
        persist(); renderReview(); focusFb();
      };
      return;
    }
    // rate step
    var ok = d.ok;
    var back = '<div class="cardback"><div class="tag">Concept card</div><h3>' + esc(card.title) + "</h3><dl><dt>Rule</dt><dd>" + fmt(card.rule) + "</dd><dt>Example</dt><dd>" + fmt(card.ex) + "</dd><dt>Contrast</dt><dd>" + fmt(card.vs) + '</dd><dt>Verify</dt><dd><a href="' + esc(card.src[1]) + '" target="_blank" rel="noopener">' + esc(card.src[0]) + "</a></dd></dl></div>";
    var rate = ok ? '<div class="conf"><p><strong>Correct. Did you know it, or guess?</strong></p><div class="actions"><button type="button" class="primary" data-rate="knew">I knew it</button><button type="button" data-rate="guessed">I guessed</button></div></div>'
      : '<div class="conf"><p><strong>Not this time.</strong> This concept comes back tomorrow with a scenario you have not seen, if one is available.</p><div class="actions"><button type="button" class="primary" data-rate="missed">Continue</button></div></div>';
    var verdict = '<p class="verdict ' + (ok ? "right" : "wrong") + '">' + (ok ? "Correct." : "Not correct.") + "</p>";
    if (q.isTransfer) {
      renderQuestion(art, q, { sel: d.sel, locked: true, feedback: false, headRight: '<span class="meta">Review ' + (d.idx + 1) + " of " + d.queue.length + "</span>" });
      qsa(".option", art).forEach(function (lab) { var v = +qs("input", lab).value; if (q.a.indexOf(v) >= 0) lab.classList.add("is-correct"); else if (d.sel.indexOf(v) >= 0) lab.classList.add("is-wrong"); });
      art.insertAdjacentHTML("beforeend", '<section class="review" id="feedback" tabindex="-1">' + verdict + "<h4>Why</h4><p>" + fmt(card.tr.why) + "</p>" + back + rate + "</section>");
    } else {
      renderQuestion(art, q, { sel: d.sel, locked: true, feedback: true, verdictHtml: verdict, extra: back + rate, headRight: '<span class="meta">Review ' + (d.idx + 1) + " of " + d.queue.length + "</span>" });
    }
    qs("#qactions", art).innerHTML = '<button type="button" id="tutorBtn">Copy tutor prompt</button>';
    qs("#tutorBtn").onclick = function () { copyTutor(q, { mine: d.sel, keySeen: true }, art); };
    qsa("[data-rate]", art).forEach(function (b) {
      b.onclick = function () {
        var r = b.getAttribute("data-rate");
        C.recordTransfer(card.id, ok, r === "missed" ? null : r, d.src);
        d.res[card.id] = { ok: ok, conf: r };
        d.idx++; d.step = "predict"; d.src = null; d.sel = []; d.pred = "";
        persist(); renderReview(); view.focus();
      };
    });
  }
  function statsHtml() { var st = C.cardStats(); return '<p class="stat">Concepts seen (explanation shown): ' + st.seen + "<br>Applied correctly later (fresh scenario, knew it): " + st.applied + "</p>"; }
  function renderReviewDone(d) {
    var h = ['<div class="panel"><h2>Today\'s review is done</h2><table style="margin-top:10px"><tr><th>Concept</th><th>Result</th><th>Next review</th></tr>'];
    d.queue.forEach(function (id) {
      var r = d.res[id] || {}, c = S().cards[id] || {};
      h.push("<tr><td><a href=\"flashcards/#" + esc(id) + "\">" + esc(C.cardById[id].title) + "</a></td><td>" + (r.ok ? (r.conf === "knew" ? "Knew it" : "Guessed") : "Missed") + "</td><td>" + (c.due ? new Date(c.due).toLocaleDateString() : "") + "</td></tr>");
    });
    h.push("</table>" + statsHtml() + '<div class="actions"><button type="button" id="more">Add up to 5 new concepts</button></div></div>');
    view.innerHTML = h.join("");
    qs("#more").onclick = function () { buildDaily(true); renderReview(); };
  }

  /* ---------- PROGRESS ---------- */
  function renderProgress() {
    var h = ['<div class="panel"><h2>Progress by objective</h2><p class="quiet" style="margin-top:4px">Based on first scored attempts in Study mode and Review. Revealed questions are not scored.</p><table style="margin-top:10px"><tr><th>Objective</th><th>Questions</th><th>First attempts</th><th>Correct</th></tr>'];
    AI200.domains.forEach(function (d) {
      var dn = 0, da = 0, dc = 0, rows = [];
      d.objectives.forEach(function (o) { o.skills.forEach(function (s) {
        var qsx = AI200.questions.filter(function (q) { return q.sk === s.id; }), a = 0, c = 0;
        qsx.forEach(function (q) { var r = S().q[q.id]; if (r && r.first) { a++; if (r.first.ok) c++; } });
        dn += qsx.length; da += a; dc += c;
        rows.push("<tr><td>&nbsp;&nbsp;" + s.id + " " + esc(s.name) + "</td><td>" + qsx.length + "</td><td>" + a + "</td><td>" + c + "</td></tr>");
      }); });
      h.push("<tr><th>" + d.id + " " + esc(d.name) + " (" + d.min + "–" + d.max + "%)</th><th>" + dn + "</th><th>" + da + "</th><th>" + dc + (da ? " (" + Math.round(dc * 100 / da) + "%)" : "") + "</th></tr>" + rows.join(""));
    });
    h.push("</table></div>");
    var st = C.cardStats();
    h.push('<div class="panel"><h2>Concepts</h2><p style="margin-top:6px">Seen the explanation: <strong>' + st.seen + "</strong> of " + st.total + " · Applied correctly on a later day: <strong>" + st.applied + "</strong> · Due now: " + st.due + "</p></div>");
    h.push('<div class="panel"><h2>Back up or reset</h2><p class="quiet" style="margin-top:4px">Progress lives in this browser only. Question and card IDs are stable, so a backup still applies after wording updates.</p><div class="actions"><button type="button" id="exportBtn">Export progress</button><label class="quiet" style="display:inline-flex;gap:6px;align-items:center">Import <input type="file" id="importFile" accept="application/json"></label><button type="button" id="resetBtn">Reset all progress…</button></div><p class="quiet" id="pmsg" role="status"></p></div>');
    view.innerHTML = h.join("");
    qs("#exportBtn").onclick = function () {
      var blob = new Blob([JSON.stringify(S(), null, 1)], { type: "application/json" }), a = document.createElement("a");
      a.href = URL.createObjectURL(blob); a.download = "ai200-progress.json"; a.click();
    };
    qs("#importFile").onchange = function () {
      var f = this.files[0]; if (!f) return; var rd = new FileReader();
      rd.onload = function () { try { var s = JSON.parse(rd.result); if (!s || s.v !== 1) throw 0; localStorage.setItem("ai200-prep.v1", JSON.stringify(s)); location.reload(); } catch (e) { qs("#pmsg").textContent = "That file is not an AI-200 progress backup."; } };
      rd.readAsText(f);
    };
    qs("#resetBtn").onclick = function () { if (confirm("Erase all saved answers, mock history and review schedule in this browser?")) { C.reset(); location.reload(); } };
  }

  /* ---------- shell ---------- */
  var keyTarget = null;
  function updateBadge() { var n = C.dueCards().length, b = document.getElementById("dueBadge"); b.hidden = !n; b.textContent = n; b.setAttribute("aria-label", n + " due"); }
  function setMode(m) {
    mode = m; keyTarget = null; clearInterval(timerHandle);
    qsa("[data-mode]").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-mode") === m); });
    S().ui.mode = m; persist();
    if (m === "study") renderStudy(); else if (m === "mock") renderMock(); else if (m === "review") renderReview(); else renderProgress();
    updateBadge();
    if (location.hash !== "#" + m) history.replaceState(null, "", "#" + m);
  }
  qsa("[data-mode]").forEach(function (b) { b.onclick = function () { setMode(b.getAttribute("data-mode")); view.focus(); }; });
  document.addEventListener("keydown", function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var t = e.target.tagName; if (t === "TEXTAREA" || t === "INPUT" && e.target.type !== "radio" && e.target.type !== "checkbox" || t === "SELECT") return;
    if (/^[1-8]$/.test(e.key)) { var inp = qsa('input[name="opt"]')[+e.key - 1]; if (inp && !inp.disabled) { inp.click(); inp.focus(); e.preventDefault(); } return; }
    if (!keyTarget) return;
    if (e.key === "n" && keyTarget.next) keyTarget.next();
    else if (e.key === "p" && keyTarget.prev) keyTarget.prev();
    else if (e.key === "f" && keyTarget.flag) keyTarget.flag();
  });
  window.addEventListener("hashchange", function () {
    var h = (location.hash || "").slice(1);
    if (["study", "mock", "review", "progress"].indexOf(h) >= 0 && h !== mode) setMode(h);
  });
  notice();
  var start = (location.hash || "").slice(1);
  setMode(["study", "mock", "review", "progress"].indexOf(start) >= 0 ? start : (S().ui.mode || "study"));
  window.__ai200 = { tutorPrompt: tutorPrompt, buildMock: buildMock, mockAllocation: mockAllocation };
})();
