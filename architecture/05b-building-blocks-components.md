# Component Catalog

[← Architecture index](index.md)

This catalog documents every React component in `src/components/`, its purpose, the props it accepts, and how it is used in the app. Components that accept no external props are grouped in a table; components with a non-trivial prop contract each get their own table.

## Table of Contents

- [Root Components](#root-components)
- [Sidebar Components](#sidebar-components)
- [Section Components](#section-components)
- [Sub-components](#sub-components)
- [References](#references)

## Root Components

These components form the outermost shell of the application. `src/index.jsx` hydrates them in the browser; `src/entry-server.jsx` renders them to HTML at build time.

| Component | File | Purpose |
|-----------|------|---------|
| `Root` | src/Root.jsx | The complete tree (`StrictMode` > `ErrorBoundary` > `App`), shared by both entries so the pre-rendered HTML and the hydrated tree cannot differ |
| `App` | src/App.jsx | Wraps the tree in `ThemeProvider`; composes `Sidebar` with the `main-content` scroll container holding the eight sections; renders Vercel's `SpeedInsights` and `Analytics`; repeats the jump to a URL hash once after the first render |
| `ErrorBoundary` | src/components/ErrorBoundary/ErrorBoundary.jsx | Class component wrapping `App` (one level inside `StrictMode`, per `src/Root.jsx`); on any uncaught render error it shows a fixed bilingual (DE + EN) message with a reload button and no error detail, deliberately not routed through `t()` in case the crash is i18n-related itself; the error is still logged |

### ErrorBoundary props

| Prop | Type | Required | Description |
|------|------|----------|-------------|
| `children` | ReactNode | yes | The subtree to watch; any component that throws during render triggers the error fallback UI |

## Sidebar Components

`Sidebar` is fixed to the left of the viewport on desktop and collapses into a static top block on mobile (see [the responsive design table in Theming & Styling](08e-concepts-theming.md#responsive-design)).

| Component | File | Purpose |
|-----------|------|---------|
| `Sidebar` | src/components/Sidebar/Sidebar.jsx | Fixed navigation column; renders the name/title block, `SidebarMenu`, and the footer with the jump buttons to the Impressum and the privacy policy. Holds no state |
| `SidebarMenu` | src/components/Sidebar/SidebarMenu.jsx | Navigation links, the DE/EN language switch, the theme toggle button, and the locale-aware CV download link |

Neither component accepts props. The active highlight on the navigation links comes from the `useActiveSection` hook, not from state of these components; see [Page Structure and Navigation](06b-runtime-routing.md#active-section-highlight).

## Section Components

Apart from `Timeline`, the section components accept no external props; they source their content via `useTranslation()` and, where applicable, a static config module. Each is rendered inside a `div.section` wrapper in `App.jsx`, with an `id` that acts as a scroll target.

| Component | Section ID | i18n key group | Data source |
|-----------|-----------|---------------|-------------|
| `Hero` | `Hero` | `hero` | i18n locale JSON |
| `About` | `About` | `aboutSection` | i18n locale JSON |
| `Projects` | `Projects` | `projects`, `portfolioMeta` | `data/projects.config` (static, no fetch) |
| `Skills` | `SkillsSection` | `skills`, `skillsSection` | `data/skills.config` (group structure) + i18n locale JSON (labels) |
| `Timeline` | `Career`, `Education` | `careerSection`, `educationSection` | i18n locale JSON; the props select which list |
| `Contact` | `ContactSection` | `contactSection` | Web3Forms API (`VITE_WEB3FORMS_KEY` env var) |
| `Legal` | `Impressum`, `Datenschutz` | `legal` | i18n locale JSON (tagged copy rendered by `Trans` with a fixed tag map) |

### Timeline

Rendered by `App` twice: inside `div.section#Career` and inside `div.section#Education`. `#Career` is also the scroll target of `Hero`'s "Experience" CTA. It renders a `<section>` named by its `<h2>` and one card per entry of a locale list of `{ line, details? }` objects. An entry with `details` is a native `<details>` element, collapsed by default; the browser handles the toggle for mouse, keyboard and screen readers. If the list resource is missing, i18next returns the key string and the component renders an empty list.

| Prop | Type | Required | Description |
|------|------|----------|-------------|
| `headingKey` | string | yes | i18n key of the section heading (`careerSection.heading`, `educationSection.heading`) |
| `itemsKey` | string | yes | i18n key of the entry list (`careerSection.items`, `educationSection.items`) |

## Sub-components

Sub-components are rendered by parent section components and receive data as props.

### ProjectCard

Rendered by `Projects`, once per entry in `data/projects.config`, as an `<article>`. Displays a theme- and language-aware preview image, title, summary (via `ProjectSummary`), technology tags and the link rows (via `ProjectLinks`). `projectsUtils.resolveImageSrc` chooses the image: the active theme in the active language, then that theme in English, then dark English, then the inline SVG placeholder. The placeholder is also shown once if the chosen image fails to load.

| Prop | Type | Required | Description |
|------|------|----------|-------------|
| `project` | object | yes | Curated project entry from `data/projects.config` |
| `index` | number | yes | Position in the projects array; used as the key into `loadedImages` |
| `loadedImages` | object | no (default `{}`) | Map of `index → boolean` tracking which images have finished loading |
| `setLoadedImages` | function | no (default no-op) | State setter lifted from `Projects`; called when an image loads or all fallbacks are exhausted |

### ProjectSummary

Rendered inside `ProjectCard`. Selects `project.summaryDe` or `project.summaryEn` by the `lang` prop — both fields are always present in the config, so there is no missing-translation fallback path to document.

| Prop | Type | Required | Description |
|------|------|----------|-------------|
| `project` | object | yes | Curated project entry from `data/projects.config` |
| `lang` | string | yes | Normalised locale (`'de'` or `'en'`) from the shared `i18n/language` helper |

### ProjectLinks

Rendered inside `ProjectCard`. Renders the primary links in a locked order (live app, docs hub, repository, optional second repository, API reference), skipping any that the entry does not set, in a two-column grid (one column below 768 px), then the optional `doc-links-row` of deep documentation links with titles in the active language.

| Prop | Type | Required | Description |
|------|------|----------|-------------|
| `project` | object | yes | Curated project entry from `data/projects.config` |
| `lang` | string | yes | Normalised locale (`'de'` or `'en'`); picks `titleDe` or `titleEn` for the documentation links |

## References

- [React component documentation](https://react.dev/learn/your-first-component)
- [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/)
- [05-building-blocks.md](05-building-blocks.md) — visual component hierarchy diagram
- [06-runtime.md](06-runtime.md) — how props and state flow between components
