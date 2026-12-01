/* Halo Technology Gabon — interactions légères */
(function () {
  "use strict";

  document.documentElement.classList.add("js");

  /* Année de copyright */
  var yearEl = document.querySelector("[data-year]");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* Navigation mobile */
  var toggle = document.querySelector("[data-nav-toggle]");
  var nav = document.querySelector("[data-nav]");

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
    });

    /* fermer en choisissant un lien */
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Ouvrir le menu");
      });
    });

    /* fermer avec Échap */
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.focus();
      }
    });
  }

  /* Spotlight hero : suit la souris (desactive si reduced-motion) */
  var heroEl = document.querySelector(".hero");
  if (heroEl && !reduceMotion) {
    var heroBg = heroEl.querySelector(".hero-bg");
    heroEl.addEventListener("mousemove", function (e) {
      var rect = heroEl.getBoundingClientRect();
      heroBg.style.setProperty("--mx", ((e.clientX - rect.left) / rect.width * 100) + "%");
      heroBg.style.setProperty("--my", ((e.clientY - rect.top) / rect.height * 100) + "%");
    });
  }

  /* Le morph-text du hero est animé en CSS pur (VengeanceUI).
     reduced-motion est géré dans la feuille de style. */
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Compteurs animes sur les chiffres cles */
  function animateCount(el) {
    var target = parseInt(el.getAttribute("data-count"), 10) || 0;
    var suffix = el.getAttribute("data-suffix") || "";
    var duration = 1200;
    var start = null;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { animateCount(entry.target); io.unobserve(entry.target); }
      });
    }, { threshold: 0.5 });
    document.querySelectorAll("[data-count]").forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll("[data-count]").forEach(function (el) {
      el.textContent = el.getAttribute("data-count") + (el.getAttribute("data-suffix") || "");
    });
  }

  /* Barre de progression de lecture */
  var progress = document.querySelector("[data-progress]");
  var toTop = document.querySelector("[data-to-top]");

  function updateProgress() {
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    var p = max > 0 ? window.scrollY / max : 0;
    if (progress) progress.style.transform = "scaleX(" + p + ")";
    if (toTop) toTop.classList.toggle("is-visible", window.scrollY > 600);
  }
  window.addEventListener("scroll", updateProgress, { passive: true });
  updateProgress();

  if (toTop) {
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  }

  /* Animations reveal au scroll (desactivees si reduced-motion) */
  if (!reduceMotion && "IntersectionObserver" in window) {
    var revealEls = document.querySelectorAll("[data-reveal]");
    var revObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add("is-revealed"); revObserver.unobserve(entry.target); }
      });
    }, { threshold: 0.15 });
    revealEls.forEach(function (el) { revObserver.observe(el); });
  } else {
    document.querySelectorAll("[data-reveal]").forEach(function (el) { el.classList.add("is-revealed"); });
  }

  /* Carrousel cylindrique 3D (VengeanceUI) — autoplay + pause au survol */
  var cylinder = document.querySelector("[data-cylinder]");
  if (cylinder && !reduceMotion) {
    var track = cylinder.querySelector(".cylinder-track");
    var n = track.children.length;
    var angle = 360 / n;
    var rot = 0;
    var timer = null;
    var INTERVAL = 2000;

    function apply() {
      var clamped = ((rot % 360) + 360) % 360;
      track.style.transform = "rotateY(" + (-clamped) + "deg)";
    }
    function next() { rot += angle; apply(); }
    function prev() { rot -= angle; apply(); }

    function start() {
      stop();
      timer = setInterval(next, INTERVAL);
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }

    cylinder.querySelector("[data-cylinder-next]").addEventListener("click", function () { next(); start(); });
    cylinder.querySelector("[data-cylinder-prev]").addEventListener("click", function () { prev(); start(); });
    cylinder.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { next(); start(); e.preventDefault(); }
      if (e.key === "ArrowLeft") { prev(); start(); e.preventDefault(); }
    });

    cylinder.addEventListener("mouseenter", stop);
    cylinder.addEventListener("mouseleave", start);
    cylinder.addEventListener("focusin", stop);
    cylinder.addEventListener("focusout", start);

    start();
  }

  /* Header dynamique : elevation au scroll */
  var header = document.querySelector("[data-header]");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* Scrollspy : surligne le lien de section active */
  var sections = document.querySelectorAll("main section[id]");
  var navLinks = document.querySelectorAll(".nav-link");

  if (sections.length && navLinks.length) {
    var spy = function () {
      var pos = window.scrollY + 120;
      var current = "";
      sections.forEach(function (s) {
        if (pos >= s.offsetTop) current = s.id;
      });
      navLinks.forEach(function (link) {
        var active = link.getAttribute("href") === "#" + current;
        link.classList.toggle("is-active", active);
      });
    };
    window.addEventListener("scroll", spy, { passive: true });
    spy();
  }

  /* Formulaire : gestion d'envoi (démo). Remplacer par le endpoint réel. */
  var form = document.querySelector("[data-form]");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = form.querySelector(".form-msg-ok");
      var err = form.querySelector(".form-msg-err");

      /* Validation native déjà gérée par l'attribut required.
         Ici on simule l'envoi. Pour un vrai backend, POST vers un endpoint. */
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      try {
        var payload = new FormData(form);
        var body = new URLSearchParams(payload).toString();
        fetch(form.action, { method: "POST", body: body, headers: { "Content-Type": "application/x-www-form-urlencoded" } })
          .then(function (r) { return r.ok ? r.text() : Promise.reject(); })
          .then(function () { show(ok, err); form.reset(); })
          .catch(function () { show(err, ok); });
      } catch (ex) {
        /* hors réseau local : on considère l'envoi simulé comme réussi */
        show(ok, err);
        form.reset();
      }

      function show(a, b) {
        if (b) b.hidden = true;
        if (a) a.hidden = false;
      }
    });
  }
})();
