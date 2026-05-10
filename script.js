/* ============================================================
   TOPAZ · script.js
   ============================================================ */
(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- Year ---------- */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Nav scroll state ---------- */
  const nav = document.getElementById("nav");
  const onScroll = () => {
    if (!nav) return;
    nav.classList.toggle("is-scrolled", window.scrollY > 20);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Mobile menu ---------- */
  const burger = document.querySelector(".nav__burger");
  const mobileMenu = document.getElementById("mobile-menu");
  const closeMobileMenu = () => {
    if (!burger || !mobileMenu) return;
    burger.classList.remove("is-open");
    burger.setAttribute("aria-expanded", "false");
    mobileMenu.classList.remove("is-open");
    mobileMenu.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  };
  if (burger && mobileMenu) {
    burger.addEventListener("click", () => {
      const open = !burger.classList.contains("is-open");
      burger.classList.toggle("is-open", open);
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      mobileMenu.classList.toggle("is-open", open);
      mobileMenu.setAttribute("aria-hidden", open ? "false" : "true");
      document.body.style.overflow = open ? "hidden" : "";
    });
    mobileMenu.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", closeMobileMenu)
    );
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeMobileMenu();
    });
  }

  /* ---------- Reveal on scroll ---------- */
  const revealEls = document.querySelectorAll("[data-anim='reveal']");
  if ("IntersectionObserver" in window && revealEls.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------- Active nav link on scroll ---------- */
  const sections = document.querySelectorAll("section[id]");
  const navLinks = document.querySelectorAll(".nav__menu a");
  if (sections.length && navLinks.length && "IntersectionObserver" in window) {
    const navIO = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navLinks.forEach((l) => {
              const href = l.getAttribute("href");
              l.classList.toggle("is-active", href === `#${id}`);
            });
          }
        });
      },
      { threshold: 0.4 }
    );
    sections.forEach((s) => navIO.observe(s));
  }

  /* ---------- 3D card tilt (desktop only) ---------- */
  if (isFinePointer && !prefersReducedMotion) {
    document.querySelectorAll("[data-tilt]").forEach((card) => {
      let raf = null;
      const onMove = (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        const rx = (0.5 - y) * 8;
        const ry = (x - 0.5) * 10;
        if (raf) cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          card.style.transform = `translateY(-6px) perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg)`;
        });
      };
      const reset = () => {
        if (raf) cancelAnimationFrame(raf);
        card.style.transform = "";
      };
      card.addEventListener("mousemove", onMove);
      card.addEventListener("mouseleave", reset);
    });
  }

  /* ---------- Cursor glow ---------- */
  if (isFinePointer && !prefersReducedMotion) {
    const glow = document.querySelector(".cursor-glow");
    if (glow) {
      let mx = window.innerWidth / 2;
      let my = window.innerHeight / 2;
      let cx = mx;
      let cy = my;
      window.addEventListener("mousemove", (e) => {
        mx = e.clientX;
        my = e.clientY;
      });
      const tick = () => {
        cx += (mx - cx) * 0.12;
        cy += (my - cy) * 0.12;
        glow.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`;
        requestAnimationFrame(tick);
      };
      tick();
    }
  }

  /* ---------- Hero parallax ---------- */
  if (!prefersReducedMotion) {
    const gem = document.querySelector(".hero__gem");
    const mesh = document.querySelector(".hero__mesh");
    let ticking = false;
    const update = () => {
      const y = window.scrollY;
      if (gem && y < window.innerHeight) {
        gem.style.transform = `translateY(${y * 0.18}px)`;
      }
      if (mesh && y < window.innerHeight) {
        mesh.style.transform = `translateY(${y * 0.08}px)`;
      }
      ticking = false;
    };
    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          window.requestAnimationFrame(update);
          ticking = true;
        }
      },
      { passive: true }
    );
  }

  /* ---------- Form: filled state + submit ---------- */
  const form = document.querySelector(".contact__form");
  if (form) {
    form.querySelectorAll("input, textarea, select").forEach((el) => {
      const sync = () => el.classList.toggle("is-filled", !!el.value);
      el.addEventListener("input", sync);
      el.addEventListener("change", sync);
      sync();
    });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      // Basic native validation — show success placeholder
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      const success = form.querySelector(".contact__form-success");
      if (success) {
        success.hidden = false;
        success.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      form.reset();
      form.querySelectorAll("input, textarea, select").forEach((el) =>
        el.classList.remove("is-filled")
      );
    });
  }

  /* ============================================================
     Accessibility panel
     ============================================================ */
  const a11yToggle = document.querySelector(".a11y-toggle");
  const a11yPanel = document.getElementById("a11y-panel");

  const STORAGE_KEY = "topaz_a11y_v1";
  const defaults = { fontScale: 1, contrast: false, motion: false, links: false };
  const state = Object.assign({}, defaults, readState());

  function readState() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    } catch {
      return {};
    }
  }
  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
  }
  function applyState() {
    document.documentElement.style.setProperty("--font-scale", state.fontScale);
    document.documentElement.dataset.contrast = state.contrast ? "high" : "";
    document.documentElement.dataset.motion = state.motion ? "reduced" : "";
    document.documentElement.dataset.links = state.links ? "emphasized" : "";

    document.querySelectorAll(".a11y-panel__switch").forEach((sw) => {
      const key = sw.dataset.toggle;
      if (key in state) {
        sw.setAttribute("aria-pressed", String(!!state[key]));
      }
    });
  }
  applyState();

  if (a11yToggle && a11yPanel) {
    a11yToggle.addEventListener("click", () => {
      const open = !a11yPanel.classList.contains("is-open");
      a11yPanel.classList.toggle("is-open", open);
      a11yPanel.setAttribute("aria-hidden", open ? "false" : "true");
      a11yToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });

    document.addEventListener("click", (e) => {
      if (
        a11yPanel.classList.contains("is-open") &&
        !a11yPanel.contains(e.target) &&
        !a11yToggle.contains(e.target)
      ) {
        a11yPanel.classList.remove("is-open");
        a11yPanel.setAttribute("aria-hidden", "true");
        a11yToggle.setAttribute("aria-expanded", "false");
      }
    });

    a11yPanel.querySelectorAll("[data-font]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const op = btn.dataset.font;
        if (op === "+") state.fontScale = Math.min(1.3, state.fontScale + 0.1);
        else if (op === "-") state.fontScale = Math.max(0.85, state.fontScale - 0.1);
        else state.fontScale = 1;
        saveState();
        applyState();
      });
    });

    a11yPanel.querySelectorAll(".a11y-panel__switch").forEach((sw) => {
      sw.addEventListener("click", () => {
        const key = sw.dataset.toggle;
        state[key] = !state[key];
        saveState();
        applyState();
      });
    });

    const resetBtn = a11yPanel.querySelector("[data-reset]");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        Object.assign(state, defaults);
        saveState();
        applyState();
      });
    }
  }
})();
