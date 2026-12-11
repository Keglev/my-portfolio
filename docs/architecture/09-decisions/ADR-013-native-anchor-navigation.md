# ADR-013: Native Anchor Navigation instead of react-scroll

[← Decisions index](index.md)

## Table of Contents

- [Status](#status)
- [Context](#context)
- [Decision](#decision)
- [Consequences](#consequences)
- [References](#references)

## Status

Accepted (2026-12-11).

## Context

The sidebar used react-scroll (1.9.3, the latest release) for its section
links: a smooth-scroll animation inside `div#scroll-container` and a scroll
spy that set the `active` class. Three problems showed up in the production
build:

- **Console warnings.** react-scroll registers its scroll-cancel handler
  through a helper that warns when the listener function has no name. The
  production minifier inlines that function anonymously, so every menu click
  printed four "Listener must be a named function." warnings.
- **Lost cancel handler.** The same helper falls back to the event name as
  its de-duplication key, so only the first animation's cancel listener is
  attached. Wheel or key input during a later smooth scroll did not stop it.
- **No keyboard access.** react-scroll renders its links as `<a>` without
  `href`. Such an element is not focusable, so Tab skipped the four section
  links (WCAG 2.1.1).

Keeping the function names in the minifier output removes the warnings, but
it grows the main bundle by about 8 % for the whole application and leaves
the other two problems in place.

## Decision

- **Section links are native anchors.** Each `SidebarMenu` link is
  `<a href="#Section">`. The browser scrolls `div#scroll-container`, the
  nearest scrolling ancestor of the target, without a library.
- **Smooth scrolling is a CSS property.** `scroll-behavior: smooth` on
  `.main-content` applies only under `prefers-reduced-motion: no-preference`.
  The section's existing `scroll-margin-top` replaces the old 10 px offset
  prop. The Hero and legal jump buttons call `scrollIntoView()` without a
  behaviour option, so the same rule decides for them.
- **The active section comes from an IntersectionObserver.** The hook
  `useActiveSection` observes the four sections with the scroll container as
  root and the upper fifth of the container as the band. The last section in
  page order that reaches into the band is active. The menu marks its link
  with `aria-current="location"`, and `Sidebar.css` styles the highlight
  through that attribute.
- **react-scroll is removed**, together with its manual test mock and the
  `__mocks__/` folder, which held nothing else. Component tests mock the hook
  at its module boundary; the hook has its own test with a fake observer.

## Consequences

**Positive**

- No console warnings from navigation, and wheel or key input stops a smooth
  scroll, because the browser's own scrolling handles both.
- The section links are focusable, announced as links, and the current one
  is announced through `aria-current`.
- Reduced motion is respected for every in-page jump.
- Two runtime dependencies fewer (react-scroll and its `lodash.throttle`);
  the main bundle shrank by about 6 kB gzip.

**Negative**

- A click now puts the section in the URL (`#Projects`) and adds a browser
  history entry, so the back button returns to the previous section. A
  shared link opens at that section, which `App` already supports.
- The scroll animation's speed is the browser's, not a fixed 500 ms.
- The band and the "last match" rule are a design choice of this hook; a
  change to the section spacing (`scroll-margin-top`) must be checked against
  them.

## References

- `src/components/Sidebar/useActiveSection.js`,
  `src/components/Sidebar/SidebarMenu.jsx`, `src/App.css`
- [Page Structure and Navigation](../06b-runtime-routing.md)
- [MDN: scroll-behavior](https://developer.mozilla.org/en-US/docs/Web/CSS/scroll-behavior)
- [MDN: Intersection Observer API](https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API)
- [Chrome for Developers: Build a Scrollspy Navigation](https://developer.chrome.com/docs/modern-web-guidance/guides/ui-components/scrollspy)
