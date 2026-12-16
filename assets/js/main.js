/* Datri — small progressive enhancements. The page works without this file. */
(function () {
  "use strict";

  var root = document.documentElement;
  var reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  var reduceTransparency = matchMedia("(prefers-reduced-transparency: reduce)");

  /* ---------- Theme toggle ---------- */
  function syncThemeButtons() {
    var dark = root.dataset.theme === "dark";
    document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
      btn.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
    });
    var meta = document.querySelectorAll('meta[name="theme-color"]');
    meta.forEach(function (m) {
      m.setAttribute("content", dark ? "#06070b" : "#eef1f7");
    });
  }
  function setTheme(t) {
    root.dataset.theme = t;
    try {
      localStorage.setItem("theme", t);
    } catch (e) {}
    syncThemeButtons();
  }
  document.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-theme-toggle]");
    if (!btn) return;
    var next = root.dataset.theme === "dark" ? "light" : "dark";
    if (document.startViewTransition && !reduceMotion.matches) {
      document.startViewTransition(function () {
        setTheme(next);
      });
    } else {
      setTheme(next);
    }
  });
  // follow the system while the visitor has not chosen a theme
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", function (e) {
    var saved = null;
    try {
      saved = localStorage.getItem("theme");
    } catch (err) {}
    if (!saved) {
      root.dataset.theme = e.matches ? "dark" : "light";
      syncThemeButtons();
    }
  });
  syncThemeButtons();

  /* ---------- Liquid refraction (Chromium supports SVG filters in backdrop-filter) ---------- */
  if ("userAgentData" in navigator && !reduceTransparency.matches) {
    root.classList.add("refract");
  }

  /* ---------- Specular highlight follows the pointer ---------- */
  if (!reduceMotion.matches && matchMedia("(hover: hover)").matches) {
    var pending = null;
    var lastEvent = null;
    document.addEventListener(
      "pointermove",
      function (e) {
        lastEvent = e;
        if (pending) return;
        pending = requestAnimationFrame(function () {
          pending = null;
          var el = lastEvent.target.closest && lastEvent.target.closest(".glass");
          if (!el) return;
          var r = el.getBoundingClientRect();
          el.style.setProperty("--mx", ((lastEvent.clientX - r.left) / r.width) * 100 + "%");
          el.style.setProperty("--my", ((lastEvent.clientY - r.top) / r.height) * 100 + "%");
        });
      },
      { passive: true }
    );
  }

  /* ---------- Reveal on scroll ---------- */
  var revealables = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion.matches) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    revealables.forEach(function (el) {
      io.observe(el);
    });
  } else {
    revealables.forEach(function (el) {
      el.classList.add("is-in");
    });
  }

  /* ---------- Navigation: mobile menu, compact on scroll, active section ---------- */
  var nav = document.querySelector(".nav");
  if (nav) {
    var menuBtn = nav.querySelector(".nav__menu");
    function closeMenu() {
      nav.classList.remove("is-open");
      if (menuBtn) {
        menuBtn.setAttribute("aria-expanded", "false");
        menuBtn.setAttribute("aria-label", "Open menu");
      }
    }
    if (menuBtn) {
      menuBtn.addEventListener("click", function () {
        var open = !nav.classList.contains("is-open");
        nav.classList.toggle("is-open", open);
        menuBtn.setAttribute("aria-expanded", String(open));
        menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      });
    }
    nav.querySelectorAll(".nav__links a").forEach(function (a) {
      a.addEventListener("click", closeMenu);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        closeMenu();
        menuBtn && menuBtn.focus();
      }
    });
    document.addEventListener("click", function (e) {
      if (nav.classList.contains("is-open") && !nav.contains(e.target)) closeMenu();
    });

    window.addEventListener(
      "scroll",
      function () {
        nav.classList.toggle("is-compact", window.scrollY > 40);
      },
      { passive: true }
    );

    var links = Array.prototype.slice.call(nav.querySelectorAll('.nav__links a[href^="#"]'));
    var sections = links
      .map(function (a) {
        return document.querySelector(a.getAttribute("href"));
      })
      .filter(Boolean);
    if ("IntersectionObserver" in window && sections.length) {
      var spy = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            links.forEach(function (a) {
              if (a.getAttribute("href") === "#" + entry.target.id) a.setAttribute("aria-current", "true");
              else a.removeAttribute("aria-current");
            });
          });
        },
        { rootMargin: "-45% 0px -50% 0px" }
      );
      sections.forEach(function (s) {
        spy.observe(s);
      });
    }
  }

  /* ---------- Project filters ---------- */
  var filterBar = document.querySelector(".filters");
  if (filterBar) {
    var status = document.getElementById("filter-status");
    filterBar.addEventListener("click", function (e) {
      var btn = e.target.closest("button[data-filter]");
      if (!btn) return;
      var f = btn.dataset.filter;
      filterBar.querySelectorAll("button").forEach(function (b) {
        b.setAttribute("aria-pressed", String(b === btn));
      });
      var shown = 0;
      document.querySelectorAll(".projects .project, .lab[data-cat]").forEach(function (card) {
        var match = f === "all" || card.dataset.cat === f;
        card.hidden = !match;
        if (match && card.classList.contains("project")) {
          shown++;
          card.classList.add("is-in");
        }
      });
      if (status) status.textContent = shown + " projects shown";
    });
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
          showToast("Email copied to clipboard");
        },
        function () {
          showToast(text);
        }
      );
    } else {
      showToast(text);
    }
  });

  /* ---------- Footer year ---------- */
  var year = document.querySelector("[data-year]");
  if (year) year.textContent = String(new Date().getFullYear());
})();
