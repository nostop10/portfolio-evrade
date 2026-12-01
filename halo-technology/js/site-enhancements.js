/* Halo Technology Gabon — enhancers : Lenis (smooth scroll) + GSAP ScrollTrigger + Vanta (fond 3D)
   Bibliothèques vendored en local (assets/vendor). Aucune installation globale.
   Respecte prefers-reduced-motion et fournit un fallback si WebGL absent. */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasGsap = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
  var hasLenis = typeof window.Lenis !== "undefined";
  var hasVanta = typeof window.VANTA !== "undefined" && typeof window.VANTA.NET === "function";

  /* ---------------- Lenis : smooth scroll ---------------- */
  function initLenis() {
    if (!hasLenis || reduceMotion) return;
    var lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    window.__lenis = lenis;

    if (hasGsap) {
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
      gsap.ticker.lagSmoothing(0);
    } else {
      function raf(time) { lenis.raf(time); requestAnimationFrame(raf); }
      requestAnimationFrame(raf);
    }

    /* Ancres internes via Lenis */
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener("click", function (e) {
        var href = a.getAttribute("href");
        if (!href || href.length < 2) return;
        var target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        lenis.scrollTo(target, { offset: -80 });
      });
    });
  }

  /* ---------------- GSAP : micro-interactions ---------------- */
  function initGsap() {
    if (!hasGsap || reduceMotion) return;
    gsap.registerPlugin(ScrollTrigger);

    /* Parallax léger sur la photo hero (scrub) */
    var heroPhoto = document.querySelector(".hero-photo");
    if (heroPhoto) {
      gsap.to(heroPhoto, {
        yPercent: 6,
        ease: "none",
        scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
      });
    }

    /* Float idyllique des icônes « piliers » */
    document.querySelectorAll(".pillar-icon").forEach(function (icon) {
      gsap.to(icon, { y: -6, duration: 2.4, ease: "sine.inOut", yoyo: true, repeat: -1 });
    });

    /* Révélation des en-têtes de section au scroll */
    document.querySelectorAll(".section-head").forEach(function (head) {
      gsap.from(head.children, {
        y: 24, opacity: 0, duration: 0.7, ease: "power3.out", stagger: 0.1,
        scrollTrigger: { trigger: head, start: "top 85%", once: true }
      });
    });
  }

  /* ---------------- Vanta : fond 3D (hero) ---------------- */
  function supportsWebGL() {
    try {
      var c = document.createElement("canvas");
      return !!(window.WebGLRenderingContext &&
        (c.getContext("webgl") || c.getContext("experimental-webgl")));
    } catch (e) { return false; }
  }

  function initVanta() {
    var el = document.getElementById("vanta-bg");
    if (!el) return;
    if (reduceMotion || !supportsWebGL() || !hasVanta) {
      el.classList.add("is-fallback");
      return;
    }
    window.__vanta = VANTA.NET({
      el: el,
      mouseControls: true,
      touchControls: true,
      minHeight: 200,
      minWidth: 200,
      scale: 1.0,
      scaleMobile: 1.0,
      color: 0x2D6DE8,
      backgroundColor: 0x0A1B33,
      points: 14,
      maxDistance: 22,
      spacing: 18
    });
  }

  /* ---------------- 3D tilt sur l'image « À propos » ---------------- */
  function tilt3D() {
    if (!hasGsap || reduceMotion) return;
    document.querySelectorAll(".about-figure").forEach(function (fig) {
      fig.style.perspective = "900px";
      fig.addEventListener("mousemove", function (e) {
        var r = fig.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        gsap.to(fig, {
          rotationY: px * 16,
          rotationX: -py * 12,
          transformPerspective: 900,
          duration: 0.4,
          ease: "power2.out"
        });
      });
      fig.addEventListener("mouseleave", function () {
        gsap.to(fig, { rotationY: 0, rotationX: 0, duration: 0.6, ease: "power3.out" });
      });
    });
  }

  initLenis();
  initGsap();
  tilt3D();
  initVanta();
})();
