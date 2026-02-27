/* ============================================================
   WINDOW EVENTS QUEST — script.js
   ============================================================ */

"use strict";

/* ── Utility: Throttle ────────────────────────────────────── */
/**
 * Throttle — ensures fn runs at most once per `limit` ms.
 * Used for: scroll event
 */
function throttle(fn, limit) {
  let lastCall = 0;
  return function (...args) {
    const now = Date.now();
    if (now - lastCall >= limit) {
      lastCall = now;
      fn.apply(this, args);
    }
  };
}

/* ── Utility: Debounce ────────────────────────────────────── */
/**
 * Debounce — delays fn until `delay` ms after the last call.
 * Used for: resize event
 */
function debounce(fn, delay) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => {
      fn.apply(this, args);
    }, delay);
  };
}

/* ── DOM References ───────────────────────────────────────── */
const loadingOverlay = document.getElementById("loading-overlay");
const progressBar    = document.getElementById("progress-bar");
const hudWidth       = document.getElementById("hud-width");
const hudHeight      = document.getElementById("hud-height");
const hudDevice      = document.getElementById("hud-device");
const hudScroll      = document.getElementById("hud-scroll");
const bossBanner     = document.getElementById("boss-banner");
const lockedSections = document.querySelectorAll(".locked");

/* ── State ────────────────────────────────────────────────── */
let bossBannerShown = false;

/* ============================================================
   EVENT 1 — window.load
   Fades out the loading overlay once the page is fully loaded.
   ============================================================ */
window.addEventListener("load", () => {
  // Give the loading bar animation time to finish (1.6s), then fade out
  setTimeout(() => {
    loadingOverlay.classList.add("hidden");

    // After overlay fades, unlock the hero section immediately
    // and initialise HUD with current dimensions
    updateHUD();
    updateScrollProgress();
    checkSectionUnlocks();
  }, 1800);
});

/* ============================================================
   EVENT 2 — window.resize  (debounced — 200ms)
   Updates HUD values and applies layout class to body.
   ============================================================ */
function updateHUD() {
  const w = window.innerWidth;
  const h = window.innerHeight;

  hudWidth.textContent  = w + "px";
  hudHeight.textContent = h + "px";

  // Device label
  let deviceLabel, deviceClass;
  if (w < 600) {
    deviceLabel = "Mobile";
    deviceClass = "mobile";
  } else if (w < 1024) {
    deviceLabel = "Tablet";
    deviceClass = "tablet";
  } else {
    deviceLabel = "Desktop";
    deviceClass = "desktop";
  }

  hudDevice.textContent = deviceLabel;
  hudDevice.className   = deviceClass;

  // Layout class — 1 column (mobile) vs 2 columns (tablet+)
  if (w >= 900) {
    document.body.classList.add("layout-double");
    document.body.classList.remove("layout-single");
  } else {
    document.body.classList.add("layout-single");
    document.body.classList.remove("layout-double");
  }
}

window.addEventListener("resize", debounce(updateHUD, 200));

/* ============================================================
   EVENT 3 — window.scroll  (throttled — 50ms)
   • Updates the scroll progress bar
   • Unlocks sections as they enter the viewport
   • Shows boss banner at 70% scroll
   ============================================================ */

/* — Progress bar — */
function updateScrollProgress() {
  const scrollTop    = window.scrollY || document.documentElement.scrollTop;
  const docHeight    = document.documentElement.scrollHeight - window.innerHeight;
  const scrollPct    = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
  const pct          = Math.min(Math.round(scrollPct), 100);

  progressBar.style.width = pct + "%";
  hudScroll.textContent   = pct + "%";

  // Boss banner at 70%
  if (pct >= 70 && !bossBannerShown) {
    bossBannerShown = true;
    bossBanner.classList.add("visible");

    // Auto-hide after 4 seconds
    setTimeout(() => {
      bossBanner.classList.remove("visible");
    }, 4000);
  }
}

/* — Section unlock — */
function checkSectionUnlocks() {
  const triggerPoint = window.innerHeight * 0.82; // 82% down the viewport

  lockedSections.forEach((section) => {
    if (section.classList.contains("unlocked")) return; // already unlocked

    const rect = section.getBoundingClientRect();

    // Unlock when the top of the section enters the trigger zone
    if (rect.top < triggerPoint) {
      section.classList.remove("locked");
      section.classList.add("unlocked");

      // Flash the HUD briefly to signal an unlock
      flashHUD();
    }
  });
}

/* — Combined scroll handler — */
function onScroll() {
  updateScrollProgress();
  checkSectionUnlocks();
}

window.addEventListener("scroll", throttle(onScroll, 50));

/* ============================================================
   HUD Flash — brief highlight when a section unlocks
   ============================================================ */
function flashHUD() {
  const hud = document.getElementById("hud");
  hud.style.boxShadow = "0 0 0 2px #2ecc71, 0 8px 32px rgba(46,204,113,0.4)";
  hud.style.borderColor = "#2ecc71";

  setTimeout(() => {
    hud.style.boxShadow = "";
    hud.style.borderColor = "";
  }, 800);
}

/* ============================================================
   INIT — run once on script parse (before load fires)
   Sets up initial HUD values so it's not blank on first render.
   ============================================================ */
(function init() {
  updateHUD();
})();
