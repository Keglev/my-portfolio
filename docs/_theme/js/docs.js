/**
 * @file docs.js
 * @module docs/_theme/js/docs
 * @summary Runtime of the docs site: theme toggle, active-link marking and
 * the EN/DE language switch.
 * @enterprise A classic script (footer.html loads it on every generated page
 * without type="module"), so it uses var and IIFEs. Done at runtime so the
 * build needs no per-page logic.
 */

// The site's gh-pages path prefix; the only place the theme spells it out.
var DOCS_BASE_PATH = "/my-portfolio";

// Distinct from the app's "portfolio-theme" key (src/context/ThemeContext.jsx),
// so the docs toggle never reads or overwrites the app's stored preference.
var THEME_STORAGE_KEY = "portfolio-docs-theme";

// Theme toggle flips the attribute tokens.css keys off and persists the choice.
var toggle = document.querySelector(".theme-toggle");
if (toggle) {
  toggle.addEventListener("click", function () {
    var next = document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", next);
    // Storage can be blocked (private mode); the toggle still works for this page.
    try { localStorage.setItem(THEME_STORAGE_KEY, next); } catch { /* not persisted */ }
  });
}

// Mark the current page as active in the site header nav, avoiding per-page build logic.
(function () {
  var here = location.pathname.replace(/index\.html$/, "");
  document.querySelectorAll(".site-header__nav a").forEach(function (a) {
    var href = a.getAttribute("href");
    if (href && href.replace(/index\.html$/, "") === here) {
      a.classList.add("active");
    }
  });
})();

// Language switch: EN/DE point at the page's translated twin (landing, docs
// index, chapter 01). Elsewhere DE is disabled, not redirected: a reader who
// asked for German should not lose their place on an unrelated page.
(function () {
  var links = document.querySelectorAll(".lang-switch a");
  if (links.length < 2) return;
  var en = links[0], de = links[1];
  var base = DOCS_BASE_PATH;
  var path = location.pathname;
  var file = path.substring(path.lastIndexOf("/") + 1);
  var dir = path.substring(0, path.lastIndexOf("/") + 1);

  function current(active) {
    en.removeAttribute("aria-current");
    de.removeAttribute("aria-current");
    active.setAttribute("aria-current", "true");
  }

  function enableBoth() {
    en.removeAttribute("aria-disabled");
    en.removeAttribute("title");
    de.removeAttribute("aria-disabled");
    de.removeAttribute("title");
  }

  // The site landing is base/ or base/index.html specifically -- a deep
  // section index.html must not be mistaken for it.
  if (path === base + "/" || path === base + "/index.html") {
    enableBoth();
    en.href = base + "/"; de.href = base + "/index-de.html"; current(en);
  } else if (path === base + "/index-de.html") {
    enableBoth();
    en.href = base + "/"; de.href = base + "/index-de.html"; current(de);
  } else if (file === "docs-index.html") {
    enableBoth();
    en.href = path; de.href = dir + "docs-index.de.html"; current(en);
  } else if (file === "docs-index.de.html") {
    enableBoth();
    en.href = dir + "docs-index.html"; de.href = path; current(de);
  } else if (file === "01-introduction-and-goals.html") {
    enableBoth();
    en.href = path; de.href = dir + "01-introduction-and-goals.de.html"; current(en);
  } else if (file === "01-introduction-and-goals.de.html") {
    enableBoth();
    en.href = dir + "01-introduction-and-goals.html"; de.href = path; current(de);
  } else {
    // No German twin: removing href blocks navigation, aria-disabled tells
    // assistive tech; both are needed. Styled in components.css.
    en.href = path;
    en.removeAttribute("aria-disabled");
    en.removeAttribute("title");
    de.removeAttribute("href");
    de.setAttribute("aria-disabled", "true");
    de.setAttribute("title", "Diese Seite ist nur auf Englisch verfügbar");
    current(en);
  }
})();
