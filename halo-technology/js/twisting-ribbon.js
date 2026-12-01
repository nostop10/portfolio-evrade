/* ============================================================
   TwistingRibbon — version vanilla JS
   Port du composant shadcn ®VengeanceUI
   (https://raw.githubusercontent.com/Ashutoshx7/VengeanceUI/
    main/public/r/twisting-ribbon.json)
   Utilisation : <div class="twisting-ribbon" data-twisting-ribbon></div>
   Options optionnelles via attributs data-* :
     data-segments, data-wave-speed, data-wave-amplitude,
     data-twist-cycles, data-light-face, data-light-fold-a,
     data-light-fold-b, data-light-fold-c, data-dark-face,
     data-dark-fold-a, data-dark-fold-b, data-dark-fold-c
   ============================================================ */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function hexToRgb(hex) {
    hex = String(hex || "").replace(/^#/, "");
    if (hex.length === 3) hex = hex.split("").map(function (c) { return c + c; }).join("");
    var num = parseInt(hex, 16);
    if (isNaN(num)) return [0, 0, 0];
    return [num >> 16, (num >> 8) & 255, num & 255];
  }

  function lerpColor(a, b, f) {
    return [
      Math.round(a[0] + (b[0] - a[0]) * f),
      Math.round(a[1] + (b[1] - a[1]) * f),
      Math.round(a[2] + (b[2] - a[2]) * f)
    ];
  }

  function init(host) {
    var canvas = document.createElement("canvas");
    canvas.className = "twisting-ribbon__canvas";
    host.appendChild(canvas);

    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    var segments = parseInt(host.getAttribute("data-segments"), 10) || 400;
    var waveSpeed = parseFloat(host.getAttribute("data-wave-speed")) || 0.018;
    var waveAmplitude = parseFloat(host.getAttribute("data-wave-amplitude")) || 1;
    var twistCycles = parseInt(host.getAttribute("data-twist-cycles"), 10) || 6;

    function colorOf(attr, fallback) {
      var v = host.getAttribute(attr);
      return v ? hexToRgb(v) : fallback;
    }

    // Palettes (défauts alignés sur l'identité Halo Technology)
    var L_FACE = colorOf("data-light-face", hexToRgb("#2D6DE8"));
    var L_FOLD_A = colorOf("data-light-fold-a", hexToRgb("#14A6C4"));
    var L_FOLD_B = colorOf("data-light-fold-b", hexToRgb("#33BF82"));
    var L_FOLD_C = colorOf("data-light-fold-c", hexToRgb("#CBA022"));
    var D_FACE = colorOf("data-dark-face", hexToRgb("#2D6DE8"));
    var D_FOLD_A = colorOf("data-dark-fold-a", hexToRgb("#14A6C4"));
    var D_FOLD_B = colorOf("data-dark-fold-b", hexToRgb("#33BF82"));
    var D_FOLD_C = colorOf("data-dark-fold-c", hexToRgb("#CBA022"));

    var SINGN = 14;
    var X_SCALE = 1.4;
    var X_OFFSET = 0.2;
    var WAVE1_FREQ = 3.5;
    var WAVE1_TIME = 0.7;
    var WAVE1_AMP = 110 * waveAmplitude;
    var WAVE2_FREQ = 7.0;
    var WAVE2_TIME = 1.1;
    var WAVE2_AMP = 30 * waveAmplitude;
    var TWIST_TIME = 0.5;
    var COLOR_CYCLE_FREQ = 2.0;
    var COLOR_CYCLE_SPEED = 0.3;
    var FACE_GAMMA = 1.2;
    var SHADOW_X = 4;
    var SHADOW_Y = 7;
    var EDGE_MIN = 0.08;
    var EDGE_W = 0.5;

    var width = 0;
    var height = 0;
    var t = 0;
    var rafId = null;

    function isDark() {
      return document.documentElement.classList.contains("dark");
    }

    function resize() {
      width = host.clientWidth || host.parentElement.clientWidth || 1;
      height = host.clientHeight || host.parentElement.clientHeight || 1;
      canvas.width = width * window.devicePixelRatio;
      canvas.height = height * window.devicePixelRatio;
      canvas.style.width = width + "px";
      canvas.style.height = height + "px";
      ctx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
    }

    function buildSpine(time) {
      var pts = [];
      var i;
      for (i = 0; i <= segments; i++) {
        var progress = i / segments;
        pts.push({
          x: progress * width * X_SCALE - width * X_OFFSET,
          y: height / 2 +
            Math.sin(progress * Math.PI * WAVE1_FREQ + time * WAVE1_TIME) * WAVE1_AMP +
            Math.sin(progress * Math.PI * WAVE2_FREQ + time * WAVE2_TIME) * WAVE2_AMP
        });
      }
      return pts;
    }

    function buildNormals(pts) {
      var last = pts.length - 1;
      return pts.map(function (_, i) {
        var dx = i === 0 ? pts[1].x - pts[0].x
          : i === last ? pts[last].x - pts[last - 1].x
          : pts[i + 1].x - pts[i - 1].x;
        var dy = i === 0 ? pts[1].y - pts[0].y
          : i === last ? pts[last].y - pts[last - 1].y
          : pts[i + 1].y - pts[i - 1].y;
        var len = Math.sqrt(dx * dx + dy * dy) || 1;
        return { nx: -dy / len, ny: dx / len };
      });
    }

    function buildEdges(pts, normals, time) {
      var tops = [];
      var bots = [];
      var twists = [];
      var i;
      for (i = 0; i <= segments; i++) {
        var twist = Math.cos((i / segments) * Math.PI * twistCycles + time * TWIST_TIME);
        var w = SINGN * Math.abs(twist);
        var sign = twist >= 0 ? 1 : -1;
        twists.push(twist);
        tops.push({ x: pts[i].x + normals[i].nx * w * sign, y: pts[i].y + normals[i].ny * w * sign });
        bots.push({ x: pts[i].x - normals[i].nx * w * sign, y: pts[i].y - normals[i].ny * w * sign });
      }
      return { tops: tops, bots: bots, twists: twists };
    }

    function getFoldColor(frac, time, dark) {
      var cycle = (((frac * COLOR_CYCLE_FREQ + time * COLOR_CYCLE_SPEED) % 1) + 1) % 1;
      var a = dark ? D_FOLD_A : L_FOLD_A;
      var b = dark ? D_FOLD_B : L_FOLD_B;
      var c = dark ? D_FOLD_C : L_FOLD_C;
      if (cycle < 1 / 3) return lerpColor(a, b, cycle * 3);
      if (cycle < 2 / 3) return lerpColor(b, c, (cycle - 1 / 3) * 3);
      return lerpColor(c, a, (cycle - 2 / 3) * 3);
    }

    function getRibbonColor(frac, twist, time, dark) {
      var fold = getFoldColor(frac, time, dark);
      var face = dark ? D_FACE : L_FACE;
      var facedness = Math.pow(Math.abs(twist), FACE_GAMMA);
      return lerpColor(fold, face, facedness);
    }

    function drawQuad(ax, ay, bx, by, cx, cy, dx, dy) {
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.lineTo(cx, cy);
      ctx.lineTo(dx, dy);
      ctx.closePath();
      ctx.fill();
    }

    function drawShadow(tops, bots, dark) {
      var color = dark ? [0, 0, 0] : [80, 60, 40];
      var alpha = dark ? 120 / 255 : 14 / 255;
      ctx.fillStyle = "rgba(" + color[0] + "," + color[1] + "," + color[2] + "," + alpha + ")";
      for (var i = 0; i < segments; i++) {
        drawQuad(
          tops[i].x + SHADOW_X, tops[i].y + SHADOW_Y,
          tops[i + 1].x + SHADOW_X, tops[i + 1].y + SHADOW_Y,
          bots[i + 1].x + SHADOW_X, bots[i + 1].y + SHADOW_Y,
          bots[i].x + SHADOW_X, bots[i].y + SHADOW_Y
        );
      }
    }

    function drawRibbon(tops, bots, twists, time, dark) {
      var edgeColor = dark ? [255, 255, 255] : [0, 0, 0];
      var edgeAlpha = dark ? 30 / 255 : 22 / 255;
      for (var i = 0; i < segments; i++) {
        var col = getRibbonColor(i / segments, twists[i], time, dark);
        ctx.fillStyle = "rgb(" + col[0] + "," + col[1] + "," + col[2] + ")";
        drawQuad(
          tops[i].x, tops[i].y,
          tops[i + 1].x, tops[i + 1].y,
          bots[i + 1].x, bots[i + 1].y,
          bots[i].x, bots[i].y
        );
        if (Math.abs(twists[i]) > EDGE_MIN) {
          ctx.strokeStyle = "rgba(" + edgeColor[0] + "," + edgeColor[1] + "," + edgeColor[2] + "," + edgeAlpha + ")";
          ctx.lineWidth = EDGE_W;
          ctx.beginPath();
          ctx.moveTo(tops[i].x, tops[i].y);
          ctx.lineTo(tops[i + 1].x, tops[i + 1].y);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(bots[i].x, bots[i].y);
          ctx.lineTo(bots[i + 1].x, bots[i + 1].y);
          ctx.stroke();
        }
      }
    }

    function render() {
      ctx.clearRect(0, 0, width, height);
      t += waveSpeed;
      var dark = isDark();
      var pts = buildSpine(t);
      var normals = buildNormals(pts);
      var edge = buildEdges(pts, normals, t);
      drawShadow(edge.tops, edge.bots, dark);
      drawRibbon(edge.tops, edge.bots, edge.twists, t, dark);
      rafId = requestAnimationFrame(render);
    }

    function start() {
      stop();
      render();
    }

    function stop() {
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    }

    window.addEventListener("resize", resize);
    resize();

    if (reduceMotion) {
      // Image fixe : une seule frame
      t = 1;
      var pts = buildSpine(t);
      var normals = buildNormals(pts);
      var edges = buildEdges(pts, normals, t);
      drawShadow(edges.tops, edges.bots, isDark());
      drawRibbon(edges.tops, edges.bots, edges.twists, t, isDark());
    } else {
      start();
    }

    // Cleanup à la destruction (observé par un MutationObserver léger)
    host._ribbonCleanup = function () {
      stop();
      window.removeEventListener("resize", resize);
    };
  }

  var hosts = document.querySelectorAll("[data-twisting-ribbon]");
  Array.prototype.forEach.call(hosts, function (h) { init(h); });
})();
