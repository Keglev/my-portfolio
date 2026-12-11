# Page Structure and Navigation

[← Architecture index](index.md)

The portfolio is a single-page application with no URL-based routing. All content lives in one scrollable document; navigation is driven by scroll position. Clicking a sidebar link scrolls the content area to the target section, smoothly unless the visitor's system asks for reduced motion. No page transitions occur and no `react-router-dom` routes are configured; the only URL change is the section's fragment (`#Projects`).

## Table of Contents

- [Navigation Model](#navigation-model)
- [Section Registry](#section-registry)
- [Scroll Navigation Sequence](#scroll-navigation-sequence)
- [Active Section Highlight](#active-section-highlight)
- [References](#references)

## Navigation Model

Each `SidebarMenu` link is a native anchor, `<a href="#Projects">`. The browser scrolls the nearest scrolling ancestor of the target, which is `div#scroll-container` (the window itself never scrolls in this layout). The fragment lands in the URL and in the browser history, so a shared link opens at that section and the back button returns to the previous one. On load, `App` repeats the jump once the sections exist, because the browser's own jump runs before React has rendered them.

Three CSS rules shape the jump:

- `scroll-behavior: smooth` on `.main-content`, inside `@media (prefers-reduced-motion: no-preference)`, animates it; with reduced motion the jump is instant.
- `scroll-margin-top: 10px` on `.section` stops it slightly before the heading. There is no fixed top bar to compensate for (the sidebar is fixed only on desktop and is a static block on mobile), so the margin only avoids landing flush with the heading's top edge.
- The Hero buttons and the legal jump buttons call `scrollIntoView()` without a behaviour option, so the same rule decides for them.

No navigation library is a dependency of this project; the reasons for native anchors are recorded in [ADR-013](09-decisions/ADR-013-native-anchor-navigation.md).

## Section Registry

`SidebarMenu` defines its navigation items in the `NAV_ITEMS` constant. Each entry maps a DOM `id` to the i18n key used as the link label. `Hero` and `Legal` are both intentionally absent from `NAV_ITEMS`: `Hero` is the page's default scroll position (nothing points back to it from the nav), and `Legal`'s two sub-sections are reached via scroll buttons in the sidebar footer instead.

| Section ID | i18n key | App.jsx wrapper | Notes |
|-----------|---------|----------------|-------|
| `About` | `about` | `div.section#About` | In `NAV_ITEMS` |
| `Projects` | `projects` | `div.section#Projects` | In `NAV_ITEMS`; data-driven from `data/projects.config`; placed before `Skills` |
| `Skills` | `skills` | `div.section#Skills` | In `NAV_ITEMS` |
| `Career` | `career` | `div.section#Career` | In `NAV_ITEMS`; also the target of the Hero "Experience" button |
| `Education` | `education` | `div.section#Education` | In `NAV_ITEMS`; the menu label is short ("Bildung"), the section heading carries the full name |
| `Contact` | `contact` | `div.section#Contact` | In `NAV_ITEMS` |
| `Hero` | — | `div.section#Hero` | Not in `NAV_ITEMS` — the page's top, not a nav destination |
| `Impressum` | — | inside `div.section#Legal` | Scroll target for a jump button in the sidebar footer; not in `NAV_ITEMS` |
| `Datenschutz` | — | inside `div.section#Legal` | Scroll target for a jump button in the sidebar footer; not in `NAV_ITEMS` |

The order of `NAV_ITEMS` follows the order of the sections in `App.jsx`, so the sidebar lists them as the visitor meets them while scrolling.

## Scroll Navigation Sequence

The diagram below traces a navigation click from the sidebar through to the highlighted active link.

```mermaid
sequenceDiagram
    participant User
    participant Browser
    participant ScrollContainer as div#scroll-container
    participant Observer as useActiveSection

    User->>Browser: clicks anchor href="#Projects"
    Browser->>ScrollContainer: scrolls to div#Projects (CSS smooth, minus scroll-margin-top)
    ScrollContainer-->>Observer: div#Projects reaches the top band
    Observer->>Observer: last observed section in the band = Projects
    Observer-->>User: "Projects" link gets aria-current="location"
```

## Active Section Highlight

The highlight comes from the `useActiveSection` hook (`src/components/Sidebar/useActiveSection.js`). It creates one IntersectionObserver with `div#scroll-container` as root and a band covering the upper fifth of the container, and observes the six `NAV_ITEMS` sections. On every crossing it keeps the set of sections that reach into the band and reports the last of them in page order. "Last", not "first": after an anchor jump, the 10 px scroll margin leaves a strip of the previous section inside the band.

`SidebarMenu` sets `aria-current="location"` on the link of the reported section, and `Sidebar.css` styles `.sidebar-link[aria-current='location']`, so the visual highlight and the screen-reader announcement come from one value.

The root matters: the page itself never scrolls in this layout, only `div#scroll-container` does, so an observer rooted at the viewport would measure the wrong box. While the visitor is still in `Hero`, which has no nav link, no link is highlighted; the same holds in the `Legal` section below `Contact`.

## References

- [ADR-013: Native Anchor Navigation](09-decisions/ADR-013-native-anchor-navigation.md)
- [Component Catalog](05b-building-blocks-components.md) — `Sidebar` and `SidebarMenu`
- [Data Flow](06-runtime.md) — where state lives
- [Building Blocks](05-building-blocks.md) — where sidebar components sit in the hierarchy
