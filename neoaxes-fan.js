/* ---------- Answer fan: replaces the dial. Five petals; tap one, or press and sweep across them and release. ---------- */
(function () {
  "use strict";
  var N = window.__neoaxes;
  if (!N) return;
  var st = N.state, app = document.getElementById("app"), BY = {};
  N.ITEMS.forEach(function (i) { BY[i.id] = i; });
  var STANCE = [["Reject", "Strongly disagree"], ["Doubt", "Disagree"], ["Torn", "Neutral or unsure"], ["Lean in", "Agree"], ["Embrace", "Strongly agree"]];
  var ANG = [-64, -32, 0, 32, 64], LEN = [12, 10.5, 9, 10.5, 12], FILL = [0, 0.1, 0.38, 0.68, 1];
  var PETAL = "M20 118C8 92 1 58 8 34C12 18 17 8 20 2C23 8 28 18 32 34C39 58 32 92 20 118Z";

  var css = document.createElement("style");
  css.textContent =
    ".quiz .answers,.quiz .ends,.quiz .caption,.nx-stage{display:none!important}" +
    ".nf{--c:var(--accent);font-size:clamp(10px,3.5vw,16px);margin:clamp(14px,3vw,30px) auto 0;width:27em;max-width:100%}" +
    ".nf-fan{position:relative;height:11.8em;touch-action:none;user-select:none;-webkit-user-select:none;cursor:pointer}" +
    ".nf-p{--sc:1;position:absolute;left:50%;bottom:.4em;width:4em;height:var(--h);margin:0 0 0 -2em;padding:0;border:0;background:none;color:var(--c);cursor:pointer;" +
    "transform-origin:50% 100%;transform:rotate(var(--a)) scale(var(--sc));transition:transform .28s cubic-bezier(.3,1.5,.5,1);-webkit-tap-highlight-color:transparent}" +
    ".nf-p.hot{--sc:1.07;z-index:2}.nf-p.sel{--sc:1.1;z-index:3}" +
    ".nf-p svg{display:block;width:100%;height:100%;overflow:visible;pointer-events:none}" +
    ".nf-body{fill-opacity:var(--fo);stroke:currentColor;stroke-width:1.6px;vector-effect:non-scaling-stroke;stroke-linejoin:round;transition:fill-opacity .25s}" +
    ".nf-vein{fill:none;stroke:currentColor;stroke-opacity:.35;stroke-width:1px;vector-effect:non-scaling-stroke}" +
    ".nf-p.hot .nf-body{fill-opacity:calc(var(--fo)*.5 + .45)}.nf-p.sel .nf-body{fill-opacity:calc(var(--fo)*.6 + .4);stroke-width:2.4px}" +
    ".nf-p.hot svg,.nf-p.sel svg{filter:drop-shadow(0 0 .7em var(--c))}" +
    ".nf-p:focus-visible{outline:none}.nf-p:focus-visible .nf-body{stroke-width:3.4px}.nf-p:focus-visible svg{filter:drop-shadow(0 0 .5em var(--ink))}" +
    ".nf-key{position:absolute;left:50%;top:-1.6em;font:500 .72em/1 var(--font-mono);color:var(--muted);pointer-events:none;transform:translateX(-50%) rotate(calc(var(--a)*-1))}" +
    ".nf-end{position:absolute;bottom:-.2em;font:500 .7em/1 var(--font-mono);color:var(--muted);text-transform:uppercase;letter-spacing:.08em;pointer-events:none}" +
    ".nf-end.l{left:0}.nf-end.r{right:0}" +
    ".nf-word{text-align:center;margin-top:1.4em;min-height:3.8em}" +
    ".nf-word b{display:block;font:800 clamp(1.5rem,4.2vw,2.3rem)/1 var(--font-display);letter-spacing:-.03em;color:var(--c);text-shadow:0 0 .9em color-mix(in srgb,var(--c) 45%,transparent)}" +
    ".nf-word span{display:block;margin-top:.5em;font:500 var(--t-xs)/1.4 var(--font-mono);color:var(--muted);text-transform:uppercase;letter-spacing:.06em}" +
    ".nf-word.idle b{color:var(--muted);text-shadow:none;font-weight:600;font-size:clamp(1.1rem,3vw,1.5rem)}" +
    "@media(prefers-reduced-motion:no-preference){.nf-p{animation:nf-open .6s cubic-bezier(.2,.9,.3,1.15) backwards;animation-delay:calc(var(--i)*45ms)}" +
    "@keyframes nf-open{from{transform:rotate(0deg) scale(.25);opacity:0}to{transform:rotate(var(--a)) scale(1);opacity:1}}}";
  document.head.appendChild(css);

  function build(axis) {
    var h = '<div class="nf" style="--c:var(--c-' + axis + ')"><div class="nf-fan" role="radiogroup" aria-labelledby="stmt">';
    for (var v = 1; v <= 5; v++) {
      h += '<button type="button" class="nf-p" role="radio" aria-checked="false" data-action="answer" data-v="' + v + '" aria-label="' + STANCE[v - 1][0] + ", " + STANCE[v - 1][1].toLowerCase() + '" ' +
        'style="--a:' + ANG[v - 1] + "deg;--h:" + LEN[v - 1] + "em;--fo:" + FILL[v - 1] + ";--i:" + (v - 1) + '">' +
        '<svg viewBox="0 0 40 120" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="nfg' + v + '" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="currentColor" stop-opacity=".04"/><stop offset="1" stop-color="currentColor" stop-opacity=".95"/></linearGradient></defs>' +
        '<path class="nf-body" d="' + PETAL + '" fill="url(#nfg' + v + ')"/><path class="nf-vein" d="M20 110V16"/></svg><i class="nf-key" aria-hidden="true">' + v + "</i></button>";
    }
    return h + '<span class="nf-end l">Disagree</span><span class="nf-end r">Agree</span></div><p class="nf-word idle" aria-hidden="true"></p></div>';
  }

  /* which petal is the pointer over? Angle from the fan's pivot decides, so overlapping petals never fight over hits. */
  function pick(fan, e) {
    var r = fan.getBoundingClientRect(), fs = parseFloat(getComputedStyle(fan).fontSize) || 16;
    var dx = e.clientX - (r.left + r.width / 2), dy = (r.bottom - 0.4 * fs) - e.clientY, d = Math.hypot(dx, dy);
    if (d < 1.2 * fs || d > 15 * fs || dy < -0.6 * fs) return 0;
    var th = Math.atan2(dx, dy) * 180 / Math.PI;
    if (Math.abs(th) > 88) return 0;
    return Math.min(5, Math.max(1, Math.round(th / 32) + 3));
  }

  function word(fan) {
    var w = fan.parentNode.querySelector(".nf-word"), v = +fan.dataset.hot || +fan.dataset.sel || 0;
    w.classList.toggle("idle", !v);
    w.innerHTML = v ? "<b>" + STANCE[v - 1][0] + "</b><span>" + STANCE[v - 1][1] + "</span>" : "<b>Pick a petal</b><span>Tap, or sweep and release. Keys 1 to 5 work too.</span>";
  }
  function setHot(fan, v) {
    if ((+fan.dataset.hot || 0) === v) return;
    fan.dataset.hot = v;
    [].forEach.call(fan.querySelectorAll(".nf-p"), function (b) { b.classList.toggle("hot", +b.dataset.v === v); });
    word(fan);
  }
  function sync() {
    var fan = app.querySelector(".nf-fan"); if (!fan) return;
    var v = st.answers[st.order[st.idx]] || 0;
    fan.dataset.sel = v;
    [].forEach.call(fan.querySelectorAll(".nf-p"), function (b) { var on = +b.dataset.v === v; b.classList.toggle("sel", on); b.setAttribute("aria-checked", String(on)); });
    word(fan);
  }

  function wire(fan) {
    var down = false;
    fan.addEventListener("pointermove", function (e) { if (e.pointerType === "touch" && !down) return; setHot(fan, pick(fan, e)); });
    fan.addEventListener("pointerdown", function (e) {
      if (e.button > 0) return;
      var v = pick(fan, e); if (!v) return;
      down = true; try { fan.setPointerCapture(e.pointerId); } catch (x) {}
      setHot(fan, v); e.preventDefault();
    });
    fan.addEventListener("pointerup", function (e) {
      if (!down) return; down = false;
      try { fan.releasePointerCapture(e.pointerId); } catch (x) {}
      var v = pick(fan, e); setHot(fan, e.pointerType === "mouse" ? v : 0);
      if (v) { var b = fan.querySelector('.nf-p[data-v="' + v + '"]'); if (b) b.click(); } /* hands off to the app's own answer handler */
    });
    fan.addEventListener("pointercancel", function () { down = false; setHot(fan, 0); });
    fan.addEventListener("pointerleave", function () { if (!down) setHot(fan, 0); });
  }

  function enhance() {
    try {
      var quiz = app.querySelector(".quiz"); if (!quiz || quiz.querySelector(".nf")) return;
      var it = BY[st.order[st.idx]], stmt = quiz.querySelector(".statement"); if (!it || !stmt) return;
      stmt.insertAdjacentHTML("afterend", build(it.axis));
      wire(quiz.querySelector(".nf-fan")); sync();
    } catch (err) { /* if anything fails, bring the old input back */
      if (css.parentNode) css.parentNode.removeChild(css);
      if (window.console) console.warn("[NeoAxes fan] switched off:", err);
    }
  }
  document.addEventListener("click", function (e) { if (e.target.closest && e.target.closest(".nf-p")) sync(); });
  document.addEventListener("keydown", function () { setTimeout(function () { if (st.screen === "quiz") sync(); }, 0); });
  new MutationObserver(enhance).observe(app, { childList: true });
  enhance();
})();
