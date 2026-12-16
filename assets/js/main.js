/* Datri — small progressive enhancements. The page works without this file. */
(function () {
  "use strict";

  var root = document.documentElement;
  var reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- Theme toggle ---------- */
  function syncThemeUI() {
    var dark = root.dataset.theme === "dark";
    document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
      btn.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
    });
    document.querySelectorAll('meta[name="theme-color"]').forEach(function (m) {
      m.setAttribute("content", dark ? "#0d0d0f" : "#f8f7f4");
    });
  }
  function setTheme(t) {
    root.dataset.theme = t;
    try {
      localStorage.setItem("theme", t);
    } catch (e) {}
    syncThemeUI();
  }
  document.addEventListener("click", function (e) {
    if (!e.target.closest("[data-theme-toggle]")) return;
    var next = root.dataset.theme === "dark" ? "light" : "dark";
    if (document.startViewTransition && !reduceMotion.matches) {
      document.startViewTransition(function () {
        setTheme(next);
      });
    } else {
      setTheme(next);
    }
  });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", function (e) {
    var saved = null;
    try {
      saved = localStorage.getItem("theme");
    } catch (err) {}
    if (!saved) {
      root.dataset.theme = e.matches ? "dark" : "light";
      syncThemeUI();
    }
  });
  syncThemeUI();

  /* ---------- Specular highlight follows the pointer ---------- */
  if (!reduceMotion.matches && matchMedia("(hover: hover)").matches) {
    var raf = null;
    var last = null;
    document.addEventListener(
      "pointermove",
      function (e) {
        last = e;
        if (raf) return;
        raf = requestAnimationFrame(function () {
          raf = null;
          var glass = last.target.closest && last.target.closest(".glass");
          if (!glass) return;
          var r = glass.getBoundingClientRect();
          glass.style.setProperty("--mx", ((last.clientX - r.left) / r.width) * 100 + "%");
          glass.style.setProperty("--my", ((last.clientY - r.top) / r.height) * 100 + "%");
        });
      },
      { passive: true }
    );
  }

  /* ---------- Reveal on scroll ----------
     Content is visible by default. Only once this script is running does it
     add .reveal-ready, which lets sections fade in as they scroll into view.
     If the script never loads, nothing stays hidden. */
  var revealables = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion.matches) {
    root.classList.add("reveal-ready");
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.05 }
    );
    revealables.forEach(function (node, i) {
      // small stagger for things that start on screen
      node.style.transitionDelay = Math.min(i, 6) * 60 + "ms";
      io.observe(node);
    });
  } else {
    revealables.forEach(function (node) {
      node.classList.add("is-in");
    });
  }

  /* ---------- Dock: highlight the section you are reading ----------
     After a click, the highlight goes straight to the clicked item and stays
     there until the scroll finishes, instead of flicking through every
     section the page passes on the way. */
  var dock = document.querySelector(".dock");
  if (dock) {
    var spyLinks = Array.prototype.slice.call(dock.querySelectorAll("[data-spy]"));
    var spySections = spyLinks.map(function (a) {
      return document.getElementById(a.dataset.spy);
    });
    var lockedUntilScrollEnds = false;
    var unlockTimer = null;

    function setCurrent(id) {
      spyLinks.forEach(function (a) {
        if (a.dataset.spy === id) a.setAttribute("aria-current", "true");
        else a.removeAttribute("aria-current");
      });
    }
    function sectionInView() {
      // at the very bottom, the last section wins even if it is short
      var atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (atBottom) return spyLinks[spyLinks.length - 1].dataset.spy;
      var line = window.innerHeight * 0.35;
      var id = spyLinks[0].dataset.spy;
      spySections.forEach(function (sec, i) {
        if (sec && sec.getBoundingClientRect().top <= line) id = spyLinks[i].dataset.spy;
      });
      return id;
    }
    function unlockSoon() {
      clearTimeout(unlockTimer);
      unlockTimer = setTimeout(function () {
        lockedUntilScrollEnds = false;
        setCurrent(sectionInView());
      }, 180);
    }

    var spyRaf = null;
    window.addEventListener(
      "scroll",
      function () {
        if (lockedUntilScrollEnds) {
          // browsers without "scrollend": unlock once scrolling pauses
          if (!("onscrollend" in window)) unlockSoon();
          return;
        }
        if (spyRaf) return;
        spyRaf = requestAnimationFrame(function () {
          spyRaf = null;
          setCurrent(sectionInView());
        });
      },
      { passive: true }
    );
    window.addEventListener("scrollend", function () {
      if (lockedUntilScrollEnds) unlockSoon();
    });

    spyLinks.forEach(function (a) {
      a.addEventListener("click", function (e) {
        var id = a.dataset.spy;
        var target = document.getElementById(id);
        if (!target) return;
        e.preventDefault();
        setCurrent(id);
        lockedUntilScrollEnds = true;
        clearTimeout(unlockTimer);
        var behavior = reduceMotion.matches ? "auto" : "smooth";
        if (id === "top") window.scrollTo({ top: 0, behavior: behavior });
        else target.scrollIntoView({ behavior: behavior, block: "start" });
        history.replaceState(null, "", id === "top" ? location.pathname + location.search : "#" + id);
        // safety net in case no scroll happens (already there)
        unlockTimer = setTimeout(function () {
          lockedUntilScrollEnds = false;
        }, 1500);
      });
    });

    setCurrent(sectionInView());
  }

  /* ---------- Banner: draggable lens that drifts until touched ---------- */
  var wrap = document.querySelector(".scene-wrap");
  var lens = wrap && wrap.querySelector(".lens");
  var scene = wrap && wrap.querySelector("[data-scene]");
  var toggle = wrap && wrap.querySelector("[data-scene-toggle]");
  if (wrap && lens) {
    var pos = { x: 0, y: 0 };
    var drifting = !reduceMotion.matches;
    var visible = true;
    var t0 = performance.now();

    function bounds() {
      return {
        w: wrap.clientWidth - lens.offsetWidth,
        h: wrap.clientWidth * (260 / 640) - lens.offsetHeight
      };
    }
    function place(x, y) {
      var b = bounds();
      pos.x = Math.max(8, Math.min(b.w - 8, x));
      pos.y = Math.max(8, Math.min(b.h - 8, y));
      lens.style.setProperty("--lx", pos.x + "px");
      lens.style.setProperty("--ly", pos.y + "px");
    }
    function driftFrame(now) {
      if (!drifting) return;
      if (visible) {
        var b = bounds();
        var t = (now - t0) / 1000;
        // a slow figure-of-eight over the scene
        place(b.w * (0.5 + 0.36 * Math.sin(t * 0.32)), b.h * (0.5 + 0.32 * Math.sin(t * 0.64)));
      }
      requestAnimationFrame(driftFrame);
    }
    function stopDrift() {
      drifting = false;
      lens.classList.add("has-moved");
    }

    var b0 = bounds();
    place(b0.w * 0.5, b0.h * 0.5);
    if (drifting) requestAnimationFrame(driftFrame);

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
      }).observe(wrap);
    }

    var drag = null;
    lens.addEventListener("pointerdown", function (e) {
      stopDrift();
      lens.setPointerCapture(e.pointerId);
      lens.classList.add("is-dragging");
      drag = { dx: e.clientX - pos.x, dy: e.clientY - pos.y };
      e.preventDefault();
    });
    lens.addEventListener("pointermove", function (e) {
      if (!drag) return;
      place(e.clientX - drag.dx, e.clientY - drag.dy);
    });
    function endDrag() {
      drag = null;
      lens.classList.remove("is-dragging");
    }
    lens.addEventListener("pointerup", endDrag);
    lens.addEventListener("pointercancel", endDrag);
    lens.addEventListener("keydown", function (e) {
      var step = e.shiftKey ? 40 : 12;
      var moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
      var m = moves[e.key];
      if (!m) return;
      e.preventDefault();
      stopDrift();
      place(pos.x + m[0], pos.y + m[1]);
    });
    window.addEventListener("resize", function () {
      place(pos.x, pos.y);
    });

    if (toggle && scene) {
      function setPaused(p) {
        scene.classList.toggle("is-paused", p);
        toggle.setAttribute("aria-pressed", String(p));
        toggle.setAttribute("aria-label", p ? "Play animation" : "Pause animation");
        if (p) {
          drifting = false;
        } else if (!lens.classList.contains("has-moved") && !reduceMotion.matches) {
          drifting = true;
          requestAnimationFrame(driftFrame);
        }
      }
      toggle.addEventListener("click", function () {
        setPaused(toggle.getAttribute("aria-pressed") !== "true");
      });
      if (reduceMotion.matches) setPaused(true);
    }
  }

  /* ---------- Project rail ---------- */
  var rail = document.querySelector("[data-rail]");
  if (rail) {
    var prev = document.querySelector("[data-rail-prev]");
    var next = document.querySelector("[data-rail-next]");
    function step() {
      var card = rail.querySelector(".card");
      return card ? card.offsetWidth + 16 : rail.clientWidth * 0.8;
    }
    function update() {
      var max = rail.scrollWidth - rail.clientWidth - 2;
      if (prev) prev.disabled = rail.scrollLeft <= 2;
      if (next) next.disabled = rail.scrollLeft >= max;
    }
    if (prev)
      prev.addEventListener("click", function () {
        rail.scrollBy({ left: -step(), behavior: reduceMotion.matches ? "auto" : "smooth" });
      });
    if (next)
      next.addEventListener("click", function () {
        rail.scrollBy({ left: step(), behavior: reduceMotion.matches ? "auto" : "smooth" });
      });
    rail.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  /* ---------- Copy email ---------- */
  var toast = document.querySelector("[data-toast]");
  var toastTimer;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("is-shown");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove("is-shown");
    }, 2200);
  }
  document.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-copy]");
    if (!btn) return;
    var text = btn.getAttribute("data-copy");
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        function () {
          showToast("Email copied");
        },
        function () {
          showToast(text);
        }
      );
    } else {
      showToast(text);
    }
  });

  /* ---------- Live clock (India time) ---------- */
  var clock = document.querySelector("[data-clock]");
  if (clock && window.Intl) {
    var fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false
    });
    var tick = function () {
      clock.textContent = fmt.format(new Date());
    };
    tick();
    setInterval(tick, 1000);
  }
})();
