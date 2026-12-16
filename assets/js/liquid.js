/* ==========================================================================
   Liquid glass refraction.

   For every element with [data-liquid], this builds an SVG filter whose
   displacement map is shaped like that element (a rounded rectangle with a
   curved "bezel"). Used as a backdrop-filter, it bends whatever is behind the
   element near its edges, with a little colour fringing, like thick glass.

   Only Chromium supports SVG filters inside backdrop-filter, so other browsers
   keep the plain frosted glass from base.css.

   Options (data attributes on the element):
     data-liquid-scale   displacement strength in px (default 28; negative bends the other way)
     data-liquid-bezel   width of the curved edge: px, or a fraction (<1) of half the short side
     data-liquid-blur    blur applied after bending, px (default 2)
   ========================================================================== */
(function () {
  "use strict";

  var supported = "userAgentData" in navigator; // Chromium-based browsers
  var reduceTransparency = matchMedia("(prefers-reduced-transparency: reduce)");
  if (!supported || reduceTransparency.matches) return;

  var NS = "http://www.w3.org/2000/svg";
  var holder = document.createElementNS(NS, "svg");
  holder.setAttribute("width", "0");
  holder.setAttribute("height", "0");
  holder.setAttribute("aria-hidden", "true");
  holder.setAttribute("focusable", "false");
  holder.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
  var defs = document.createElementNS(NS, "defs");
  holder.appendChild(defs);
  document.body.appendChild(holder);

  var uid = 0;
  var states = new Map();

  function el(name, attrs) {
    var node = document.createElementNS(NS, name);
    for (var k in attrs) node.setAttribute(k, attrs[k]);
    return node;
  }

  /* Displacement map: red = x offset, green = y offset, 128 = no offset. */
  function buildMap(w, h, r, bezel) {
    var canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    var ctx = canvas.getContext("2d");
    var img = ctx.createImageData(w, h);
    var d = img.data;
    var hw = w / 2;
    var hh = h / 2;
    for (var y = 0; y < h; y++) {
      for (var x = 0; x < w; x++) {
        var px = x + 0.5 - hw;
        var py = y + 0.5 - hh;
        var ax = Math.abs(px);
        var ay = Math.abs(py);
        var qx = ax - (hw - r);
        var qy = ay - (hh - r);
        var dist, nx, ny;
        if (qx > 0 && qy > 0) {
          // in a rounded corner
          var len = Math.hypot(qx, qy) || 1;
          dist = r - len;
          nx = qx / len;
          ny = qy / len;
        } else if (qx > qy) {
          dist = hw - ax;
          nx = 1;
          ny = 0;
        } else {
          dist = hh - ay;
          nx = 0;
          ny = 1;
        }
        var R = 128;
        var G = 128;
        if (dist < bezel) {
          // 0 at the inner end of the bezel, 1 at the very edge; squared for a curved profile
          var t = 1 - Math.max(dist, 0) / bezel;
          var s = t * t;
          R = 128 - nx * Math.sign(px) * s * 127;
          G = 128 - ny * Math.sign(py) * s * 127;
        }
        var i = (y * w + x) * 4;
        d[i] = R;
        d[i + 1] = G;
        d[i + 2] = 128;
        d[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas.toDataURL();
  }

  var CHANNELS = [
    { k: 1, m: "1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" },
    { k: 0.93, m: "0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" },
    { k: 0.86, m: "0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" }
  ];

  function build(target) {
    var rect = target.getBoundingClientRect();
    var w = Math.max(2, Math.round(target.offsetWidth || rect.width));
    var h = Math.max(2, Math.round(target.offsetHeight || rect.height));
    var state = states.get(target);
    if (state && state.w === w && state.h === h) return;

    var cs = getComputedStyle(target);
    var r = Math.min(parseFloat(cs.borderTopLeftRadius) || 0, w / 2, h / 2);
    var scale = parseFloat(target.dataset.liquidScale || "28");
    var bezelOpt = parseFloat(target.dataset.liquidBezel || "0");
    var half = Math.min(w, h) / 2;
    var bezel = bezelOpt ? (bezelOpt < 1 ? bezelOpt * half : bezelOpt) : Math.min(16, half * 0.7);
    var blur = target.dataset.liquidBlur || "2";

    var id = state ? state.id : "liquid-" + ++uid;
    var old = document.getElementById(id);
    if (old) old.remove();

    var filter = el("filter", {
      id: id,
      x: "0",
      y: "0",
      width: String(w),
      height: String(h),
      filterUnits: "userSpaceOnUse",
      primitiveUnits: "userSpaceOnUse",
      "color-interpolation-filters": "sRGB"
    });
    filter.appendChild(
      el("feImage", {
        href: buildMap(w, h, r, bezel),
        x: "0",
        y: "0",
        width: String(w),
        height: String(h),
        preserveAspectRatio: "none",
        result: "map"
      })
    );
    CHANNELS.forEach(function (c, n) {
      filter.appendChild(
        el("feDisplacementMap", {
          in: "SourceGraphic",
          in2: "map",
          scale: String(scale * c.k),
          xChannelSelector: "R",
          yChannelSelector: "G",
          result: "d" + n
        })
      );
      filter.appendChild(el("feColorMatrix", { in: "d" + n, type: "matrix", values: c.m, result: "c" + n }));
    });
    filter.appendChild(el("feBlend", { in: "c0", in2: "c1", mode: "screen", result: "c01" }));
    filter.appendChild(el("feBlend", { in: "c01", in2: "c2", mode: "screen" }));
    defs.appendChild(filter);

    var value = "url(#" + id + ") blur(" + blur + "px) saturate(170%) brightness(1.05)";
    target.style.backdropFilter = value;
    target.style.webkitBackdropFilter = value;
    states.set(target, { id: id, w: w, h: h });
  }

  var ro = new ResizeObserver(function (entries) {
    entries.forEach(function (entry) {
      build(entry.target);
    });
  });

  function init() {
    document.documentElement.classList.add("liquid");
    document.querySelectorAll("[data-liquid]").forEach(function (node) {
      build(node);
      ro.observe(node);
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
