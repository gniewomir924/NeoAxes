/* NeoAxes mobile helpers. Load in <head>, before the other scripts, so the canvas code sees the capped value. */
(function () {
  "use strict";
  var coarse = !!(window.matchMedia && matchMedia("(pointer:coarse)").matches), small = Math.min(screen.width, screen.height) <= 820;
  if (!(coarse || small)) return;
  /* 1. cap canvas resolution: on a 3x phone screen the flower would otherwise redraw about 9 pixels for every CSS pixel.
        Only scripts that read devicePixelRatio are affected, text and SVG stay sharp. */
  try {
    var real = window.devicePixelRatio || 1;
    Object.defineProperty(window, "devicePixelRatio", { configurable: true, get: function () { return Math.min(real, 1.5); } });
  } catch (e) {}
  /* 2. a light tap of haptics when you set an answer on the fan (Android; iOS ignores it) */
  if (navigator.vibrate) document.addEventListener("pointerup", function (e) { if (e.target.closest && e.target.closest(".nf-fan,.nf-p")) navigator.vibrate(8); });
})();
