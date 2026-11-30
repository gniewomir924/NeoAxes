/* NeoMind art: an original line illustration for each thought experiment, drawn in code.
   NeoMindArt(id) returns a full <svg>. Colors come from the page: the stroke is currentColor. */
(function () {
  "use strict";
  var A = {}, SEED = { fork: 3, stranger: 7, swap: 11, mary: 5, envelope: 13, brain: 17, sim: 19, clash: 23, mountain: 29, pluto: 31, promise: 37, bridge: 41, court: 43, tablet: 47, silence: 53, easel: 59 };

  /* a small person: head and shoulders, drawn around (x, y) */
  function P(x, y, s, c, o) {
    return '<g class="' + (c || "") + '"' + (o != null ? ' opacity="' + o + '"' : "") + ' transform="translate(' + x + " " + y + ") scale(" + s + ')"><circle cy="-34" r="13"/><path d="M-25 38C-25 2-13-14 0-14S25 2 25 38"/></g>';
  }
  function stars(seed, n) {
    var r = seed * 977, h = "", i, x, y, s;
    function nx() { r = (r * 9301 + 49297) % 233280; return r / 233280; }
    for (i = 0; i < n; i++) { x = nx() * 640; y = nx() * 200; s = 0.5 + nx() * 1.3; h += '<circle class="st" cx="' + x.toFixed(0) + '" cy="' + y.toFixed(0) + '" r="' + s.toFixed(1) + '"/>'; }
    return h;
  }

  A.fork = P(190, 128, 1.5) + P(450, 128, 1.5, "ghost") + '<path class="scan" d="M320 22V182"/><path class="dash" d="M250 96H390"/><path d="M252 96l10-6M252 96l10 6M388 96l-10-6M388 96l-10 6"/>';

  A.stranger = '<path d="M318 26a20 20 0 1 0 22 28 16 16 0 0 1-22-28z"/>' + P(100, 130, 1.4) + P(228, 130, 1.4, "", 0.75) + P(356, 130, 1.4, "ghost", 0.5) +
    '<rect class="ghost" x="470" y="72" width="54" height="54" rx="15" opacity=".65"/><path class="ghost" d="M444 168c0-30 14-48 53-48s53 18 53 48" opacity=".65"/>';

  (function () {
    var h = '<path class="dash" d="M70 100H590"/>', i;
    for (i = 0; i < 9; i++) h += '<rect x="' + (56 + i * 64) + '" y="82" width="36" height="36" rx="' + (18 - i * 2) + '"/>';
    A.swap = h + '<circle class="pulse fillc" cx="56" cy="100" r="4"/>';
  })();

  A.mary = '<rect class="mono" x="130" y="34" width="210" height="136" rx="8"/><path class="mono ghost" d="M130 78H340M130 122H340"/>' + P(235, 140, 0.95, "mono") +
    '<path class="dash" d="M346 102H440"/><path d="M432 96l10 6-10 6"/><circle class="red pulse2" cx="508" cy="102" r="28"/><circle class="red" cx="508" cy="102" r="11" style="fill:none"/><path class="red" d="M508 130v34M508 150c-14-2-20-8-22-16M508 146c12-2 18-8 20-14"/>';

  A.envelope = '<path d="M320 188V122M320 122L196 36M320 122L444 36"/><circle cx="196" cy="36" r="7"/><circle cx="444" cy="36" r="7"/><rect x="290" y="130" width="60" height="40" rx="5" class="glowbox"/><path d="M290 136l30 22 30-22"/>' + P(110, 150, 0.9, "ghost") + P(530, 150, 0.9, "ghost");

  (function () {
    var h = "", i;
    for (i = 0; i < 8; i++) h += '<path d="M' + (190 + 24 * Math.cos(i * 0.785)).toFixed(1) + " " + (100 + 24 * Math.sin(i * 0.785)).toFixed(1) + "L" + (190 + 34 * Math.cos(i * 0.785)).toFixed(1) + " " + (100 + 34 * Math.sin(i * 0.785)).toFixed(1) + '" class="gear"/>';
    A.brain = '<circle cx="190" cy="100" r="62"/><circle class="gear" cx="190" cy="100" r="24" stroke-dasharray="7 5"/>' + h + '<circle cx="190" cy="100" r="8"/><path class="dash" d="M262 100H356"/><path d="M348 94l10 6-10 6"/><path d="M480 36V172M418 60H542M418 60l-24 58h48zM542 60l-24 58h48zM452 172h56"/>';
  })();

  A.sim = '<path d="M226 76Q320 6 414 76Q320 146 226 76z"/><circle cx="320" cy="76" r="25"/><circle class="fillc" cx="320" cy="76" r="9"/><path class="dash" d="M40 158H600M70 174H570M104 190H536"/><path class="dash" d="M190 150L110 200M255 150L225 200M320 150V200M385 150L415 200M450 150L530 200"/><path d="M300 128l20-9 20 9-20 9zM300 128v18l20 9v-18M340 128v18l-20 9"/>';

  A.clash = '<path d="M80 164L186 54L292 164z"/><circle class="dash" cx="186" cy="124" r="24"/><path class="dash" d="M186 54V164"/><path d="M322 88h44M322 112h44M358 72l-28 56"/><path d="M416 46h66M438 46v46L394 160h130L482 92V46"/><path class="dash" d="M408 140h116"/><circle cx="444" cy="150" r="4"/><circle cx="470" cy="144" r="3"/>';

  A.mountain = '<path d="M60 170L196 66L268 130L350 80L580 170z"/><path class="ghost" d="M196 66l-26 30 26-10 22 12zM350 80l-22 26 22-8 18 10z"/><g class="blink"><path d="M280 40Q330 6 380 40Q330 74 280 40z"/><circle cx="330" cy="40" r="9"/></g><path class="dash" d="M40 172H600"/>';

  (function () {
    var h = '<path class="dash" d="M0 100H640"/><circle cx="14" cy="100" r="46"/>', xs = [[120, 9], [190, 13], [262, 15], [338, 11]], i;
    for (i = 0; i < xs.length; i++) h += '<circle cx="' + xs[i][0] + '" cy="100" r="' + xs[i][1] + '"/>';
    A.pluto = h + '<circle cx="432" cy="100" r="27"/><ellipse cx="432" cy="100" rx="44" ry="9" transform="rotate(-14 432 100)"/><circle cx="516" cy="100" r="8"/><path class="dash" d="M556 34V166"/><circle class="ghost" cx="596" cy="100" r="5"/>';
  })();

  A.promise = '<path d="M60 78L136 38L212 78zM76 86V148M106 86V148M136 86V148M166 86V148M196 86V148M52 156H220"/><path class="dash" d="M228 102H286"/><rect x="294" y="68" width="56" height="70" rx="9"/><path d="M306 88h32M306 104h32M306 120h18"/><path class="dash" d="M358 102H446"/><circle cx="504" cy="102" r="50"/><path d="M504 74V130M476 102H532"/>';

  (function () {
    var h = '<path d="M20 74H620M20 58H620"/>' + P(320, 44, 0.62) + '<path d="M20 172H620"/><rect x="104" y="138" width="66" height="26" rx="5"/><circle cx="122" cy="168" r="5"/><circle cx="154" cy="168" r="5"/><path class="dash" d="M40 150h50M52 140h38"/>', i;
    for (i = 0; i < 5; i++) h += P(420 + i * 34, 160, 0.4);
    A.bridge = h;
  })();

  A.court = '<circle cx="190" cy="100" r="70"/><path d="M120 100H260M190 30Q148 100 190 170M190 30Q232 100 190 170M134 62Q190 80 246 62M134 138Q190 120 246 138" class="ghost"/><circle cx="410" cy="100" r="48"/><path class="dash" d="M376 66l68 68M376 134l68-68"/><path class="dash" d="M262 100H350"/><path d="M342 94l10 6-10 6"/>' + P(552, 134, 0.95) + '<path class="dash" d="M524 82L462 100"/>';

  (function () {
    var h = '<circle cx="130" cy="96" r="26"/>', i;
    for (i = 0; i < 8; i++) h += '<path d="M' + (130 + 34 * Math.cos(i * 0.785)).toFixed(1) + " " + (96 + 34 * Math.sin(i * 0.785)).toFixed(1) + "L" + (130 + 46 * Math.cos(i * 0.785)).toFixed(1) + " " + (96 + 46 * Math.sin(i * 0.785)).toFixed(1) + '"/>';
    A.tablet = h + '<path d="M296 162V90a24 24 0 0 1 48 0v72z"/><path d="M308 104h24M308 120h24M308 136h24"/><path d="M512 60l11 24 26 3-19 18 5 26-23-13-23 13 5-26-19-18 26-3z"/><path class="dash" d="M176 144C230 198 410 198 470 140"/><path d="M462 134l10 6-12 4"/><path class="dash" d="M180 52C236 4 412 4 466 56"/><path d="M186 46l-10 6 12 4"/>';
  })();

  A.silence = '<ellipse class="dash" cx="320" cy="62" rx="130" ry="26" transform="rotate(-18 320 62)"/><ellipse class="dash" cx="320" cy="62" rx="84" ry="16" transform="rotate(-18 320 62)"/><circle class="fillc" cx="320" cy="62" r="5"/><path d="M0 190Q320 140 640 190"/>' + P(320, 140, 0.55);

  A.easel = P(130, 130, 1.3) + '<path d="M236 172L292 52L348 172M292 52V34M258 122H326"/><rect x="258" y="68" width="68" height="52" rx="3"/><path d="M270 108q10-28 22-8t22-10"/><circle class="ghost" cx="480" cy="98" r="48"/><path class="ghost" d="M432 98h96M480 50c-24 24-24 72 0 96M480 50c24 24 24 72 0 96"/><path class="dash" d="M370 100H420"/>';

  window.NeoMindArt = function (id) {
    return '<svg viewBox="0 0 640 200" role="img" aria-label="Illustration for the thought experiment" preserveAspectRatio="xMidYMid meet">' + stars(SEED[id] || 1, 34) + (A[id] || "") + "</svg>";
  };
})();
