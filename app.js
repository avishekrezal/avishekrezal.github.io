document.addEventListener("DOMContentLoaded", function() {
  var root = document.documentElement;
  var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasGsap = Boolean(window.gsap && window.ScrollTrigger);
  var lenis = null;

  // Preloader dismissal: fill bar first, then fade to page
  (function() {
    var preloader = document.getElementById("preloader") || document.querySelector(".preloader");
    var bar = preloader ? preloader.querySelector(".loader-bar") : null;
    if (!preloader) return;

    function finishPreloader() {
      preloader.classList.add("hidden");
    }

    if (prefersReducedMotion) {
      finishPreloader();
      return;
    }

    var hiddenTriggered = false;
    function triggerFadeOut() {
      if (hiddenTriggered) return;
      hiddenTriggered = true;
      setTimeout(finishPreloader, 100);
    }

    if (bar) {
      bar.addEventListener("animationend", function() {
        triggerFadeOut();
      }, { once: true });
    }

    // Matches 0.85s fillBar duration + small buffer, and guarantees dismissal
    setTimeout(triggerFadeOut, 950);
    setTimeout(finishPreloader, 1800);
  })();

  // Theme switcher
  var themeBtn = document.getElementById("theme");
  var themeMeta = document.querySelector('meta[name="theme-color"]');

  function applyTheme(nextTheme) {
    root.dataset.theme = nextTheme;
    if (themeMeta) {
      themeMeta.content = nextTheme === "light" ? "#f5f4f1" : "#0b0b0b";
    }
    if (themeBtn) {
      themeBtn.setAttribute(
        "aria-label",
        nextTheme === "light" ? "Switch to dark theme" : "Switch to light theme"
      );
    }
  }

  function transitionTheme(nextTheme) {
    if (nextTheme === root.dataset.theme) return;
    if (prefersReducedMotion) {
      applyTheme(nextTheme);
      return;
    }
    if (document.startViewTransition) {
      document.startViewTransition(function() {
        applyTheme(nextTheme);
      }).ready.catch(function() {});
    } else {
      root.classList.add("theme-fade");
      applyTheme(nextTheme);
      setTimeout(function() {
        root.classList.remove("theme-fade");
      }, 600);
    }
  }

  applyTheme(root.dataset.theme || "light");

  if (themeBtn) {
    themeBtn.addEventListener("click", function() {
      var nextTheme = root.dataset.theme === "light" ? "dark" : "light";
      transitionTheme(nextTheme);
      try { localStorage.setItem("theme", nextTheme); } catch (err) {}
    });
  }

  try {
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", function(e) {
      var stored = null;
      try { stored = localStorage.getItem("theme"); } catch (err) {}
      if (!stored) {
        transitionTheme(e.matches ? "dark" : "light");
      }
    });
  } catch (err) {}

  // Mobile navigation drawer
  var burgerBtn = document.getElementById("burger");
  var menuNav = document.getElementById("menu");
  var menuOpenScrollY = 0;

  function setMenuOpen(isOpen) {
    if (!burgerBtn || !menuNav) return;
    menuNav.classList.toggle("open", isOpen);
    burgerBtn.setAttribute("aria-expanded", String(isOpen));
    if (isOpen) {
      menuOpenScrollY = window.scrollY;
    }
  }

  if (burgerBtn && menuNav) {
    burgerBtn.addEventListener("click", function() {
      setMenuOpen(!menuNav.classList.contains("open"));
    });
  }

  document.addEventListener("keydown", function(e) {
    if (e.key === "Escape") {
      setMenuOpen(false);
    }
  });

  window.addEventListener("scroll", function() {
    if (menuNav && menuNav.classList.contains("open") && Math.abs(window.scrollY - menuOpenScrollY) > 6) {
      setMenuOpen(false);
    }
  }, { passive: true });

  // Smooth scrolling via Lenis + GSAP ScrollTrigger sync
  if (window.Lenis && !prefersReducedMotion) {
    lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true });
    if (hasGsap) {
      window.gsap.registerPlugin(window.ScrollTrigger);
      lenis.on("scroll", window.ScrollTrigger.update);
      window.gsap.ticker.add(function(time) {
        lenis.raf(time * 1000);
      });
      window.gsap.ticker.lagSmoothing(0);
    } else {
      requestAnimationFrame(function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
      });
    }
  }

  document.querySelectorAll('a[href^="#"]').forEach(function(anchor) {
    anchor.addEventListener("click", function(e) {
      var targetSelector = anchor.getAttribute("href");
      var targetEl = targetSelector === "#top" ? 0 : document.querySelector(targetSelector);
      setMenuOpen(false);
      if (lenis && (targetEl === 0 || targetEl)) {
        e.preventDefault();
        lenis.scrollTo(targetEl, { offset: targetEl === 0 ? 0 : -76 });
      }
    });
  });

  // Hero typewriter loop
  var roles = ["Visual storyteller", "Cinematographer", "Colorist", "Web developer"];
  var typedEl = document.getElementById("typed");
  var roleIndex = 0;
  var charIndex = 0;
  var isDeleting = false;

  function stepTypewriter() {
    if (!typedEl) return;
    var currentWord = roles[roleIndex];
    typedEl.textContent = currentWord.slice(0, charIndex);

    if (!isDeleting && charIndex === currentWord.length) {
      isDeleting = true;
      setTimeout(stepTypewriter, 1700);
      return;
    }
    if (isDeleting && charIndex === 0) {
      isDeleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
      setTimeout(stepTypewriter, 350);
      return;
    }

    charIndex += isDeleting ? -1 : 1;
    setTimeout(stepTypewriter, isDeleting ? 35 : 75);
  }

  if (prefersReducedMotion) {
    var caret = document.querySelector(".caret");
    if (caret) caret.hidden = true;
  } else if (typedEl) {
    typedEl.textContent = "";
    setTimeout(stepTypewriter, 600);
  }

  // Concentric orbit dots around portrait center (270, 270)
  var dot1 = document.getElementById("orbit-dot-1");
  var dot2 = document.getElementById("orbit-dot-2");
  var cx = 270, cy = 270, r1 = 224, r2 = 252;

  function setOrbitAngles(ang1Rad, ang2Rad) {
    if (dot1) {
      dot1.setAttribute("cx", (cx + r1 * Math.cos(ang1Rad)).toFixed(2));
      dot1.setAttribute("cy", (cy + r1 * Math.sin(ang1Rad)).toFixed(2));
    }
    if (dot2) {
      dot2.setAttribute("cx", (cx + r2 * Math.cos(ang2Rad)).toFixed(2));
      dot2.setAttribute("cy", (cy + r2 * Math.sin(ang2Rad)).toFixed(2));
    }
  }

  setOrbitAngles(-Math.PI / 4, (3 * Math.PI) / 4);

  if (!prefersReducedMotion && (dot1 || dot2)) {
    var orbitStart = performance.now();
    function stepOrbits(now) {
      var elapsedSec = (now - orbitStart) / 1000;
      var a1 = -Math.PI / 4 + elapsedSec * ((2 * Math.PI) / 18);
      var a2 = (3 * Math.PI) / 4 - elapsedSec * ((2 * Math.PI) / 24);
      setOrbitAngles(a1, a2);
      requestAnimationFrame(stepOrbits);
    }
    requestAnimationFrame(stepOrbits);
  }

  // Scroll reveal animations
  var fadeEls = document.querySelectorAll(".fade");
  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    var observer = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14, rootMargin: "0px 0px -40px 0px" });

    fadeEls.forEach(function(el) {
      observer.observe(el);
    });
  } else {
    fadeEls.forEach(function(el) {
      el.classList.add("in");
    });
  }
});