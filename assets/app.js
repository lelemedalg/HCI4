/* Funds TOgether — interazioni. Nessun server: tutto resta nel browser (localStorage / sessionStorage). */
(function () {
  "use strict";
  var FT = window.FT;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var page = document.body.getAttribute("data-page");

  /* ---------- memoria: localStorage con ripiego su window.name (utile con file:// in alcuni browser) ---------- */
  var mem = {};
  try { if (window.name.indexOf("FTSTORE:") === 0) mem = JSON.parse(window.name.slice(8)) || {}; } catch (e) { mem = {}; }
  var store = {
    get: function (k) {
      try { var v = window.localStorage.getItem("ft_" + k); if (v !== null) return JSON.parse(v); } catch (e) {}
      return mem.hasOwnProperty(k) ? mem[k] : null;
    },
    set: function (k, v) {
      mem[k] = v;
      try { window.name = "FTSTORE:" + JSON.stringify(mem); } catch (e) {}
      try { window.localStorage.setItem("ft_" + k, JSON.stringify(v)); } catch (e) {}
    },
    del: function (k) {
      delete mem[k];
      try { window.name = "FTSTORE:" + JSON.stringify(mem); } catch (e) {}
      try { window.localStorage.removeItem("ft_" + k); } catch (e) {}
    },
  };

  /* ---------- lingua ---------- */
  var lang = "it";
  var listeners = [];
  function L(it, en) { return lang === "en" ? en : it; }
  function onLang(fn) { listeners.push(fn); }
  function applyLang(l, silent) {
    lang = l === "en" ? "en" : "it";
    document.documentElement.lang = lang;
    $$("[data-en]").forEach(function (el) {
      if (el.getAttribute("data-it-html") === null) el.setAttribute("data-it-html", el.innerHTML);
      el.innerHTML = lang === "en" ? el.getAttribute("data-en") : el.getAttribute("data-it-html");
    });
    $$("*").forEach(function (el) {
      Array.prototype.slice.call(el.attributes).forEach(function (a) {
        if (a.name.indexOf("data-en-") !== 0) return;
        var n = a.name.slice(8);
        if (el.getAttribute("data-it-" + n) === null) el.setAttribute("data-it-" + n, el.getAttribute(n) || "");
        el.setAttribute(n, lang === "en" ? a.value : el.getAttribute("data-it-" + n));
      });
    });
    $$("[data-lang]").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-lang") === lang ? "true" : "false"); });
    var te = document.body.getAttribute("data-title-en");
    if (te) {
      if (!document.body.getAttribute("data-title-it")) document.body.setAttribute("data-title-it", document.title);
      document.title = lang === "en" ? te : document.body.getAttribute("data-title-it");
    }
    if (!silent) store.set("lang", lang);
    $$(".error-msg[data-k]").forEach(function (e) { e.textContent = X(e.getAttribute("data-k")); });
    listeners.forEach(function (fn) { try { fn(); } catch (e) { if (window.console) console.error(e); } });
  }
  function initLang() {
    var m = /[?&]lang=(it|en)/.exec(location.search);
    var l = m ? m[1] : store.get("lang") || "it";
    $$("[data-lang]").forEach(function (b) { b.addEventListener("click", function () { applyLang(b.getAttribute("data-lang")); announce(L("Lingua: italiano", "Language: English")); }); });
    if (l === "en") applyLang("en", !!m && !store.get("lang")); else $$("[data-lang]").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-lang") === "it" ? "true" : "false"); });
    if (m) store.set("lang", l);
  }

  /* ---------- utilità ---------- */
  var toastTimer;
  function announce(msg) {
    var t = $("#toast"); if (!t) return;
    t.textContent = X(msg); t.classList.add("on");
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove("on"); }, 2600);
  }
  function eur(n) { return FT.eur(n, lang); }
  function dt(s) { return FT.dataLunga(s, lang); }
  function norm(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, " ").trim(); }
  function parseAmount(v) {
    var s = String(v || "").replace(/[€\s]/g, "").replace(",", ".");
    if (!/^\d+(\.\d{1,2})?$/.test(s)) return NaN;
    return parseFloat(s);
  }
  var fadeOK = true;   // la dissolvenza è solo opacità: resta anche con «riduci movimento»
  /* dissolvenza veloce in uscita; l'ingresso è l'animazione di body (CSS). Con «riduci movimento» si naviga subito. */
  function go(url) {
    if (!fadeOK) { window.location.href = url; return; }
    document.documentElement.classList.add("leaving");
    setTimeout(function () { window.location.href = url; }, 230);
  }
  window.addEventListener("pageshow", function () { document.documentElement.classList.remove("leaving"); });
  document.addEventListener("click", function (e) {
    if (!fadeOK || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest("a[href]"); if (!a) return;
    if ((a.target && a.target !== "_self") || a.hasAttribute("download") || a.hasAttribute("data-focus") || a.hasAttribute("data-print")) return;
    var u; try { u = new URL(a.href, location.href); } catch (x) { return; }
    if (u.protocol !== location.protocol || (u.pathname === location.pathname && u.search === location.search)) return;
    e.preventDefault(); go(u.href);
  });
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function rnd(n) { var s = ""; for (var i = 0; i < n; i++) s += Math.floor(Math.random() * 10); return s; }
  function nowHM() { var d = new Date(); return ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2); }
  function tn(p) { return p.titolo[lang]; }

  /* Traduzione dei messaggi generati dal codice (errori, avvisi, stati): le chiavi sono le frasi italiane */
  var EN = {
    "Scrivi il tuo nome.": "Enter your first name.", "Scrivi il tuo cognome.": "Enter your last name.",
    "Scrivi la tua email istituzionale.": "Enter your institutional email.",
    "L'email non sembra completa. Esempio: nome.cognome@unito.it": "The email looks incomplete. Example: first.last@unito.it",
    "L'email non sembra completa. Esempio: nome@esempio.it": "The email looks incomplete. Example: name@example.com",
    "Scegli il tuo dipartimento.": "Choose your department.", "Scegli il tuo ruolo.": "Choose your role.",
    "Il titolo deve avere almeno 10 caratteri.": "The title must have at least 10 characters.", "Scegli un tema.": "Choose a topic.",
    "Scrivi l'obiettivo di raccolta.": "Enter the fundraising goal.", "Scrivi solo cifre, ad esempio 12000.": "Use digits only, for example 12000.",
    "L'obiettivo minimo è 3.000 €.": "The minimum goal is €3,000.", "L'obiettivo massimo è 30.000 €.": "The maximum goal is €30,000.",
    "Scegli la durata della raccolta.": "Choose the fundraising duration.",
    "Inserisci almeno una voce di budget.": "Enter at least one budget item.",
    "Ogni voce deve avere un nome e un importo (solo cifre).": "Each item needs a name and an amount (digits only).",
    "Conferma che il direttore o la direttrice è informato.": "Confirm that the head of department is informed.",
    "Conferma di aver letto le regole e gli impegni.": "Confirm that you have read the rules and commitments.",
    "Scegli di cosa hai bisogno.": "Choose what you need.", "Scrivi il tuo nome.": "Enter your first name.",
    "Scrivi la tua email: ci serve per risponderti.": "Enter your email: we need it to reply.",
    "Scrivi almeno una frase (15 caratteri) per spiegarci il problema.": "Write at least one sentence (15 characters) to explain the problem.",
    "Inserisci il codice che trovi nella ricevuta.": "Enter the code you find in the receipt.",
    "Non troviamo questo codice. Controlla che sia completo (formato FT-2026-0412) oppure scrivici dai Contatti.": "We cannot find this code. Check that it is complete (format FT-2026-0412) or write to us from Contact.",
    "Voce rimossa": "Item removed", "Bozza salvata": "Draft saved", "Sostegni di esempio caricati": "Sample pledges loaded",
    "Sostegni cancellati da questo browser": "Pledges deleted from this browser", "Sostegno trovato": "Pledge found",
  };
  function X(s) {
    if (lang !== "en" || !s) return s;
    if (EN[s]) return EN[s];
    var m;
    if ((m = /^La sintesi è troppo breve: servono almeno 80 caratteri \(ora (\d+)\)\.$/.exec(s))) return "The summary is too short: at least 80 characters are needed (now " + m[1] + ").";
    if ((m = /^La sintesi è troppo lunga: massimo 600 caratteri \(ora (\d+)\)\.$/.exec(s))) return "The summary is too long: maximum 600 characters (now " + m[1] + ").";
    return s;
  }

  /* ---------- campo con errore ---------- */
  function setErr(id, msg) {
    var f = $("#f-" + id) || ($("#" + id) && $("#" + id).closest(".field"));
    var e = $("#err-" + id);
    var inp = $("#" + id);
    if (!f) return;
    if (msg) { f.classList.add("invalid"); f.classList.remove("valid"); if (e) { e.setAttribute("data-k", msg); e.textContent = X(msg); e.style.display = ""; } if (inp) inp.setAttribute("aria-invalid", "true"); }
    else { f.classList.remove("invalid"); if (e) { e.removeAttribute("data-k"); e.textContent = ""; } if (inp) inp.removeAttribute("aria-invalid"); }
  }
  function showSummary(errors) {
    var box = $("#error-summary"); if (!box) return;
    var ul = $("ul", box);
    if (!errors.length) { box.hidden = true; return; }
    ul.innerHTML = errors.map(function (e) { return '<li><a href="#' + e.focus + '" data-focus="' + e.focus + '">' + esc(X(e.msg)) + "</a></li>"; }).join("");
    box.hidden = false;
    $$("a", ul).forEach(function (a) { a.addEventListener("click", function (ev) { ev.preventDefault(); var t = document.getElementById(a.getAttribute("data-focus")); if (t) t.focus(); }); });
    box.focus();
    if (box.scrollIntoView) box.scrollIntoView({ block: "center" });
  }

  /* ---------- popover ⓘ (clic e tastiera, mai solo hover) ---------- */
  function initPopovers() {
    $$("[data-pop]").forEach(function (btn) {
      var panel = document.getElementById(btn.getAttribute("aria-controls"));
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        var open = btn.getAttribute("aria-expanded") === "true";
        btn.setAttribute("aria-expanded", open ? "false" : "true"); panel.hidden = open;
      });
      document.addEventListener("click", function (e) { if (!panel.hidden && !panel.contains(e.target)) { panel.hidden = true; btn.setAttribute("aria-expanded", "false"); } });
      document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !panel.hidden) { panel.hidden = true; btn.setAttribute("aria-expanded", "false"); btn.focus(); } });
    });
  }
  function initCopy() {
    $$("[data-copy-link]").forEach(function (b) {
      b.addEventListener("click", function () {
        var url = location.href.split("#")[0].replace(/[?&]lang=(it|en)/, "");
        var done = function () { announce(L("Link copiato negli appunti", "Link copied to clipboard")); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, function () { fallback(); });
        else fallback();
        function fallback() { var t = document.createElement("textarea"); t.value = url; document.body.appendChild(t); t.select(); try { document.execCommand("copy"); done(); } catch (e) { announce(url); } document.body.removeChild(t); }
      });
    });
    $$("[data-print]").forEach(function (b) { b.addEventListener("click", function () { window.print(); }); });
  }

  /* ---------- scheda progetto: evidenzia la sezione corrente ---------- */
  function initSpy() {
    var links = $$("[data-spy]"); if (!links.length || !("IntersectionObserver" in window)) return;
    var secs = links.map(function (a) { return document.getElementById(a.getAttribute("data-spy")); }).filter(Boolean);
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) links.forEach(function (a) { a.classList.toggle("on", a.getAttribute("data-spy") === e.target.id); }); });
    }, { rootMargin: "-30% 0px -60% 0px" });
    secs.forEach(function (s) { io.observe(s); });
  }

  /* ---------- barra a tab scorrevole: frecce sfumate ai bordi se c'è altro da vedere, tab corrente sempre in vista ---------- */
  function initLocalNav() {
    var nav = $(".local-nav"), ul = nav && $("ul", nav); if (!ul) return;
    function cue() { nav.classList.toggle("more-l", ul.scrollLeft > 4); nav.classList.toggle("more-r", ul.scrollLeft + ul.clientWidth < ul.scrollWidth - 4); }
    ul.addEventListener("scroll", cue, { passive: true }); window.addEventListener("resize", cue); onLang(cue);
    var cur = null;
    function follow() {
      var on = $("a.on", ul); if (!on || on === cur) return; cur = on;
      if (ul.scrollWidth <= ul.clientWidth) return;
      ul.scrollTo({ left: on.offsetLeft - (ul.clientWidth - on.offsetWidth) / 2, behavior: "smooth" });
    }
    $$("a", ul).forEach(function (a) { new MutationObserver(follow).observe(a, { attributes: true, attributeFilter: ["class"] }); });
    cue();
  }

  /* ---------- tabelle: su telefono ogni cella porta la propria etichetta (CSS le mostra come schede) ---------- */
  function initTables() {
    function label(t) {
      var heads = $$("thead th", t); if (!heads.length) return;
      t.setAttribute("role", "table");
      $$("thead, tbody, tfoot", t).forEach(function (g) { g.setAttribute("role", "rowgroup"); });
      $$("tr", t).forEach(function (tr) {
        tr.setAttribute("role", "row");
        Array.prototype.forEach.call(tr.children, function (c, i) {
          if (c.tagName === "TH") { c.setAttribute("role", c.parentNode.parentNode.tagName === "THEAD" ? "columnheader" : "rowheader"); return; }
          c.setAttribute("role", "cell");
          var h = heads[i], sp = c.firstElementChild && c.firstElementChild.classList.contains("cell-label") ? c.firstElementChild : null;
          if (!h) return;
          if (!sp) { sp = document.createElement("span"); sp.className = "cell-label"; sp.setAttribute("aria-hidden", "true"); c.insertBefore(sp, c.firstChild); }
          sp.textContent = h.textContent.replace(/\s+/g, " ").trim();
        });
      });
    }
    function all() { $$(".table-wrap:not(.fit) table").forEach(label); }
    all(); onLang(all);
    return all;
  }

  /* =============================== CHECKOUT =============================== */
  function ck() { return store.get("checkout") || null; }
  function setCk(o) { store.set("checkout", o); }
  function renderSummary(c, metodoId) {
    var p = c && FT.perSlug(c.p); if (!p) return;
    var t = $("#sum-title"); if (!t) return;
    t.textContent = tn(p);
    $("#sum-state").textContent = FT.statoTesto(p, lang);
    var rows = [];
    var imp = c.importo;
    if (imp) {
      rows.push([L("Il tuo sostegno", "Your pledge"), eur(imp)]);
      if (metodoId) {
        var fee = FT.commissione(imp, metodoId);
        rows.push([L("Commissione", "Fee"), "−" + eur(fee)]);
        rows.push([L("Arriva al progetto", "Reaches the project"), eur(Math.round((imp - fee) * 100) / 100), "total"]);
      } else {
        var fees = FT.METODI.map(function (m) { return FT.commissione(imp, m.id); });
        var lo = Math.min.apply(null, fees), hi = Math.max.apply(null, fees);
        rows.push([L("Commissione", "Fee"), eur(lo) + " – " + eur(hi)]);
      }
      if (c.ricompensa != null && FT.RICOMPENSE[c.ricompensa]) rows.push([L("Ricompensa", "Reward"), FT.RICOMPENSE[c.ricompensa][lang]]);
      if (c.anonimo) rows.push([L("Visibilità", "Visibility"), L("Anonimo", "Anonymous")]);
    } else rows.push([L("Importo", "Amount"), "—"]);
    $("#sum-list").innerHTML = rows.map(function (r) { return '<div><dt>' + r[0] + '</dt><dd class="' + (r[2] || "") + '">' + esc(r[1]) + "</dd></div>"; }).join("");
  }

  function pageContributo() {
    var params = {}; location.search.replace(/[?&]([^=&]+)=([^&]*)/g, function (_, k, v) { params[k] = decodeURIComponent(v); });
    var saved = ck();
    var slug = params.p || (saved && saved.p);
    var p = slug && FT.perSlug(slug);
    var form = $("#form-contributo"), nop = $("#no-project");
    function chooser() {
      nop.hidden = false; form.hidden = true;
      $("#proj-go").addEventListener("click", function () { var v = $("#proj-select").value; if (v) go("contributo.html?p=" + v); else { $("#proj-select").focus(); announce(L("Scegli un progetto per continuare.", "Choose a project to continue.")); } });
      renderEmpty();
    }
    function renderEmpty() { $("#sum-title").textContent = L("Nessun progetto scelto", "No project chosen"); $("#sum-state").textContent = ""; $("#sum-list").innerHTML = ""; }
    if (!p || p.stato !== "in-corso") { chooser(); return; }
    form.hidden = false;
    $("#cancel-link").setAttribute("href", "progetto-" + p.slug + ".html");
    var state = { p: p.slug, importo: null, ricompensa: null, anonimo: false };
    if (saved && saved.p === p.slug) { state.importo = saved.importo; state.ricompensa = saved.ricompensa; state.anonimo = saved.anonimo; }
    if (params.importo && !isNaN(parseAmount(params.importo))) state.importo = parseAmount(params.importo);
    if (state.importo == null) state.importo = 25;   // importo di partenza suggerito (modificabile): meno decisioni, meno digitazione
    var input = $("#importo"), touched = false, rewardTouched = state.ricompensa != null;
    input.value = state.importo ? String(state.importo).replace(".", ",") : "";
    $("#anonimo").checked = !!state.anonimo;

    function validate(show) {
      var v = input.value.trim(), msg = "";
      var n = parseAmount(v);
      if (!v) msg = L("Inserisci un importo.", "Enter an amount.");
      else if (isNaN(n)) msg = L("Scrivi solo cifre, ad esempio 25 oppure 12,50.", "Use digits only, for example 25 or 12.50.");
      else if (n < FT.LIMITI.min) msg = L("L'importo minimo è " + FT.LIMITI.min + " €.", "The minimum amount is €" + FT.LIMITI.min + ".");
      else if (n > FT.LIMITI.max) msg = L("L'importo massimo è " + FT.num(FT.LIMITI.max, "it") + " €.", "The maximum amount is €" + FT.num(FT.LIMITI.max, "en") + ".");
      if (show) setErr("importo", msg);
      return msg ? null : n;
    }
    function syncPresets(n) { $$('input[name="preset"]').forEach(function (r) { r.checked = n != null && parseFloat(r.value) === n; }); }
    function renderNet(n) {
      var box = $("#net-box");
      if (n == null) { box.textContent = L("Scegli un importo per vedere quanto arriva al progetto.", "Choose an amount to see how much reaches the project."); return; }
      var nets = FT.METODI.map(function (m) { return { m: m, net: Math.round((n - FT.commissione(n, m.id)) * 100) / 100 }; });
      var lo = Math.min.apply(null, nets.map(function (x) { return x.net; })), hi = Math.max.apply(null, nets.map(function (x) { return x.net; }));
      var best = nets.filter(function (x) { return x.net === hi; })[0];
      // A4 · R7: non più un intervallo, ma quanto arriva con ciascun metodo, già al passo 1
      var html = '<p class="net-title">' + L("Quanto arriva al progetto con ", "How much reaches the project with ") + eur(n) + "</p>" +
        '<table class="net-table"><caption class="sr-only">' + L("Commissione e importo che arriva al progetto per ogni metodo di pagamento", "Fee and amount reaching the project for each payment method") + "</caption><thead><tr><th scope=\"col\">" + L("Metodo", "Method") + "</th><th scope=\"col\">" + L("Commissione", "Fee") + "</th><th scope=\"col\">" + L("Al progetto", "To the project") + "</th></tr></thead><tbody>" +
        nets.map(function (x) { return "<tr><th scope=\"row\">" + esc(x.m.nome[lang]) + "</th><td>−" + eur(Math.round((n - x.net) * 100) / 100) + "</td><td><strong>" + eur(x.net) + "</strong></td></tr>"; }).join("") + "</tbody></table>" +
        '<p class="small muted" style="margin:8px 0 0">' + L("Il metodo lo scegli al passo 2.", "You choose the method in step 2.") + "</p>";
      if (n < 10) html += "<br><span class=\"small\">" + L("Su importi piccoli la commissione pesa di più: con " + best.m.nome.it + " arrivano " + eur(hi) + ".", "On small amounts the fee weighs more: with " + best.m.nome.en + " " + eur(hi) + " arrives.") + "</span>";
      box.innerHTML = html;
    }
    function renderRewards(n) {
      var list = $("#reward-list"); var eligible = [];
      FT.RICOMPENSE.forEach(function (r, i) { if (n != null && n >= r.min) eligible.push(i); });
      if (!rewardTouched || (state.ricompensa != null && eligible.indexOf(state.ricompensa) < 0)) state.ricompensa = eligible.length ? eligible[eligible.length - 1] : null;
      // A4 · R8: se la ricompensa è stata scelta in automatico, lo diciamo e indichiamo come cambiarla
      var auto = !rewardTouched && state.ricompensa != null;
      var html = auto ? '<p class="auto-note" id="auto-note"><strong>' + L("Selezionata per te: ", "Selected for you: ") + "</strong>" + L("la ricompensa più alta sbloccata con questo importo. Puoi sceglierne un'altra o «Nessuna ricompensa».", "the highest reward unlocked by this amount. You can pick another one or “No reward”.") + "</p>" : "";
      html += '<label class="choice" for="ric-none"><input id="ric-none" type="radio" name="ricompensa" value="" ' + (state.ricompensa == null ? "checked" : "") + '><span><span class="t">' + L("Nessuna ricompensa", "No reward") + "</span></span></label>";
      FT.RICOMPENSE.forEach(function (r, i) {
        var ok = eligible.indexOf(i) >= 0;
        html += '<label class="choice" for="ric-' + i + '" ' + (ok ? "" : 'style="opacity:.6"') + '><input id="ric-' + i + '" type="radio" name="ricompensa" value="' + i + '" ' + (ok ? "" : "disabled ") + (state.ricompensa === i ? "checked" : "") + '><span><span class="t">' + r[lang] + '</span><span class="d">' + (ok ? L("Sbloccata", "Unlocked") : L("Si sblocca da " + r.min + " €", "Unlocks from €" + r.min)) + "</span></span></label>";
      });
      list.innerHTML = html;
      $$('input[name="ricompensa"]', list).forEach(function (r) { r.addEventListener("change", function () { rewardTouched = true; state.ricompensa = r.value === "" ? null : parseInt(r.value, 10); update(false); }); });
    }
    function update(rerenderRewards) {
      var n = validate(touched);
      state.importo = n;
      state.anonimo = $("#anonimo").checked;
      syncPresets(n); renderNet(n);
      if (rerenderRewards !== false) renderRewards(n);
      renderSummary({ p: p.slug, importo: n, ricompensa: state.ricompensa, anonimo: state.anonimo });
    }
    $$('input[name="preset"]').forEach(function (r) { r.addEventListener("change", function () { input.value = r.value; touched = true; update(); }); });
    input.addEventListener("input", function () { touched = touched || input.value.length > 0; update(); });
    input.addEventListener("blur", function () { touched = true; update(false); });
    $("#anonimo").addEventListener("change", function () { update(false); });
    form.addEventListener("submit", function (e) {
      e.preventDefault(); touched = true;
      var n = validate(true);
      if (n == null) { var msg = $("#err-importo").textContent; showSummary([{ focus: "importo", msg: msg }]); return; }
      showSummary([]);
      var prev = ck(); var dati = prev && prev.p === p.slug ? prev.dati : null;
      setCk({ p: p.slug, importo: n, ricompensa: state.ricompensa, anonimo: $("#anonimo").checked, dati: dati || {} });
      go("pagamento.html");
    });
    onLang(function () { update(); });
    update();
  }

  function luhn(num) {
    var s = 0, alt = false;
    for (var i = num.length - 1; i >= 0; i--) { var d = parseInt(num.charAt(i), 10); if (alt) { d *= 2; if (d > 9) d -= 9; } s += d; alt = !alt; }
    return s % 10 === 0;
  }

  function pagePagamento() {
    var c = ck(), p = c && FT.perSlug(c.p);
    if (!p || !c.importo) { $("#no-checkout").hidden = false; renderSummaryEmpty(); return; }
    function renderSummaryEmpty() { var t = $("#sum-title"); if (t) t.textContent = L("Nessun progetto scelto", "No project chosen"); }
    var form = $("#form-pagamento"); form.hidden = false;
    var d = c.dati || {};
    ["nome", "cognome", "email", "numero", "scad", "cvc"].forEach(function (k) { if (d[k]) $("#" + k).value = d[k]; });
    var prev = store.get("last");
    if (prev && !d.nome && !d.email) { ["nome", "cognome", "email"].forEach(function (k) { if (prev[k]) $("#" + k).value = prev[k]; }); }   // riuso dei dati già forniti (modificabili)
    if (d.metodo) { var r = $('input[name="metodo"][value="' + d.metodo + '"]'); if (r) r.checked = true; }
    if (d.consenso) $("#consenso").checked = true;
    function metodo() { return ($('input[name="metodo"]:checked') || {}).value || "carta"; }
    function save() {
      var cc = ck() || c; cc.dati = { nome: $("#nome").value, cognome: $("#cognome").value, email: $("#email").value, numero: $("#numero").value, scad: $("#scad").value, cvc: $("#cvc").value, metodo: metodo(), consenso: $("#consenso").checked };
      setCk(cc);
    }
    function render() {
      $("#mini-summary").innerHTML = L("Stai sostenendo <strong>" + esc(tn(p)) + "</strong> con <strong>" + eur(c.importo) + "</strong>. ", "You are supporting <strong>" + esc(tn(p)) + "</strong> with <strong>" + eur(c.importo) + "</strong>. ") + '<a href="contributo.html">' + L("Modifica", "Edit") + "</a>";
      FT.METODI.forEach(function (m) {
        var f = FT.commissione(c.importo, m.id);
        $('[data-fee="' + m.id + '"]').innerHTML = L("commissione ", "fee ") + eur(f) + "<br>" + L("al progetto ", "to project ") + eur(Math.round((c.importo - f) * 100) / 100);
      });
      var m = metodo(); var fee = FT.commissione(c.importo, m); var pc = Math.round(fee / c.importo * 1000) / 10;
      var cheaper = FT.METODI.map(function (x) { return { x: x, f: FT.commissione(c.importo, x.id) }; }).sort(function (a, b) { return a.f - b.f; })[0];
      var hint = $("#hint-fee");
      if (pc >= 8 && cheaper.x.id !== m) { hint.hidden = false; hint.innerHTML = L("Con questo metodo la commissione è il " + String(pc).replace(".", ",") + "% del tuo sostegno. Con " + cheaper.x.nome.it + " sarebbe " + eur(cheaper.f) + ".", "With this method the fee is " + pc + "% of your pledge. With " + cheaper.x.nome.en + " it would be " + eur(cheaper.f) + "."); }
      else hint.hidden = true;
      $("#card-fields").hidden = m !== "carta";
      var note = $("#alt-note");
      if (m === "paypal") { note.hidden = false; note.textContent = L("Dopo la conferma ti mostreremo la finestra di PayPal: non serve inserire altri dati qui.", "After you confirm we will show the PayPal window: no further details are needed here."); }
      else if (m === "satispay") { note.hidden = false; note.textContent = L("Dopo la conferma riceverai la richiesta nell'app Satispay: non serve inserire altri dati qui.", "After you confirm you will receive the request in the Satispay app: no further details are needed here."); }
      else note.hidden = true;
      renderSummary({ p: c.p, importo: c.importo, ricompensa: c.ricompensa, anonimo: c.anonimo }, m);
    }
    $("#back-link").setAttribute("href", "contributo.html");
    var v = {
      nome: function () { return $("#nome").value.trim().length >= 2 ? "" : L("Scrivi il tuo nome.", "Enter your first name."); },
      cognome: function () { return $("#cognome").value.trim().length >= 2 ? "" : L("Scrivi il tuo cognome.", "Enter your last name."); },
      email: function () { var x = $("#email").value.trim(); if (!x) return L("Scrivi la tua email: ci serve per la ricevuta.", "Enter your email: we need it for the receipt."); return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(x) ? "" : L("L'email non sembra completa. Esempio: nome@esempio.it", "The email looks incomplete. Example: name@example.com"); },
      numero: function () { if (metodo() !== "carta") return ""; var x = $("#numero").value.replace(/\s/g, ""); if (!x) return L("Scrivi il numero della carta.", "Enter the card number."); if (!/^\d{13,19}$/.test(x)) return L("Il numero deve avere solo cifre (da 13 a 19).", "The number must have digits only (13 to 19)."); return luhn(x) ? "" : L("Il numero della carta non è valido: controlla le cifre.", "The card number is not valid: check the digits."); },
      scad: function () { if (metodo() !== "carta") return ""; var x = $("#scad").value.trim(); var m4 = /^(\d{1,2})\s*\/\s*20(\d{2})$/.exec(x); if (m4) { x = ("0" + m4[1]).slice(-2) + "/" + m4[2]; $("#scad").value = x; } /* A4 · R10: accettiamo anche MM/AAAA e lo convertiamo */ var m = /^(\d{2})\/(\d{2})$/.exec(x); if (!x) return L("Scrivi la scadenza, ad esempio 12/30.", "Enter the expiry, for example 12/30."); if (!m || +m[1] < 1 || +m[1] > 12) return L("Usa il formato MM/AA, ad esempio 12/30.", "Use the MM/YY format, for example 12/30."); var y = 2000 + +m[2], now = FT.RIF.split("-"); if (y < +now[0] || (y === +now[0] && +m[1] < +now[1])) return L("La carta risulta scaduta.", "The card appears to be expired."); return ""; },
      cvc: function () { if (metodo() !== "carta") return ""; var x = $("#cvc").value.trim(); if (!x) return L("Scrivi il codice di sicurezza (CVC).", "Enter the security code (CVC)."); return /^\d{3,4}$/.test(x) ? "" : L("Il CVC ha 3 o 4 cifre.", "The CVC has 3 or 4 digits."); },
      consenso: function () { return $("#consenso").checked ? "" : L("Per continuare conferma di aver letto le regole.", "To continue, confirm that you have read the rules."); },
    };
    var order = ["nome", "cognome", "email", "numero", "scad", "cvc", "consenso"]; var touched = {};
    function check(k, show) { var m = v[k](); if (show || touched[k]) { setErr(k, m); if (!m && touched[k]) { var f = $("#f-" + k); if (f && $("#" + k) && $("#" + k).type !== "checkbox") f.classList.add("valid"); } } return m; }
    order.forEach(function (k) {
      var el = $("#" + k);
      el.addEventListener("blur", function () { touched[k] = true; check(k); });
      el.addEventListener(el.type === "checkbox" ? "change" : "input", function () { if (k === "numero") el.value = el.value.replace(/[^\d ]/g, "").replace(/\s+/g, "").replace(/(.{4})/g, "$1 ").trim(); if (k === "scad") { var s = el.value.replace(/[^\d]/g, "").slice(0, 6); if (s.length === 6 && s.slice(2, 4) === "20") s = s.slice(0, 2) + s.slice(4); /* A4 · R10: MM/AAAA diventa MM/AA */ el.value = s.length > 2 ? s.slice(0, 2) + "/" + s.slice(2) : s; } if (touched[k]) check(k); save(); });
    });
    $$('input[name="metodo"]').forEach(function (r) { r.addEventListener("change", function () { render(); ["numero", "scad", "cvc"].forEach(function (k) { setErr(k, ""); }); save(); }); });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var errs = [];
      order.forEach(function (k) { touched[k] = true; var m = check(k, true); if (m) errs.push({ focus: k, msg: m }); });
      if (errs.length) { showSummary(errs); return; }
      showSummary([]); save(); go("conferma.html");
    });
    onLang(function () { render(); order.forEach(function (k) { if (touched[k]) check(k); }); });
    render(); save();
  }

  function metodoNome(id) { var m = FT.METODI.filter(function (x) { return x.id === id; })[0]; return m ? m.nome[lang] : id; }

  function pageConferma() {
    var c = ck(), p = c && FT.perSlug(c.p), d = c && c.dati;
    if (!p || !c.importo || !d || !d.nome || !d.consenso) { $("#no-checkout").hidden = false; return; }
    $("#review").hidden = false;
    var done = false;
    function render() {
      var fee = FT.commissione(c.importo, d.metodo), net = Math.round((c.importo - fee) * 100) / 100;
      var last4 = d.metodo === "carta" ? (d.numero || "").replace(/\s/g, "").slice(-4) : "";
      var blk = function (title, link, rows) { return '<div class="review-block"><header><h2>' + title + '</h2><a href="' + link + '">' + L("Modifica", "Edit") + "</a></header><dl class=\"summary-list\">" + rows.map(function (r) { return '<div><dt>' + r[0] + "</dt><dd" + (r[2] ? ' class="total"' : "") + ">" + r[1] + "</dd></div>"; }).join("") + "</dl></div>"; };
      var rc = c.ricompensa != null ? FT.RICOMPENSE[c.ricompensa][lang] : L("Nessuna", "None");
      $("#review-blocks").innerHTML =
        blk(L("Progetto", "Project"), "progetto-" + p.slug + ".html", [[L("Titolo", "Title"), esc(tn(p))], [L("Stato", "Status"), esc(FT.statoTesto(p, lang))]]) +
        blk(L("Il tuo sostegno", "Your pledge"), "contributo.html", [[L("Importo", "Amount"), eur(c.importo)], [L("Ricompensa", "Reward"), esc(rc)], [L("Visibilità", "Visibility"), c.anonimo ? L("Anonimo", "Anonymous") : L("Con il tuo nome", "With your name")], [L("Commissione (" + metodoNome(d.metodo) + ")", "Fee (" + metodoNome(d.metodo) + ")"), "−" + eur(fee)], [L("Arriva al progetto", "Reaches the project"), eur(net), true]]) +
        blk(L("I tuoi dati", "Your details"), "pagamento.html", [[L("Nome", "Name"), esc(d.nome + " " + d.cognome)], [L("Email per la ricevuta", "Receipt email"), esc(d.email)]]) +
        blk(L("Pagamento", "Payment"), "pagamento.html", [[L("Metodo", "Method"), esc(metodoNome(d.metodo)) + (last4 ? " · •••• " + last4 : "")], [L("Quando viene addebitato", "When it is charged"), L("Solo se l'obiettivo è raggiunto, tra il 16 e il 22 dicembre 2026", "Only if the goal is reached, between 16 and 22 December 2026")]]);
      $("#after-2").textContent = L("Se il progetto raggiunge l'obiettivo entro il " + dt(p.scadenza) + ", il sostegno viene addebitato dopo la chiusura; altrimenti non ti viene addebitato nulla.", "If the project reaches its goal by " + dt(p.scadenza) + ", your pledge is charged after closing; otherwise you are not charged anything.");
      if (!done) $("#confirm-label").textContent = L("Conferma il sostegno", "Confirm my pledge");
      renderSummary({ p: c.p, importo: c.importo, ricompensa: c.ricompensa, anonimo: c.anonimo }, d.metodo);
    }
    $("#confirm").addEventListener("click", function () {
      if (done) return; done = true;
      var btn = $("#confirm"); btn.disabled = true; btn.innerHTML = '<span class="spinner" aria-hidden="true"></span> <span>' + L("Registro il sostegno…", "Recording your pledge…") + "</span>";
      announce(L("Sto registrando il sostegno…", "Recording your pledge…"));
      setTimeout(function () {
        var fee = FT.commissione(c.importo, d.metodo);
        var rec = { codice: "FT-2026-" + rnd(4), p: c.p, importo: c.importo, commissione: fee, netto: Math.round((c.importo - fee) * 100) / 100, metodo: d.metodo, ultime4: d.metodo === "carta" ? (d.numero || "").replace(/\s/g, "").slice(-4) : "", nome: d.nome, cognome: d.cognome, email: d.email, ricompensa: c.ricompensa, anonimo: !!c.anonimo, data: FT.RIF };
        var list = store.get("sostegni") || []; list.unshift(rec); store.set("sostegni", list);
        store.set("last", rec); store.del("checkout");
        go("grazie.html");
      }, 1200);
    });
    onLang(render); render();
  }

  function pageGrazie() {
    var r = store.get("last"), p = r && FT.perSlug(r.p);
    if (!p) { $("#no-data").hidden = false; return; }
    var box = $("#thanks"); box.hidden = false;
    function render() {
      var rc = r.ricompensa != null && FT.RICOMPENSE[r.ricompensa] ? FT.RICOMPENSE[r.ricompensa][lang] : L("Nessuna", "None");
      box.innerHTML =
        '<div class="success-box"><div class="check-big"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>' +
        '<h1 style="font-size:1.9rem" tabindex="-1" id="thanks-h">' + L("Grazie, " + esc(r.nome) + "! Il tuo sostegno è registrato", "Thank you, " + esc(r.nome) + "! Your pledge is recorded") + "</h1>" +
        "<p>" + L("Hai sostenuto <strong>" + esc(tn(p)) + "</strong> con <strong>" + eur(r.importo) + "</strong>.", "You supported <strong>" + esc(tn(p)) + "</strong> with <strong>" + eur(r.importo) + "</strong>.") + "</p>" +
        "<p style=\"margin-bottom:6px\">" + L("Il codice del tuo sostegno", "Your pledge code") + '</p><span class="code">' + esc(r.codice) + "</span>" +
        '<p class="small muted" style="margin:12px 0 0">' + L("Abbiamo inviato la ricevuta a ", "We sent the receipt to ") + "<strong>" + esc(r.email) + "</strong>." + "</p></div>" +
        '<div class="grid grid-2" style="margin-top:28px"><div><h2>' + L("Cosa succede adesso", "What happens next") + "</h2>" +
        "<ol><li>" + L("Il sostegno <strong>non è ancora stato addebitato</strong>.", "Your pledge has <strong>not been charged yet</strong>.") + "</li>" +
        "<li>" + L("La raccolta chiude il " + dt(p.scadenza) + ". Se l'obiettivo è raggiunto, l'importo viene addebitato tra il 16 e il 22 dicembre 2026; altrimenti non ti viene addebitato nulla.", "Fundraising closes on " + dt(p.scadenza) + ". If the goal is reached, the amount is charged between 16 and 22 December 2026; otherwise you are not charged anything.") + "</li>" +
        "<li>" + L("Puoi seguire aggiornamenti e risultati in «I miei sostegni», senza account.", "You can follow updates and results in “My pledges”, no account needed.") + "</li></ol>" +
        '<div class="actions"><a class="btn" href="i-miei-sostegni.html">' + L("Segui il progetto", "Follow the project") + '</a><button type="button" class="btn btn-secondary" data-copy-link>' + L("Copia il link del progetto", "Copy project link") + '</button><a class="btn btn-ghost" href="campagne.html">' + L("Scopri altri progetti", "Browse other projects") + "</a></div></div>" +
        '<div class="card"><h2 style="font-size:1.2rem">' + L("Ricevuta", "Receipt") + '</h2><dl class="summary-list">' +
        [[L("Codice", "Code"), esc(r.codice)], [L("Data", "Date"), dt(r.data)], [L("Importo", "Amount"), eur(r.importo)], [L("Commissione", "Fee"), "−" + eur(r.commissione)], [L("Arriva al progetto", "Reaches the project"), eur(r.netto)], [L("Metodo", "Method"), esc(metodoNome(r.metodo)) + (r.ultime4 ? " · •••• " + r.ultime4 : "")], [L("Ricompensa", "Reward"), esc(rc)]].map(function (x) { return "<div><dt>" + x[0] + "</dt><dd>" + x[1] + "</dd></div>"; }).join("") +
        '</dl><p style="margin:12px 0 0"><button type="button" class="btn btn-ghost" data-print>' + L("Stampa la ricevuta", "Print the receipt") + "</button></p></div></div>";
      initCopy();
      // il link copiato è quello del progetto, non della pagina di esito
      $$("[data-copy-link]", box).forEach(function (b) { b.addEventListener("click", function (e) { e.stopImmediatePropagation(); var url = location.href.replace(/[^/]*$/, "progetto-" + p.slug + ".html"); if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(function () { announce(L("Link copiato negli appunti", "Link copied to clipboard")); }, function () { announce(url); }); else announce(url); }, true); });
    }
    onLang(render); render();
    var h = $("#thanks-h"); if (h) h.focus();
  }

  /* =============================== ELENCO PROGETTI =============================== */
  function pageCampagne() {
    var list = $("#list"), cards = $$(".project-card", list);
    var q = $("#q"), tema = $("#tema"), stato = $("#stato"), ord = $("#ord");
    var params = {}; location.search.replace(/[?&]([^=&]+)=([^&]*)/g, function (_, k, v) { params[k] = decodeURIComponent(v.replace(/\+/g, " ")); });
    if (params.q) q.value = params.q; if (params.tema) tema.value = params.tema; if (params.stato) stato.value = params.stato; if (params.ord) ord.value = params.ord;
    var picked = [];
    var SYN = /^(unito|uni to|universita|universita di torino|universita degli studi di torino|torino|funds ?together|fundstogether|funds to gether|crowdfunding|ricerca)$/;
    function apply() {
      var qq = norm(q.value), syn = SYN.test(qq), toks = syn ? [] : qq.split(" ").filter(Boolean);
      var n = 0;
      cards.forEach(function (c) {
        var ok = true;
        if (stato.value !== "tutti" && c.getAttribute("data-stato") !== stato.value) ok = false;
        if (tema.value && c.getAttribute("data-tema") !== tema.value) ok = false;
        var hay = norm(c.getAttribute("data-search"));
        if (ok && toks.length) ok = toks.every(function (t) { return hay.indexOf(t) >= 0; });
        c.hidden = !ok; if (ok) n++;
      });
      if (typeof syncChips === "function") syncChips();
      var key = { scadenza: function (c) { return c.getAttribute("data-stato") === "concluso" ? 9999 : +c.getAttribute("data-days"); }, avanzamento: function (c) { return -c.getAttribute("data-pct"); }, sostenitori: function (c) { return -c.getAttribute("data-sost"); }, mancante: function (c) { return Math.max(0, c.getAttribute("data-obiettivo") - c.getAttribute("data-raccolto")); } }[ord.value];
      cards.slice().sort(function (a, b) { return key(a) - key(b); }).forEach(function (c) { list.appendChild(c); });
      $("#count").innerHTML = "<strong>" + n + "</strong> " + (n === 1 ? L("progetto", "project") : L("progetti", "projects"));
      $("#empty").hidden = n > 0; list.hidden = n === 0;
      var hint = $("#search-hint");
      if (syn && qq) { hint.hidden = false; hint.textContent = L("«" + q.value + "»: tutti i progetti sono dell'Università di Torino, quindi non filtriamo per questo nome.", "“" + q.value + "”: all projects belong to the University of Turin, so we do not filter by this name."); } else hint.hidden = true;
      try { var u = []; if (q.value) u.push("q=" + encodeURIComponent(q.value)); if (tema.value) u.push("tema=" + tema.value); if (stato.value !== "in-corso") u.push("stato=" + stato.value); if (ord.value !== "scadenza") u.push("ord=" + ord.value); history.replaceState(null, "", location.pathname + (u.length ? "?" + u.join("&") : "")); } catch (e) {}
    }
    function reset() { q.value = ""; tema.value = ""; stato.value = "in-corso"; ord.value = "scadenza"; apply(); q.focus(); }
    [q, stato, ord].forEach(function (el) { el.addEventListener(el === q ? "input" : "change", apply); });
    var chips = $$("[data-chip]");
    function syncChips() { chips.forEach(function (c) { c.setAttribute("aria-pressed", c.getAttribute("data-chip") === tema.value ? "true" : "false"); }); }
    chips.forEach(function (c) { c.addEventListener("click", function () { tema.value = c.getAttribute("data-chip"); syncChips(); apply(); }); });
    if (location.hash === "#cerca") setTimeout(function () { q.focus(); }, 60);
    $("#filters").addEventListener("submit", function (e) { e.preventDefault(); });
    $("#reset").addEventListener("click", reset); $("#reset2").addEventListener("click", reset);
    $$("[data-theme]").forEach(function (b) { b.addEventListener("click", function () { q.value = ""; tema.value = b.getAttribute("data-theme"); stato.value = "in-corso"; apply(); }); });

    // confronto (fino a 3 progetti)
    var bar = $("#compare-bar"), boxes = $$("[data-compare]");
    function renderBar() {
      bar.classList.toggle("on", picked.length > 0);
      bar.classList.toggle("compared", !$("#compare-panel").hidden);   // confronto aperto: nella barra resta solo «Svuota»
      $("#compare-msg").textContent = L(picked.length + " progetti selezionati (massimo 3)", picked.length + " projects selected (max 3)");
      $("#compare-go").disabled = picked.length < 2;
      boxes.forEach(function (b) { b.disabled = picked.length >= 3 && picked.indexOf(b.getAttribute("data-compare")) < 0; });
    }
    boxes.forEach(function (b) { b.addEventListener("change", function () { var s = b.getAttribute("data-compare"); var i = picked.indexOf(s); if (b.checked && i < 0) picked.push(s); if (!b.checked && i >= 0) picked.splice(i, 1); var open = !$("#compare-panel").hidden; if (open && picked.length >= 2) renderCompare(); else $("#compare-panel").hidden = true; renderBar(); }); });
    $("#compare-clear").addEventListener("click", function () { picked = []; boxes.forEach(function (b) { b.checked = false; }); $("#compare-panel").hidden = true; renderBar(); });
    function renderCompare() {
      var ps = picked.map(FT.perSlug); var t = $("#compare-table");
      var rows = [
        [L("Tema", "Topic"), function (p) { return FT.TEMI[p.tema][lang]; }],
        [L("Raccolti", "Raised"), function (p) { return eur(p.raccolto); }],
        [L("Obiettivo", "Goal"), function (p) { return eur(p.obiettivo); }],
        [L("Avanzamento", "Progress"), function (p) { return FT.pct(p) + "%"; }],
        [L("Importo mancante", "Amount missing"), function (p) { return p.raccolto >= p.obiettivo ? L("Obiettivo raggiunto", "Goal reached") : eur(p.obiettivo - p.raccolto); }],
        [L("Tempo", "Time"), function (p) { return FT.statoTesto(p, lang); }],
        [L("Sostenitori", "Supporters"), function (p) { return p.sostenitori; }],
      ];
      t.innerHTML = '<thead><tr><th scope="col"><span class="sr-only">' + L("Caratteristica", "Feature") + "</span></th>" + ps.map(function (p) { return '<th scope="col"><a href="progetto-' + p.slug + '.html">' + esc(tn(p)) + "</a></th>"; }).join("") + "</tr></thead><tbody>" +
        rows.map(function (r) { return '<tr><th scope="row">' + r[0] + "</th>" + ps.map(function (p) { return "<td>" + esc(r[1](p)) + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody>";
      if (window.ftLabelTables) window.ftLabelTables();
    }
    $("#compare-go").addEventListener("click", function () { renderCompare(); var panel = $("#compare-panel"); panel.hidden = false; renderBar(); panel.scrollIntoView({ block: "start" }); });
    onLang(function () { apply(); renderBar(); if (!$("#compare-panel").hidden) renderCompare(); });
    apply(); renderBar();
    try {
      if ("scrollRestoration" in history) history.scrollRestoration = "manual";
      window.addEventListener("pagehide", function () { sessionStorage.setItem("ft_scroll_campagne", String(window.pageYOffset || 0)); });
      var nav = performance.getEntriesByType && performance.getEntriesByType("navigation")[0];
      var saved = parseInt(sessionStorage.getItem("ft_scroll_campagne") || "0", 10);
      if (nav && nav.type === "back_forward" && saved > 0) window.requestAnimationFrame(function () { window.scrollTo(0, saved); });
    } catch (e) {}
  }

  /* =============================== FAQ =============================== */
  function pageFaq() {
    var q = $("#faq-q"), items = $$("details.faq"), groups = $$(".faq-group");
    function run() {
      var t = norm(q.value).split(" ").filter(Boolean), n = 0;
      items.forEach(function (d) { var txt = norm(d.textContent); var ok = t.every(function (w) { return txt.indexOf(w) >= 0; }); d.hidden = !ok; if (ok) { n++; d.open = t.length > 0; } else d.open = false; });
      groups.forEach(function (g) { g.hidden = !$$("details.faq", g).some(function (d) { return !d.hidden; }); });
      $("#faq-empty").hidden = n > 0;
      $("#faq-count").textContent = t.length ? n + (n === 1 ? L(" domanda trovata", " question found") : L(" domande trovate", " questions found")) : items.length + L(" domande in 3 gruppi", " questions in 3 groups");
    }
    onLang(run);
    q.addEventListener("input", run); $("#faq-reset").addEventListener("click", function () { q.value = ""; run(); q.focus(); });
    run();
    if (location.hash) { var t = document.querySelector(location.hash + " details"); }
  }

  /* =============================== PROPONI =============================== */
  function pageProponi() {
    var form = $("#eligibility");
    function msgs(k) { return { q1: L("Serve far parte di un dipartimento UniTo (anche come dottorando con supervisione).", "You need to belong to a UniTo department (also as a supervised PhD student)."), q2: L("Il budget deve stare tra 3.000 € e 30.000 €.", "The budget must be between €3,000 and €30,000."), q5: L("Il progetto deve potersi realizzare entro 12 mesi.", "The project must be feasible within 12 months."), q3: L("Serve informare il direttore del dipartimento prima di candidarti.", "You need to inform the head of department before applying."), q4: L("Serve poter spiegare il progetto a un pubblico non specialista, con immagini o un breve video.", "You need to be able to explain the project to a non-specialist audience, with images or a short video.") }[k]; }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var miss = [], no = [];
      ["q1", "q2", "q5", "q3", "q4"].forEach(function (k) { var r = form.querySelector('input[name="' + k + '"]:checked'); if (!r) miss.push(k); else if (r.value === "no") no.push(k); $("#f-" + k).style.borderColor = !r ? "var(--danger)" : ""; });
      $("#elig-err").style.display = miss.length ? "block" : "none";
      $("#elig-ok").hidden = true; $("#elig-no").hidden = true;
      if (miss.length) { form.querySelector('input[name="' + miss[0] + '"]').focus(); return; }
      if (no.length) { $("#elig-list").innerHTML = no.map(function (k) { return "<li>" + msgs(k) + "</li>"; }).join(""); $("#elig-no").hidden = false; $("#elig-no").scrollIntoView({ block: "nearest" }); }
      else { $("#elig-ok").hidden = false; $("#elig-ok").scrollIntoView({ block: "nearest" }); }
    });
    $("#elig-reset").addEventListener("click", function () { $("#elig-ok").hidden = true; $("#elig-no").hidden = true; $("#elig-err").style.display = "none"; ["q1", "q2", "q5", "q3", "q4"].forEach(function (k) { $("#f-" + k).style.borderColor = ""; }); });
    var mats = $$("[data-mat]"), saved = store.get("mat") || [];
    function count() { var n = mats.filter(function (m) { return m.checked; }).length; $("#mat-count").textContent = L(n + " di " + mats.length + " pronti", n + " of " + mats.length + " ready"); store.set("mat", mats.map(function (m) { return m.checked; })); }
    mats.forEach(function (m, i) { m.checked = !!saved[i]; m.addEventListener("change", count); }); count(); onLang(count);
  }

  /* =============================== CANDIDATURA =============================== */
  function pageCandidatura() {
    var form = $("#form-candidatura"), rows = $("#budget-rows");
    var fields = ["nome", "cognome", "email", "dip", "ruolo", "titolo", "tema", "sintesi", "obiettivo"];
    var touched = {}, budget = [{ voce: "", importo: "" }, { voce: "", importo: "" }];
    function addRow(b) { budget.push(b || { voce: "", importo: "" }); drawRows(); }
    function drawRows() {
      rows.innerHTML = budget.map(function (b, i) {
        return '<div class="budget-row"><div class="field" style="margin:0"><label class="sr-only" for="bv' + i + '">' + L("Voce ", "Item ") + (i + 1) + '</label><input type="text" id="bv' + i + '" data-bv="' + i + '" placeholder="' + L("Voce di spesa (es. materiali)", "Expense item (e.g. materials)") + '" value="' + esc(b.voce) + '"></div>' +
          '<div class="field" style="margin:0"><label class="sr-only" for="bi' + i + '">' + L("Importo voce ", "Item amount ") + (i + 1) + '</label><div class="input-suffix"><input type="text" id="bi' + i + '" data-bi="' + i + '" inputmode="numeric" placeholder="' + L("Importo", "Amount") + '" value="' + esc(b.importo) + '"></div></div>' +
          '<button type="button" class="btn btn-ghost" data-br="' + i + '" aria-label="' + L("Rimuovi la voce ", "Remove item ") + (i + 1) + '"' + (budget.length <= 1 ? " disabled" : "") + ">✕</button></div>";
      }).join("");
      $$("[data-bv]", rows).forEach(function (el) { el.addEventListener("input", function () { budget[+el.getAttribute("data-bv")].voce = el.value; sum(); saveDraft(); }); });
      $$("[data-bi]", rows).forEach(function (el) { el.addEventListener("input", function () { budget[+el.getAttribute("data-bi")].importo = el.value; sum(); saveDraft(); }); });
      $$("[data-br]", rows).forEach(function (el) { el.addEventListener("click", function () { budget.splice(+el.getAttribute("data-br"), 1); drawRows(); sum(); saveDraft(); announce("Voce rimossa"); }); });
      sum();
    }
    function total() { return budget.reduce(function (a, b) { var n = parseAmount(b.importo); return a + (isNaN(n) ? 0 : n); }, 0); }
    function sum() {
      var t = total(), ob = parseAmount($("#obiettivo").value);
      $("#budget-total").textContent = eur(t) + (isNaN(ob) ? "" : L(" su ", " of ") + eur(ob));
      $("#budget-sum").classList.toggle("bad", !isNaN(ob) && t !== ob && touched.budget);
    }
    $("#budget-add").addEventListener("click", function () { addRow(); var i = budget.length - 1; $("#bv" + i).focus(); });

    var rules = {
      nome: function (v) { return v.trim().length >= 2 ? "" : "Scrivi il tuo nome."; },
      cognome: function (v) { return v.trim().length >= 2 ? "" : "Scrivi il tuo cognome."; },
      email: function (v) { return !v.trim() ? "Scrivi la tua email istituzionale." : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "L'email non sembra completa. Esempio: nome.cognome@unito.it"; },
      dip: function (v) { return v ? "" : "Scegli il tuo dipartimento."; },
      ruolo: function (v) { return v ? "" : "Scegli il tuo ruolo."; },
      titolo: function (v) { return v.trim().length >= 10 ? "" : "Il titolo deve avere almeno 10 caratteri."; },
      tema: function (v) { return v ? "" : "Scegli un tema."; },
      sintesi: function (v) { var n = v.trim().length; return n < 80 ? "La sintesi è troppo breve: servono almeno 80 caratteri (ora " + n + ")." : n > 600 ? "La sintesi è troppo lunga: massimo 600 caratteri (ora " + n + ")." : ""; },
      obiettivo: function (v) { var n = parseAmount(v); return !v.trim() ? "Scrivi l'obiettivo di raccolta." : isNaN(n) ? "Scrivi solo cifre, ad esempio 12000." : n < 3000 ? "L'obiettivo minimo è 3.000 €." : n > 30000 ? "L'obiettivo massimo è 30.000 €." : ""; },
    };
    function val(id) { return $("#" + id).value; }
    function check(id, show) { var m = rules[id](val(id)); if (show || touched[id]) setErr(id, m); return m; }
    fields.forEach(function (id) {
      var el = $("#" + id);
      el.addEventListener("blur", function () { touched[id] = true; check(id); });
      el.addEventListener(el.tagName === "SELECT" ? "change" : "input", function () { if (touched[id]) check(id); if (id === "sintesi") count(); if (id === "obiettivo") sum(); saveDraft(); });
    });
    function count() { var n = $("#sintesi").value.length; var c = $("#sintesi-count"); c.textContent = n + " / 600"; c.classList.toggle("over", n > 600); }
    $$('input[name="durata"],input[name="mat"],#dir,#regole').forEach(function (el) { el.addEventListener("change", saveDraft); });

    function getData() { return { f: fields.reduce(function (o, k) { o[k] = val(k); return o; }, {}), durata: (form.querySelector('input[name="durata"]:checked') || {}).value || "", mat: $$('input[name="mat"]:checked').map(function (x) { return x.value; }), dir: $("#dir").checked, regole: $("#regole").checked, budget: budget }; }
    function draftMarks(t) {   // A4 · R5: lo stato della bozza si vede vicino ai pulsanti e nella barra fissa di completamento
      var cd = $("#comp-draft"); if (cd) cd.textContent = t ? " · " + L("bozza salvata alle ", "draft saved at ") + t : "";
    }
    function saveDraft(manual) { var d = getData(); d.t = nowHM(); store.set("draft", d); $("#draft-status").textContent = (manual ? L("Bozza salvata alle ", "Draft saved at ") : L("Bozza salvata automaticamente alle ", "Draft saved automatically at ")) + d.t + "."; draftMarks(d.t); if (manual) { $("#draft-near").textContent = L("Bozza salvata alle ", "Draft saved at ") + d.t + L(": la ritrovi riaprendo questa pagina da questo browser.", ": you will find it by reopening this page in this browser."); announce("Bozza salvata"); } }
    var draft = store.get("draft");
    if (draft) {
      fields.forEach(function (k) { if (draft.f && draft.f[k] != null) $("#" + k).value = draft.f[k]; });
      if (draft.durata) { var r = form.querySelector('input[name="durata"][value="' + draft.durata + '"]'); if (r) r.checked = true; }
      (draft.mat || []).forEach(function (m) { var c = form.querySelector('input[name="mat"][value="' + m + '"]'); if (c) c.checked = true; });
      $("#dir").checked = !!draft.dir; $("#regole").checked = !!draft.regole;
      if (draft.budget && draft.budget.length) budget = draft.budget;
      $("#draft-status").textContent = L("Bozza ripristinata (salvata alle ", "Draft restored (saved at ") + (draft.t || "—") + L("). Puoi continuare da dove eri rimasto.", "). You can continue where you left off.");
      draftMarks(draft.t);
    }
    var refreshCompletion = initCompletion(rules, val, function () { var ob = parseAmount($("#obiettivo").value); var f = budget.filter(function (b) { return b.voce.trim() && !isNaN(parseAmount(b.importo)); }); return f.length > 0 && !isNaN(ob) && total() === ob; });
    drawRows(); count(); refreshCompletion(); onLang(function () { drawRows(); });
    form.addEventListener("input", refreshCompletion); form.addEventListener("change", refreshCompletion);
    $("#save-draft").addEventListener("click", function () { saveDraft(true); });
    $("#send-draft").addEventListener("click", function () {   // simulato: nel prototipo nessuna email parte davvero
      saveDraft(true); var em = val("email");
      $("#draft-near").textContent = em ? L("Link della bozza inviato a ", "Draft link sent to ") + em + L(" (simulato: nel prototipo non parte nessuna email).", " (simulated: no email is sent in the prototype).") : L("Scrivi prima la tua email istituzionale nella sezione 1: il link arriva lì.", "First enter your institutional email in section 1: the link is sent there.");
      if (!em) { $("#email").focus(); }
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault(); var errs = [];
      fields.forEach(function (id) { touched[id] = true; var m = check(id, true); if (m) errs.push({ focus: id, msg: m }); });
      var dur = form.querySelector('input[name="durata"]:checked');
      if (!dur) { setErr("durata", "Scegli la durata della raccolta."); errs.push({ focus: form.querySelector('input[name="durata"]').id || "durata", msg: "Scegli la durata della raccolta." }); form.querySelector('input[name="durata"]').id = "durata-1"; errs[errs.length - 1].focus = "durata-1"; } else setErr("durata", "");
      touched.budget = true;
      var eb = $("#err-budget"); var ob = parseAmount($("#obiettivo").value); var t = total(); var msg = "";
      var filled = budget.filter(function (b) { return b.voce.trim() || b.importo.trim(); });
      if (!filled.length) msg = "Inserisci almeno una voce di budget.";
      else if (filled.some(function (b) { return !b.voce.trim() || isNaN(parseAmount(b.importo)); })) msg = "Ogni voce deve avere un nome e un importo (solo cifre).";
      else if (!isNaN(ob) && t !== ob) msg = L("La somma delle voci (" + eur(t) + ") deve essere uguale all'obiettivo (" + eur(ob) + "): differenza " + eur(Math.abs(ob - t)) + ".", "The total of the items (" + eur(t) + ") must equal the goal (" + eur(ob) + "): difference " + eur(Math.abs(ob - t)) + ".");
      eb.style.display = msg ? "block" : "none"; eb.textContent = X(msg); sum();
      if (msg) errs.push({ focus: "bv0", msg: msg });
      if (!$("#dir").checked) { setErr("dir", "Conferma che il direttore o la direttrice è informato."); errs.push({ focus: "dir", msg: "Conferma che il direttore o la direttrice è informato." }); } else setErr("dir", "");
      if (!$("#regole").checked) { setErr("regole", "Conferma di aver letto le regole e gli impegni."); errs.push({ focus: "regole", msg: "Conferma di aver letto le regole e gli impegni." }); } else setErr("regole", "");
      if (errs.length) { showSummary(errs); return; }
      showSummary([]);
      store.set("cand", { codice: "CAND-2027-" + rnd(4), nome: val("nome"), titolo: val("titolo"), email: val("email"), data: FT.RIF });
      store.del("draft"); go("candidatura-inviata.html");
    });
  }

  function pageCandidaturaInviata() {
    var c = store.get("cand");
    if (!c) { $("#no-data").hidden = false; return; }
    $("#sent").hidden = false;
    $("#s-nome").textContent = c.nome; $("#s-titolo").textContent = "«" + c.titolo + "»"; $("#s-code").textContent = c.codice; $("#s-email").textContent = c.email;
    function fill() { $("#s-when").textContent = L("Ricevuta il ", "Received on ") + dt(c.data); }
    fill(); onLang(fill);
    var h = $("#sent h1"); if (h) { h.setAttribute("tabindex", "-1"); h.focus(); }
  }

  /* =============================== I MIEI SOSTEGNI =============================== */
  var DEMO = [
    { codice: "FT-2026-0412", p: "robot-mano", importo: 30, data: "2026-09-02", demo: true },
    { codice: "FT-2025-0877", p: "compost-orti", importo: 20, data: "2025-10-14", demo: true },
    { codice: "FT-2025-0631", p: "filtri-acqua", importo: 15, data: "2025-11-03", demo: true },
  ];
  function pageMiei() {
    var box = $("#list");
    function load() { return store.get("sostegni") || []; }
    function render() {
      var items = load();
      $("#empty-state").hidden = items.length > 0;
      box.innerHTML = items.length ? '<h2 style="font-size:1.4rem;margin-bottom:24px">' + items.length + " " + (items.length === 1 ? L("sostegno", "pledge") : L("sostegni", "pledges")) + '</h2><div class="grid" style="gap:24px">' + items.map(function (s) {
        var p = FT.perSlug(s.p); if (!p) return "";
        var reached = p.raccolto >= p.obiettivo, closed = p.stato === "concluso", pc = FT.pct(p);
        var chargeHead = closed ? (reached ? L("Addebito: effettuato", "Charge: done") : L("Addebito: nessuno", "Charge: none")) : L("Addebito: non ancora effettuato", "Charge: not made yet");
        var chargeTxt = closed ? (reached ? L("Il tuo sostegno è stato addebitato il ", "Your pledge was charged on ") + dt("2025-12-16") + "." : L("Obiettivo non raggiunto: non ti è stato addebitato nulla.", "Goal not reached: you were not charged anything.")) : L("Per ora non hai pagato nulla. Ti verrà addebitato solo se il progetto raggiunge l'obiettivo entro il ", "So far you have not paid anything. You will be charged only if the project reaches its goal by ") + dt(p.scadenza) + ".";
        var chargeMsg = '<p class="charge"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18"/></svg><span><strong>' + chargeHead + "</strong>" + chargeTxt + "</span></p>";
        var last = p.aggiornamenti[0];
        return '<article class="card"><div style="display:flex;justify-content:space-between;gap:32px;flex-wrap:wrap"><div style="flex:1;min-width:min(260px,100%)"><div class="badges" style="margin-bottom:12px">' + (closed ? '<span class="badge closed">' + L("Raccolta conclusa", "Fundraising closed") + "</span>" : '<span class="badge">' + L("In corso", "Open") + "</span>") + (s.demo ? '<span class="badge warn">' + L("Esempio", "Sample") + "</span>" : "") + '</div><h3 style="margin-bottom:8px"><a href="progetto-' + p.slug + '.html">' + esc(tn(p)) + "</a></h3>" +
          '<p class="muted small" style="margin:0 0 16px">' + L("Il tuo sostegno: ", "Your pledge: ") + "<strong>" + eur(s.importo) + "</strong>" + L(", promesso il ", ", made on ") + dt(s.data) + " · " + L("codice ", "code ") + esc(s.codice) + "</p>" +
          '<p style="margin-bottom:8px"><strong>' + esc(FT.statoTesto(p, lang)) + "</strong></p>" +
          '<div class="progress' + (reached ? " reached" : "") + '" role="progressbar" aria-valuenow="' + Math.min(pc, 100) + '" aria-valuemin="0" aria-valuemax="100" aria-label="' + pc + '%"><span style="width:' + Math.min(pc, 100) + '%"></span></div><p class="small muted" style="margin:8px 0 16px">' + pc + "% · " + eur(p.raccolto) + L(" su ", " of ") + eur(p.obiettivo) + "</p>" +
          chargeMsg + "</div>" +
          '<div style="flex:1;min-width:min(240px,100%);border-left:1px solid var(--line);padding-left:24px"><p class="small muted" style="margin:0">' + L("Ultimo aggiornamento · ", "Latest update · ") + dt(last.data) + "</p><p style=\"font-weight:600;margin:4px 0 8px\">" + esc(last.titolo[lang]) + "</p><p class=\"small\">" + esc(last.testo[lang]) + '</p><div class="actions"><a class="btn btn-secondary" href="progetto-' + p.slug + '.html#aggiornamenti">' + L("Tutti gli aggiornamenti", "All updates") + "</a>" + (closed ? '<a class="btn btn-secondary" href="progetto-' + p.slug + '.html#risultati">' + L("Risultati", "Results") + "</a>" : "") + "</div></div></div></article>";
      }).join("") + "</div>" : "";
    }
    $("#load-demo").addEventListener("click", function () { var items = load(); DEMO.forEach(function (d) { if (!items.some(function (x) { return x.codice === d.codice; })) items.push(d); }); store.set("sostegni", items); render(); announce("Sostegni di esempio caricati"); box.scrollIntoView({ block: "start" }); });
    var clearT, armed = false;
    $("#clear-all").addEventListener("click", function () {
      var b = $("#clear-all");
      if (!armed) { armed = true; b.textContent = L("Conferma: cancella tutto", "Confirm: delete everything"); clearT = setTimeout(function () { armed = false; b.textContent = L("Cancella i sostegni salvati", "Delete saved pledges"); }, 4000); return; }
      clearTimeout(clearT); armed = false; b.textContent = L("Cancella i sostegni salvati", "Delete saved pledges"); store.del("sostegni"); store.del("last"); render(); announce("Sostegni cancellati da questo browser");
    });
    $("#lookup").addEventListener("submit", function (e) {
      e.preventDefault(); var v = $("#code").value.trim().toUpperCase().replace(/\s+/g, "");
      if (!v) { setErr("code", "Inserisci il codice che trovi nella ricevuta."); $("#code").focus(); return; }
      var found = DEMO.filter(function (d) { return d.codice === v; })[0] || load().filter(function (d) { return d.codice === v; })[0];
      if (!found) { setErr("code", "Non troviamo questo codice. Controlla che sia completo (formato FT-2026-0412) oppure scrivici dai Contatti."); $("#code").focus(); return; }
      setErr("code", ""); found = { codice: found.codice, p: found.p, importo: found.importo, data: found.data };
      var items = load().filter(function (x) { return x.codice !== found.codice; }); items.unshift(found); store.set("sostegni", items); render();
      var fp = FT.perSlug(found.p); $("#lookup-ok").textContent = L("Trovato: ", "Found: ") + (fp ? tn(fp) : found.codice) + L(". Lo vedi qui sotto.", ". You can see it below.");
      box.scrollIntoView({ block: "start" }); box.focus({ preventScroll: true });
    });
    render(); onLang(function () { render(); $("#lookup-ok").textContent = ""; });
  }

  /* =============================== CONTATTI =============================== */
  function pageContatti() {
    var form = $("#form-contatti"), ids = ["oggetto", "nome", "email", "messaggio"], touched = {};
    var rules = {
      oggetto: function (v) { return v ? "" : "Scegli di cosa hai bisogno."; },
      nome: function (v) { return v.trim().length >= 2 ? "" : "Scrivi il tuo nome."; },
      email: function (v) { return !v.trim() ? "Scrivi la tua email: ci serve per risponderti." : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "L'email non sembra completa. Esempio: nome@esempio.it"; },
      messaggio: function (v) { return v.trim().length >= 15 ? "" : "Scrivi almeno una frase (15 caratteri) per spiegarci il problema."; },
    };
    function check(id, show) { var m = rules[id]($("#" + id).value); if (show || touched[id]) setErr(id, m); return m; }
    ids.forEach(function (id) { var el = $("#" + id); el.addEventListener("blur", function () { touched[id] = true; check(id); }); el.addEventListener(el.tagName === "SELECT" ? "change" : "input", function () { if (touched[id]) check(id); }); });
    form.addEventListener("submit", function (e) {
      e.preventDefault(); var errs = [];
      ids.forEach(function (id) { touched[id] = true; var m = check(id, true); if (m) errs.push({ focus: id, msg: m }); });
      if (errs.length) { showSummary(errs); return; }
      showSummary([]); form.hidden = true; $("#contact-ok").hidden = false; $("#contact-code").textContent = "RICH-" + rnd(5); var h = $("#contact-ok h2"); h.setAttribute("tabindex", "-1"); h.focus();
    });
  }


  /* ---------- Mobile: pannello «Altro» (voci secondarie). Accessibile: focus intrappolato, Esc, ritorno del focus ---------- */
  function initSheet() {
    var btn = $("#more-btn"), sheet = $("#sheet"); if (!btn || !sheet) return;
    var panel = $(".sheet-panel", sheet), lastFocus = null;
    var bg = $$("header.site, main, footer.site, .skip-link, .lang-notice");
    function focusables() { return $$("a[href], button:not([disabled])", panel).filter(function (e) { return e.offsetParent !== null; }); }
    function setInert(on) { bg.forEach(function (e) { if (on) { e.setAttribute("inert", ""); e.setAttribute("aria-hidden", "true"); } else { e.removeAttribute("inert"); e.removeAttribute("aria-hidden"); } }); }
    function open() {
      lastFocus = document.activeElement; sheet.classList.add("open"); btn.setAttribute("aria-expanded", "true");
      setInert(true); document.body.style.overflow = "hidden";
      function focusFirst() { var f = focusables(); if (f.length) f[0].focus(); }
      setTimeout(focusFirst, 60);
      setTimeout(function () { if (!panel.contains(document.activeElement)) focusFirst(); }, 380);   // dopo la transizione di visibilità
    }
    function close() {
      if (!sheet.classList.contains("open")) return;
      sheet.classList.remove("open"); btn.setAttribute("aria-expanded", "false");
      setInert(false); document.body.style.overflow = "";
      (btn || lastFocus).focus();
    }
    btn.addEventListener("click", function () { sheet.classList.contains("open") ? close() : open(); });
    $$("[data-sheet-close]", sheet).forEach(function (e) { e.addEventListener("click", close); });
    sheet.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { e.preventDefault(); close(); return; }
      if (e.key !== "Tab") return;
      var f = focusables(); if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    if (window.matchMedia) window.matchMedia("(min-width: 861px)").addEventListener("change", function (m) { if (m.matches) close(); });
  }

  /* ---------- Movimento fluido: header, parallasse interpolato, comparse, conteggio ---------- */
  function initMotion() {
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var header = $("#site-header"), bgEl = $("[data-parallax]");
    var target = 0, current = 0, raf = null, lastY = 0;
    function frame() {
      current += (target - current) * 0.08;               // inseguimento morbido (lerp)
      if (bgEl) bgEl.style.transform = "translate3d(0," + current.toFixed(2) + "px,0)";
      if (Math.abs(target - current) > 0.2) raf = window.requestAnimationFrame(frame); else raf = null;
    }
    function onScroll() {
      var y = window.pageYOffset || 0;
      if (header) {
        header.classList.toggle("scrolled", y > 8);
        lastY = y;
      }
      if (bgEl && !reduce && y < 1000) { target = y * 0.18; if (!raf) raf = window.requestAnimationFrame(frame); }
    }
    window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

    // elementi che compaiono: la home li marca a mano; sulle altre pagine solo titoli e sezioni (mai i moduli)
    var heavy = { contributo: 1, pagamento: 1, conferma: 1, grazie: 1, candidatura: 1, contatti: 1, "candidatura-inviata": 1 };
    if (!heavy[page]) {
      $$(".page-head > *, .section-head, .proj-section, .faq-group, .jump, .support-panel").forEach(function (e) { e.classList.add("rv"); });
      $$(".projects").forEach(function (g) { $$(".project-card", g).forEach(function (c, i) { if (!c.classList.contains("rv")) { c.classList.add("rv"); c.style.setProperty("--d", (i % 3) * 110 + "ms"); } }); });
    }
    // spot di luce che segue il puntatore sulle card (solo dispositivi con puntatore fine)
    var fine = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (fine && !reduce) {
      $$(".project-card, .action-block, .stat, .steps li, .trust .card, .people li").forEach(function (e) { e.classList.add("spot"); });
      var pend = null, px = 0, py = 0, pel = null;
      document.addEventListener("pointermove", function (ev) {
        var el = ev.target.closest && ev.target.closest(".spot"); if (!el) return;
        pel = el; px = ev.clientX; py = ev.clientY;
        if (pend) return;
        pend = window.requestAnimationFrame(function () {
          pend = null; var r = pel.getBoundingClientRect();
          pel.style.setProperty("--mx", (px - r.left) + "px"); pel.style.setProperty("--my", (py - r.top) + "px");
        });
      }, { passive: true });
    }

    var els = $$(".rv"); if (!els.length) return;
    if (!("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.remove("rv"); }); return; }

    function countUp(el) {
      var n = parseFloat(el.getAttribute("data-count")); if (isNaN(n)) return;
      var html = el.innerHTML, eur = el.getAttribute("data-fmt") === "eur", t0 = null, dur = 1600;
      function step(t) {
        if (t0 === null) t0 = t;
        var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 4);   // easeOutQuart
        var v = Math.round(n * e);
        el.textContent = eur ? FT.eur(v, lang) : FT.num(v, lang);
        if (p < 1) window.requestAnimationFrame(step); else el.innerHTML = html;
      }
      window.requestAnimationFrame(step);
    }
    // Finita la comparsa l'elemento torna ai propri stili: così hover e transizioni proprie non vengono sovrascritti né interrotti
    function settle(el) {
      var d = parseFloat(el.style.getPropertyValue("--d")) || 0;
      var wait = d + (el.querySelector(".progress") ? 2300 : 1300);
      setTimeout(function () { el.classList.remove("rv", "in"); }, wait);
    }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("in"); io.unobserve(e.target); settle(e.target);
        $$("[data-count]", e.target).forEach(countUp);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    els.forEach(function (e) { io.observe(e); });
  }

  function initStickyCta() {
    var bar = $("#sticky-cta"), panel = $("#support-panel"); if (!bar || !panel || !("IntersectionObserver" in window)) return;
    bar.hidden = false;
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { bar.classList.toggle("show", !e.isIntersecting && e.boundingClientRect.top < 0); }); }, { threshold: 0 });
    io.observe(panel);
  }

  /* ---------- Candidatura: avanzamento della compilazione ---------- */
  function initCompletion(rules, val, budgetOk) {
    var fill = $("#comp-fill"), n = $("#comp-n"), t = $("#comp-t"); if (!fill) return function () {};
    return function () {
      var ids = ["nome", "cognome", "email", "dip", "ruolo", "titolo", "tema", "sintesi", "obiettivo"], c = 0;
      ids.forEach(function (id) { if (rules[id](val(id)) === "") c++; });
      if ($('input[name="durata"]:checked')) c++;
      if (budgetOk()) c++;
      if ($("#dir").checked) c++;
      if ($("#regole").checked) c++;
      var tot = ids.length + 4; t.textContent = tot; n.textContent = c; fill.style.width = Math.round(c / tot * 100) + "%";
    };
  }

  /* =============================== AVVIO =============================== */
  function init() {
    initLang(); initPopovers(); initCopy(); initSpy(); initLocalNav(); window.ftLabelTables = initTables(); initSheet(); initMotion(); initStickyCta();
    var fn = { contributo: pageContributo, pagamento: pagePagamento, conferma: pageConferma, grazie: pageGrazie, campagne: pageCampagne, faq: pageFaq, proponi: pageProponi, candidatura: pageCandidatura, "candidatura-inviata": pageCandidaturaInviata, miei: pageMiei, contatti: pageContatti }[page];
    if (fn) fn();
    if (location.hash && page === "faq") { var h = document.querySelector(location.hash); if (h) h.scrollIntoView(); }
  }
  init();
})();
