# Building Blocks

[← Architecture index](index.md)

This document maps the React component hierarchy from the root `App` component down to the major UI components. Understanding this tree helps when tracing a rendering issue or deciding where to introduce new state. For per-component prop tables, see [05b: Component Catalog](05b-building-blocks-components.md).

## Table of Contents

- [Component Hierarchy Diagram](#component-hierarchy-diagram)
- [Entry Point](#entry-point)
- [Sidebar Group](#sidebar-group)
- [Section Components](#section-components)
- [Projects Group](#projects-group)
- [References](#references)

## Component Hierarchy Diagram

The diagram shows every component `App` renders. Infrastructure utilities (`ThemeProvider`, `SpeedInsights`, `Analytics`) are omitted from the diagram to keep the focus on UI structure — see [Entry Point](#entry-point) below for where they sit.

```mermaid
graph TD
    App["App"]
    Sidebar["Sidebar"]
    MainContent["main-content (div#scroll-container)"]
    SidebarMenu["SidebarMenu"]
    Hero["Hero"]
    About["About"]
    Timeline["Timeline (×2: career, education)"]
    Skills["Skills"]
    Projects["Projects"]
    ProjectCard["ProjectCard (×N)"]
    ProjectSummary["ProjectSummary"]
    ProjectLinks["ProjectLinks"]
    Contact["Contact"]
    Legal["Legal"]

    App --> Sidebar
    App --> MainContent
    Sidebar --> SidebarMenu
    MainContent --> Hero
    MainContent --> About
    MainContent --> Projects
    MainContent --> Skills
    MainContent --> Timeline
    Projects --> ProjectCard
    ProjectCard --> ProjectSummary
    ProjectCard --> ProjectLinks
    MainContent --> Contact
    MainContent --> Legal

    class App l1
    class Sidebar,MainContent l2
    class SidebarMenu,Hero,About,Skills,Projects,Timeline,Contact,Legal l3
    class ProjectCard,ProjectSummary,ProjectLinks l4
```

## Entry Point

`src/Root.jsx` holds the tree `<StrictMode><ErrorBoundary><App /></ErrorBoundary></StrictMode>` — `StrictMode` is the outermost wrapper, `ErrorBoundary` sits inside it, one level above `App`. Two entries render it: `src/entry-server.jsx` turns it into HTML at build time (see [Pre-rendering](08d-concepts-build-tooling.md#pre-rendering)), and `src/index.jsx` hydrates that HTML in the browser, or renders from scratch when `#root` is empty, as on the dev server. `App` itself wraps its own render in `ThemeProvider` (see [Theme System](08e-concepts-theming.md#theme-system)), so every descendant can read the active theme via `useTheme()`.

## Sidebar Group

The `Sidebar` component is fixed to the left of the viewport for the entire user session. It owns navigation, identity, and utility controls, and holds no state of its own: the highlight on the current section's link comes from the `useActiveSection` hook in `SidebarMenu`, which observes the sections inside `div#scroll-container` (see [Page Structure and Navigation](06b-runtime-routing.md#active-section-highlight)).

`Sidebar` renders its own name/title block and footer directly (via `Sidebar.css`, see [the Sidebar CSS section of Theming & Styling](08e-concepts-theming.md#sidebar-css)) and delegates the interactive controls to one sub-component:

| Sub-component | Responsibility |
|--------------|---------------|
| `SidebarMenu` | Navigation links for each content section (native `#id` anchors; `useActiveSection` marks the current one with `aria-current`), the DE/EN language switch, the theme toggle button, and the CV download link |

## Section Components

The main content area renders eight sections in source order, from seven components (`Timeline` renders two of them), each wrapped in a `div.section` with an `id` matching the anchor target used by `SidebarMenu`.

| Section | Responsibility |
|---------|---------------|
| `Hero` | First-viewport introduction: eyebrow line, headline, lead paragraph, and three CTAs (jump to Projects, download CV, jump to the career section) |
| `About` | Profile photo and four fixed-order storytelling blocks |
| `Projects` | Project grid sourced from the static `data/projects.config` (no runtime or build-time fetch); placed before `Skills` so recruiters see the live systems first |
| `Skills` | Single-column stack of skill groups sourced from `data/skills.config`; deliberately not a grid, so a recruiter can scan it without horizontal eye movement |
| `Timeline` | Rendered twice, as the career section (`#Career`) and the education section (`#Education`): one card per entry, details collapsed in a native `<details>` element |
| `Contact` | Web3Forms-backed contact form (DSGVO consent checkbox, honeypot spam field) plus a row of direct social/email links |
| `Legal` | Impressum and Datenschutz (privacy policy) content rendered from i18n HTML strings |

## Projects Group

`Projects` reads `data/projects.config` directly — there is no fetch, loading state, or custom data hook. It renders one `ProjectCard` per entry and, below the grid, a small "portfolio meta" strip linking to this repository's own source, docs, and coverage report.

- `ProjectCard` — renders a single project tile: theme- and language-aware preview image (via `useTheme()`), title, summary, technology tags and the link rows.
- `ProjectSummary` — renders the German or English summary field (`summaryDe`/`summaryEn`), both always present in the config.
- `ProjectLinks` — renders up to five primary links in a locked order and the optional row of deep documentation links.
- `projectsUtils` — pure helpers: `projectTitle` (name in the active language), `resolveImageSrc` (preview image fallback order) and `generatePlaceholderSVGDataUrl` (the inline-SVG placeholder).

## References

- [React component composition](https://react.dev/learn/passing-props-to-a-component)
- [ADR-013: Native Anchor Navigation](09-decisions/ADR-013-native-anchor-navigation.md)
- [06-runtime.md](06-runtime.md) — props and state flow between these components
- [Internationalisation](08b-concepts-i18n-theming.md) and [Theming & Styling](08e-concepts-theming.md) — how translated strings and the active theme reach each component
