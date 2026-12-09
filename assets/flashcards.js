/* Flashcard library: search, filter, deep links (#card-id), status from saved progress. */
(function () {
  "use strict";
  var C = window.Core, esc = C.esc, fmt = C.fmt;
  function $(s) { return document.querySelector(s); }
  var fd = $("#fd"), fs = $("#fs"), fst = $("#fst"), q = $("#q"), host = $("#cards");

  AI200.domains.forEach(function (d) {
    fd.insertAdjacentHTML("beforeend", '<option value="' + d.id + '">' + d.id + " " + esc(d.name) + "</option>");
  });
  function fillSkills() {
    fs.innerHTML = '<option value="">All objectives</option>';
    AI200.domains.forEach(function (d) {
      if (fd.value && d.id !== fd.value) return;
      d.objectives.forEach(function (o) {
        var g = '<optgroup label="' + esc(o.id + " " + o.name) + '">';
        o.skills.forEach(function (s) {
          var n = AI200.cards.filter(function (c) { return c.sk === s.id; }).length;
          g += '<option value="' + s.id + '">' + s.id + " " + esc(s.name) + " (" + n + ")</option>";
        });
        fs.insertAdjacentHTML("beforeend", g + "</optgroup>");
      });
    });
  }

  function status(id) {
    var c = C.state().cards[id] || {};
    return { seen: !!c.exp, applied: c.applied || 0, due: !!(c.due && c.due <= Date.now()) };
  }
  function text(c) {
    return [c.id, c.title, c.rule, c.ex, c.vs, c.sk, C.skills[c.sk].name].join(" ").toLowerCase();
  }

  function cardHtml(c) {
    var st = status(c.id), qs = C.questionsForCard(c.id);
    var badges = (st.applied ? '<span class="tag right">Applied ×' + st.applied + "</span> " : st.seen ? '<span class="tag">Seen</span> ' : '<span class="tag">New</span> ') + (st.due ? '<span class="tag wrong">Due</span>' : "");
    var links = qs.map(function (x) { return '<a href="../#study" data-open="' + x.id + '">' + esc(x.id) + "</a>"; }).join(", ");
    return '<article class="fc" id="' + c.id + '" aria-labelledby="h-' + c.id + '">' +
      '<div class="quiet">' + esc(c.sk + " " + C.skills[c.sk].name) + " " + badges + "</div>" +
      '<h2 id="h-' + c.id + '">' + esc(c.title) + "</h2>" +
      "<p>" + fmt(c.rule) + "</p>" +
      "<details" + (location.hash === "#" + c.id ? " open" : "") + "><summary>Example, contrast, source</summary><dl>" +
      "<dt>Example</dt><dd>" + fmt(c.ex) + "</dd>" +
      "<dt>Don't confuse with</dt><dd>" + fmt(c.vs) + "</dd>" +
      '<dt>Verify</dt><dd><a href="' + esc(c.src[1]) + '" target="_blank" rel="noopener">' + esc(c.src[0]) + "</a></dd>" +
      "<dt>Practice questions</dt><dd>" + (links || "None") + "</dd></dl></details></article>";
  }

  function render() {
    var term = q.value.trim().toLowerCase(), d = fd.value, sk = fs.value, f = fst.value;
    var list = AI200.cards.filter(function (c) {
      if (d && C.domainOf[c.sk].id !== d) return false;
      if (sk && c.sk !== sk) return false;
      if (term && term.split(/\s+/).some(function (t) { return text(c).indexOf(t) < 0; })) return false;
      if (f) {
        var st = status(c.id);
        if (f === "new" && st.seen) return false;
        if (f === "seen" && !st.seen) return false;
        if (f === "applied" && !st.applied) return false;
        if (f === "due" && !st.due) return false;
      }
      return true;
    });
    host.innerHTML = list.length ? list.map(cardHtml).join("") : '<p class="quiet">No cards match. Clear the search or filters.</p>';
    $("#count").textContent = list.length + " of " + AI200.cards.length + " cards";
  }

  function summary() {
    var s = C.cardStats();
    $("#summary").textContent = s.total + " concepts · " + s.seen + " seen · " + s.applied + " applied correctly in a later review · " + s.due + " due today";
  }

  host.addEventListener("click", function (e) {
    var a = e.target.closest("a[data-open]");
    if (!a) return;
    var qq = C.qById[a.getAttribute("data-open")];
    C.state().ui.study = { d: C.domainOf[qq.sk].id, sk: qq.sk, st: "all", id: qq.id };
    C.save();
  });
  function jump() {
    var id = location.hash.slice(1), el = id && document.getElementById(id);
    if (!el) {
      if (id && C.cardById[id]) { q.value = ""; fd.value = ""; fillSkills(); fs.value = ""; fst.value = ""; render(); el = document.getElementById(id); }
      if (!el) return;
    }
    var det = el.querySelector("details"); if (det) det.open = true;
    el.scrollIntoView({ block: "start" }); el.setAttribute("tabindex", "-1"); el.focus({ preventScroll: true });
  }
  fd.onchange = function () { fillSkills(); render(); };
  fs.onchange = fst.onchange = render;
  q.oninput = render;
  $("#expandAll").onclick = function () { host.querySelectorAll("details").forEach(function (x) { x.open = true; }); };
  $("#collapseAll").onclick = function () { host.querySelectorAll("details").forEach(function (x) { x.open = false; }); };
  window.addEventListener("hashchange", jump);

  fillSkills(); render(); summary(); jump();
})();
