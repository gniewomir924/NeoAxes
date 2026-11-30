/* NeoAxes fx: motion and polish for the whole test (kinetic type, sweeping scores, scroll reveals, magnetic buttons, screen ripples). */
(function () {
  "use strict";
  var N = window.__neoaxes, app = document.getElementById("app"); if (!N || !app) return;
  var st = N.state, calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia && matchMedia("(pointer:fine)").matches;
  var css = document.createElement("style"), d8 = "";
  for (var i = 1; i <= 8; i++) d8 += ".axrow:nth-child(" + i + ") .track{animation-delay:" + (0.25 + i * 0.09) + "s}";
  css.textContent =
    "@property --p{syntax:'<percentage>';inherits:true;initial-value:50%}@property --lo{syntax:'<percentage>';inherits:true;initial-value:50%}@property --hi{syntax:'<percentage>';inherits:true;initial-value:50%}" +
    "@media(prefers-reduced-motion:no-preference){" +
    "@keyframes nxsweep{from{--p:50%;--lo:50%;--hi:50%}}.track{animation:nxsweep 1.3s cubic-bezier(.3,1.5,.5,1) backwards}" + d8 +
    "@keyframes nxbreath{50%{box-shadow:0 0 30px var(--c),0 0 4px var(--c)}}.track .dot{animation:nxbreath 2.6s ease-in-out infinite}" +
    "@keyframes nxword{from{opacity:0;transform:translateY(.55em) rotateX(-50deg);filter:blur(9px)}}.statement .w{display:inline-block;animation:nxword .65s cubic-bezier(.2,.8,.2,1) backwards;animation-delay:calc(var(--i)*38ms)}" +
    "@keyframes nxch{from{opacity:0;transform:translateY(.7em) scale(.7);filter:blur(10px)}}.rtitle .ch{display:inline-block;animation:nxch .8s cubic-bezier(.2,1.1,.3,1) backwards;animation-delay:calc(var(--i)*26ms + .15s)}" +
    "@keyframes nxpop{from{opacity:0;transform:translateY(34px) scale(.92)}}.mode{animation:nxpop .9s cubic-bezier(.2,1.2,.3,1) backwards}.mode:nth-child(2){animation-delay:.12s}.mode:nth-child(3){animation-delay:.24s}" +
    "@keyframes nxwipe{from{transform:translate(-50%,-50%) scale(.05);opacity:.9}to{transform:translate(-50%,-50%) scale(1);opacity:0}}" +
    ".results .panel.nx-pre{animation:none;opacity:0;transform:translateY(46px) scale(.97);filter:blur(7px)}.results .panel.nx-pre.in{opacity:1;transform:none;filter:none;transition:opacity .8s,transform .9s cubic-bezier(.2,.9,.2,1),filter .8s}" +
    ".bar i{position:relative;transition:width .6s cubic-bezier(.3,1.3,.5,1)}.bar{overflow:visible!important}.bar i::after{content:'';position:absolute;right:-4px;top:50%;width:14px;height:14px;margin-top:-7px;border-radius:50%;background:#fff;box-shadow:0 0 14px 4px rgba(180,190,255,.85)}" +
    "}" +
    ".ch,.w{will-change:transform}.ch{transition:transform .18s ease-out,text-shadow .18s,color .18s;transform:translateY(calc(var(--l,0)*-11px)) scale(calc(1 + var(--l,0)*.1));text-shadow:0 0 calc(var(--l,0)*26px) var(--gc,#9fb0ff)}.nw{display:inline-block;white-space:nowrap}" +
    ".btn{translate:var(--tx,0) var(--ty,0)}" +
    ".panel::after{content:'';position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:radial-gradient(300px circle at var(--px,50%) var(--py,0%),rgba(160,175,255,.11),transparent 70%);opacity:0;transition:opacity .3s}.panel:hover::after{opacity:1}" +
    "#nx-wipe{position:fixed;z-index:3;left:0;top:0;width:min(180vmax,2600px);aspect-ratio:1;border-radius:50%;pointer-events:none;border:2px solid rgba(200,210,255,.7);box-shadow:0 0 60px 10px rgba(140,150,255,.35),inset 0 0 80px rgba(140,150,255,.25);animation:nxwipe 1.1s cubic-bezier(.2,.7,.2,1) forwards}";
  document.head.appendChild(css);

  var chars = [], lastScreen = "", io = null, mouse = { x: -999, y: -999 }, raf = 0, GC = ["#ff7a45", "#c27bff", "#38e1f2", "#ffd24a", "#4ee08a", "#5b8cff", "#ff5fc2", "#c8f53c"];
  function words(el) { if (el.dataset.fx) return; el.dataset.fx = "1"; var t = el.textContent; el.textContent = ""; t.split(" ").forEach(function (w, i) { var s = document.createElement("span"); s.className = "w"; s.style.setProperty("--i", i); s.textContent = w; el.appendChild(s); el.appendChild(document.createTextNode(" ")); }); }
  function letters(el) {
    if (el.dataset.fx) return; el.dataset.fx = "1"; var t = el.textContent, n = 0; el.setAttribute("aria-label", t); el.textContent = "";
    t.split(" ").forEach(function (w) { var nw = document.createElement("span"); nw.className = "nw"; nw.setAttribute("aria-hidden", "true"); w.split("").forEach(function (c) { var s = document.createElement("span"); s.className = "ch"; s.style.setProperty("--i", n++); s.style.setProperty("--gc", GC[n % GC.length]); s.textContent = c; nw.appendChild(s); }); el.appendChild(nw); el.appendChild(document.createTextNode(" ")); });
  }
  function reveal() {
    var ps = app.querySelectorAll(".results > .panel, .results .grid2 > .panel"); if (!ps.length || calm || !("IntersectionObserver" in window)) return;
    io = io || new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { threshold: 0.08, rootMargin: "0px 0px -6% 0px" });
    ps.forEach(function (p) { if (p.getBoundingClientRect().top > innerHeight * 0.8 && !p.classList.contains("in")) { p.classList.add("nx-pre"); io.observe(p); } });
  }
  function wipe() {
    if (calm) return; var old = document.getElementById("nx-wipe"); if (old) old.remove(); var c = window.NeoBloom && NeoBloom.center ? NeoBloom.center() : { x: innerWidth / 2, y: innerHeight / 2 };
    var w = document.createElement("div"); w.id = "nx-wipe"; w.style.left = c.x + "px"; w.style.top = c.y + "px"; w.setAttribute("aria-hidden", "true"); document.body.appendChild(w); setTimeout(function () { w.remove(); }, 1200);
  }
  function enhance() {
    var stmt = document.getElementById("stmt"); if (stmt && !calm) words(stmt);
    var rt = app.querySelector(".rtitle"); if (rt && !calm) letters(rt);
    chars = Array.prototype.slice.call(app.querySelectorAll(".rtitle .ch"));
    reveal();
    if (st.screen !== lastScreen) { var was = lastScreen; lastScreen = st.screen; if (was) { wipe(); } if (st.screen === "results" && window.NeoBloom && NeoBloom.burst) setTimeout(function () { NeoBloom.burst(130); }, 350); }
  }
  new MutationObserver(function () { requestAnimationFrame(enhance); }).observe(app, { childList: true });
  enhance();

  /* kinetic headline, magnetic buttons, panel spotlight */
  function move() {
    raf = 0; var c = NeoBloom && NeoBloom.center ? 0 : 0;
    for (var i = 0; i < chars.length; i++) { var r = chars[i].getBoundingClientRect(), d = Math.hypot(mouse.x - (r.left + r.width / 2), mouse.y - (r.top + r.height / 2)); chars[i].style.setProperty("--l", Math.max(0, 1 - d / 130).toFixed(2)); }
  }
  addEventListener("pointermove", function (e) {
    if (e.pointerType === "touch" || calm) return; mouse.x = e.clientX; mouse.y = e.clientY;
    if (chars.length && !raf) raf = requestAnimationFrame(move);
    var t = e.target.closest && e.target.closest(".panel"); if (t) { var r = t.getBoundingClientRect(); t.style.setProperty("--px", e.clientX - r.left + "px"); t.style.setProperty("--py", e.clientY - r.top + "px"); }
  }, { passive: true });
  if (fine && !calm) {
    var mag = null;
    document.addEventListener("pointermove", function (e) {
      var b = e.target.closest && e.target.closest(".btn:not(:disabled)");
      if (b !== mag) { if (mag) { mag.style.setProperty("--tx", "0px"); mag.style.setProperty("--ty", "0px"); } mag = b; }
      if (b) { var r = b.getBoundingClientRect(); b.style.setProperty("--tx", (e.clientX - r.left - r.width / 2) * 0.16 + "px"); b.style.setProperty("--ty", (e.clientY - r.top - r.height / 2) * 0.28 + "px"); }
    }, { passive: true });
  }
})();
