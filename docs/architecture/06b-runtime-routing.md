# Page Structure and Navigation

[← Architecture index](index.md)

The portfolio is a single-page application with no URL-based routing. All content lives in one scrollable document; navigation is driven by scroll position. Clicking a sidebar link smooth-scrolls the content area to the target section. No page transitions occur, no browser history entries are pushed, and no `react-router-dom` routes are configured.

## Table of Contents

- [Navigation Model](#navigation-model)
- [Section Registry](#section-registry)
- [Scroll Navigation Sequence](#scroll-navigation-sequence)
- [Active Section Highlight](#active-section-highlight)
- [References](#references)

## Navigation Model

`SidebarMenu` uses react-scroll's `<Link>` component to scroll to a named DOM `id` inside `div#scroll-container`. The `containerId="scroll-container"` prop scopes the animation to the `main-content` div rather than `window`, which avoids conflicts on mobile where the sidebar and content stack vertically.

`react-router-dom` is not a dependency of this project — `package.json` lists only `react-scroll` for navigation. There is no routing library to not-use; scroll-based navigation was the only mechanism ever wired in for the current design.

## Section Registry

`SidebarMenu` defines its navigation items in the `NAV_ITEMS` constant. Each entry maps a DOM `id` to the i18n key used as the link label. `Hero` and `Legal` are both intentionally absent from `NAV_ITEMS`: `Hero` is the page's default scroll position (nothing points back to it from the nav), and `Legal`'s two sub-sections are reached via scroll buttons in the sidebar footer instead.

| Section ID | i18n key | App.jsx wrapper | Notes |
|-----------|---------|----------------|-------|
| `About` | `about` | `div.section#About` | In `NAV_ITEMS` |
| `Projects` | `projects` | `div.section#Projects` | In `NAV_ITEMS`; data-driven from `data/projects.config`; placed before `Skills` |
| `Skills` | `skills` | `div.section#Skills` | In `NAV_ITEMS` |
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
    participant SidebarMenu
    participant ReactScroll as react-scroll Link
    participant ScrollContainer as div#scroll-container

    User->>SidebarMenu: clicks nav link (e.g. "Projects")
    SidebarMenu->>ReactScroll: smooth=true, to="Projects", containerId="scroll-container"
    ReactScroll->>ScrollContainer: animates scrollTop to (div#Projects.offsetTop − 10px)
    ScrollContainer-->>ReactScroll: scroll event (spy listener on the container)
    ReactScroll->>ReactScroll: div#Projects now covers the container's top
    ReactScroll-->>User: "Projects" link gets the active class
```

The `offset={-10}` prop on each `.sidebar-link` element stops the scroll slightly *before* the section heading, not after it — there is no fixed top bar to compensate for on this layout (sidebar is fixed only on desktop; on mobile it's a static block, not an overlay), so the offset's purpose is purely to avoid landing exactly flush with the heading's top edge.

## Active Section Highlight

The highlight is react-scroll's own `spy` option on each `Link`, not component state. `spy` registers a scroll listener on `div#scroll-container` (the `containerId`) and, on every scroll, checks whether the container's scroll position, shifted by the link's `offset` of −10 px, lies inside the link's target section. The link whose section contains that point gets the `activeClass` (`active`, styled in `Sidebar.css`); the others lose it.

The container matters: the page itself never scrolls in this layout, only `div#scroll-container` does, so a listener on `window` would never fire. While the visitor is still in `Hero`, which has no nav link, no link is highlighted.

## References

- [react-scroll documentation](https://github.com/fisshy/react-scroll)
- [Component Catalog](05b-building-blocks-components.md) — `Sidebar` and `SidebarMenu`
- [Data Flow](06-runtime.md) — where state lives
- [Building Blocks](05-building-blocks.md) — where sidebar components sit in the hierarchy
