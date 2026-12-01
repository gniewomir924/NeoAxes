/* NeoAxes photos: shows the pictures in /countries on the country and historical-state cards of "Closest profiles".
   Load it after neoaxes-profiles.js. If a picture is missing the card keeps its generated flower, so nothing breaks.
   The flower stays visible as a small badge on each picture, so you can still compare shapes. */
(function () {
  "use strict";
  var app = document.getElementById("app"); if (!app) return;
  var BASE = "countries/";
  /* name | file (or several files to try in order). Names are matched without accents or punctuation. */
  var RAW = [
    "Sweden|sweden.png", "Denmark|denmark.png", "Norway|norway.png", "Finland|finland.png", "Netherlands|netherlands.png", "Germany|germany.png", "France|france.png",
    "United Kingdom|united-kingdom.png", "Switzerland|switzerland.png", "Poland|poland.png", "Hungary|hungary.png", "Russia|russia.png", "Turkey|turkey.png",
    "United States|united-states.png", "Canada|canada.png", "Mexico|mexico.png", "Brazil|brazil.png", "Argentina|argentina.png", "Chile|chile.png", "Costa Rica|costa-rica.png",
    "South Africa|south-africa.png", "Israel|israel.png", "Iran|iran.png", "Saudi Arabia|saudi-arabia.png", "India|india.png", "China|china.png", "Vietnam|vietnam.png",
    "Japan|japan.png", "South Korea|south-korea.png", "Singapore|singapore.png", "Australia|australia.png", "New Zealand|new-zealand.png",
    "Pharaonic Egypt|pharaonic-egypt.jpg", "Classical Athens|classical-athens.png", "Sparta|sparta.png", "Carthage|carthage.jpg", "Roman Republic|roman-republic.png",
    "Qin dynasty|qin-dynasty.png", "Roman Empire|roman-empire.png", "Byzantine Empire|byzantine-empire.png", "Tang dynasty|tang-dynasty.png",
    "Abbasid Caliphate|abbasid-caliphate.jpg,abbasid-celiphate.jpg", "Icelandic Commonwealth|icelandic-commonwealth.png", "Holy Roman Empire|holy-roman-empire.png",
    "Song dynasty|song-dynasty.png", "Mongol Empire|mongol-empire.png", "Mali Empire|mali-empire.png", "Ottoman Empire|ottoman-empire.png", "Republic of Venice|republic-of-venice.png",
    "Aztec Empire|aztec-empire.png", "Inca Empire|inca-empire.png,inca-empire.jpg", "Mughal Empire|mughal-empire.png", "Polish-Lithuanian Commonwealth|polish-lithuanian-commonwealth.png",
    "Dutch Republic|dutch-republic.png", "Spanish Empire|spanish-empire.png", "Ancien Regime France|ancien-regime-france.png", "Tokugawa Japan|tokugawa-japan.png", "Qing China|qing-china.png",
    "Kingdom of Prussia|kingdom-of-prussia.png", "Russian Empire|russian-empire.png", "Early American Republic|early-american-republic.png", "Jacobin France|jacobin-france.png",
    "Napoleonic France|napoleonic-france.png", "Victorian Britain and its Empire|victorian-britain.png", "Confederate States of America|confederate-states-of-america.png",
    "Paris Commune|paris-commune.png", "French Third Republic|french-third-republic.png", "German Empire|german-empire.png", "Austria-Hungary|austria-hungary.png",
    "Imperial Japan|imperial-japan.png", "Republic of China on the mainland|republic-of-china-mainland.png", "Ethiopian Empire|ethiopian-empire.png",
    "Soviet Union under Stalin|soviet-union-stalin.png", "Soviet Union under Brezhnev|soviet-union-brezhnev.png", "Soviet Union under Gorbachev|soviet-union-gorbachev.png",
    "Weimar Germany|weimar-germany.png", "Nazi Germany|nazi-germany.png", "Fascist Italy|fascist-italy.png", "Francoist Spain|francoist-spain.png", "Estado Novo Portugal|estado-novo-portugal.png",
    "Vichy France|vichy-france.png", "Austrian Standestaat|austrian-standestaat.jpg", "Greek military junta|greek-military-junta.png", "Second Spanish Republic|second-spanish-republic.png",
    "Second Polish Republic|second-polish-republic.png", "Interwar Czechoslovakia|interwar-czechoslovakia.png", "Socialist Czechoslovakia|socialist-czechoslovakia.png",
    "Yugoslavia under Tito|yugoslavia-tito.png", "East Germany|east-germany.png", "Polish People's Republic|polish-peoples-republic.png", "Hungary under Kadar|hungary-kadar.png",
    "Ceausescu's Romania|ceausescu-romania.png", "Hoxha's Albania|hoxha-albania.png", "Maoist China|maoist-china.png", "Democratic Kampuchea|democratic-kampuchea.png",
    "Taiwan under martial law|taiwan-martial-law.png", "South Vietnam|south-vietnam.png", "Chile under Allende|chile-allende.png", "Chile under Pinochet|chile-pinochet.png",
    "Peronist Argentina|peronist-argentina.png", "Argentine military junta|argentine-military-junta.png", "Brazilian military regime|brazilian-military-regime.png,brazilian-military-regime.jpg",
    "Mexico under the PRI|mexico-pri.png", "Apartheid South Africa|apartheid-south-africa.png", "Rhodesia|rhodesia.png", "Iran under the Shah|iran-shah.png", "Kemalist Turkey|kemalist-turkey.png",
    "Egypt under Nasser|egypt-nasser.png", "Baathist Iraq|baathist-iraq.png", "Gaddafi's Libya|gaddafi-libya.png", "Ghana under Nkrumah|ghana-nkrumah.png", "Tanzania under Nyerere|tanzania-nyerere.png",
    "Suharto's Indonesia|suharto-indonesia.png", "Marcos's Philippines|marcos-philippines.png"
  ];
  function norm(s) { return String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim(); }
  var MAP = {};
  RAW.forEach(function (l) {
    var p = l.split("|"), all = p[1].split(","), n = all.length;
    for (var k = 0; k < n; k++) { var alt = all[k].replace(/\.(png|jpg)$/, function (m, e) { return e === "png" ? ".jpg" : ".png"; }); if (all.indexOf(alt) < 0) all.push(alt); }
    MAP[norm(p[0])] = all.map(function (f) { return BASE + f; });
  });

  var css = document.createElement("style");
  css.textContent =
    ".pf-fl.has-ph{position:relative;width:84px;height:64px;border-radius:12px;overflow:hidden;border:1px solid var(--line);background:rgba(255,255,255,.05)}" +
    ".pf-ph.face{object-position:50% 18%}.pf-ph{display:block;width:100%;height:100%;object-fit:cover;transition:transform .5s cubic-bezier(.3,1.2,.5,1)}.pf-card:hover .pf-ph{transform:scale(1.08)}" +
    ".pf-fl.has-ph .pf-svg,.pf-card:hover .pf-fl.has-ph .pf-svg{position:absolute;right:3px;bottom:3px;width:28px;height:28px;padding:2px;border-radius:50%;background:rgba(8,10,22,.78);transform:none}";
  document.head.appendChild(css);

  /* figure cards: figures/thumbs/<name>.jpg, then figures/<name>.jpg; with neither, the card keeps its flower */
  function enhanceFigures() {
    var slug = window.NeoFigSlug; if (!slug) return;
    app.querySelectorAll('[data-pf-panel="figures"] .pf-card:not([data-ph])').forEach(function (card) {
      card.setAttribute("data-ph", "1");
      var b = card.querySelector(".pf-t b"), fl = card.querySelector(".pf-fl"); if (!fl || !b) return;
      var s = slug(b.textContent.replace(/\s*\([^)]*\)\s*$/, "")), c = ["figures/thumbs/" + s + ".jpg", "figures/" + s + ".jpg"], i = 0;
      var img = new Image(); img.className = "pf-ph face"; img.alt = ""; img.width = 84; img.height = 64; img.loading = "lazy"; img.decoding = "async";
      img.onerror = function () { i++; if (i < c.length) img.src = c[i]; else { img.remove(); fl.classList.remove("has-ph"); } };
      fl.classList.add("has-ph"); fl.insertBefore(img, fl.firstChild); img.src = c[0];
    });
  }
  function enhance() {
    enhanceFigures();
    app.querySelectorAll("#pf [data-pf-seg] .pf-card:not([data-ph])").forEach(function (card) {
      card.setAttribute("data-ph", "1");
      var b = card.querySelector(".pf-t b"), fl = card.querySelector(".pf-fl"), c = b && MAP[norm(b.textContent)];
      if (!fl || !c) return;
      var img = new Image(), i = 0; img.className = "pf-ph"; img.alt = ""; img.width = 84; img.height = 64; img.loading = "lazy"; img.decoding = "async";
      img.onerror = function () { i++; if (i < c.length) img.src = c[i]; else { img.remove(); fl.classList.remove("has-ph"); } };
      fl.classList.add("has-ph"); fl.insertBefore(img, fl.firstChild); img.src = c[0];
    });
  }
  var pending = false;
  new MutationObserver(function () { if (pending) return; pending = true; requestAnimationFrame(function () { pending = false; enhance(); }); }).observe(app, { childList: true, subtree: true });
  enhance();
})();
