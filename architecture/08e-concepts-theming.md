# Crosscutting Concepts: Theming & Styling

[← Architecture index](index.md)

The light/dark theme and the styling conventions touch every component, so they are documented here rather than under Building Blocks. Language switching has its own chapter, [Internationalisation](08b-concepts-i18n-theming.md).

## Table of Contents

- [Theme System](#theme-system)
- [Style Layers](#style-layers)
- [Design Tokens](#design-tokens)
- [Sidebar CSS](#sidebar-css)
- [CSS Files Per Component](#css-files-per-component)
- [Responsive Design](#responsive-design)
- [Conventions](#conventions)
- [References](#references)

## Theme System

The app has its own independent light/dark theme, separate from (and unrelated to) this documentation site's own theme toggle (see [Build Tooling](08d-concepts-build-tooling.md)) — the two are different codebases with different storage keys.

`src/context/ThemeContext.jsx` is the single source of truth. The choice lives in `localStorage` key `portfolio-theme`; without a stored value, or when storage throws (private browsing), the theme is `'dark'` — not the OS `prefers-color-scheme` setting. Dark is treated as the site's default identity, a deliberate product choice rather than an oversight.

Three pieces keep the theme right from the first paint on a pre-rendered page:

- `public/theme-init.js`, a classic script in the `<head>` of `index.html`, sets `<html data-theme="light">` from storage before the page paints, so the colours never flash. It is a file rather than an inline script because the Content-Security-Policy allows scripts from `'self'` only.
- `ThemeProvider` reads storage through `useSyncExternalStore` with `'dark'` as the server snapshot. While React hydrates the pre-rendered HTML it uses the dark default, as the build did; right after hydration it re-renders with the stored theme, which swaps the toggle icon and the project screenshots.
- `toggleTheme` sets the attribute, writes storage and notifies the providers. A choice that storage refuses is kept in state for the visit.

`useTheme()` (`src/context/useTheme.js`, beside the context object it reads with React 19's `use()`) works without a `ThemeProvider` ancestor (defaulting to `{ theme: 'dark', toggleTheme: () => {} }`), which keeps isolated component tests simple.

### Where Theme Is Consumed

| Component | Usage |
|-----------|-------|
| `SidebarMenu` | Renders the toggle button, whose label is a sun glyph (`U+2600`) in dark mode and a moon glyph (`U+263E`) in light mode; `onClick={toggleTheme}`, with `aria-label` and `title` both reflecting the *next* state the click will produce |
| `ProjectCard` | Selects which theme-specific screenshot variant to display for a project, via `project.images[theme]` |

### CSS Integration

`src/index.css` defines every design token twice: once under `:root` (the dark values, used whenever `data-theme` is absent or `"dark"`) and once under `[data-theme='light']` (light overrides, same token names). Because every component references the token *names*, not raw values, no component-level code needs to know which theme is active — the browser resolves the right value from whichever block matches the current `data-theme` attribute. See [Design Tokens](#design-tokens) below for the dark-mode values; the light-mode overrides are:

| Token | Light value |
|-------|-------------|
| `--color-bg` | `#dce7f5` |
| `--color-bg-card` | `#ffffff` |
| `--color-bg-card-hover` | `#eef5fd` |
| `--color-bg-tag` | `#e4edf7` |
| `--color-bg-subtle` | `#eef4fb` |
| `--color-accent` | `#0b66c3` |
| `--color-accent-contrast` | `#eaf3fd` |
| `--color-text` | `#0f2440` |
| `--color-text-muted` | `#51648a` |
| `--color-border` | `#d6e2f0` |
| `--color-card-text` | `#10233f` |
| `--color-card-text-muted` | `#3b4f73` |
| `--color-card-accent` | `#0b5cad` |
| `--color-card-border` | `#b9cde6` |
| `--color-card-tag-bg` | `#e8f0fa` |
| `--shadow-accent` | `rgba(11,102,195,0.28)` |
| `--shadow-accent-hover` | `rgba(11,102,195,0.4)` |

Cards have their own surface color in each theme: blue cards on the dark page, white cards on the light page. Component code rendering *inside* a card (card titles, body text, chips, tags, the legal copy, form fields) must therefore reference the card-scoped tokens (`--color-card-text`, `--color-card-text-muted`, `--color-card-accent`, `--color-card-border`, `--color-card-tag-bg`), never the page-level `--color-text`/`--color-bg` tokens. In the light theme every card text color meets WCAG AA on the white card: body text 15.7:1, secondary text 8.2:1, titles 6.7:1.

Every card type (projects, technologies, about, legal) uses the same hover: `--color-bg-card-hover` as background and a `0 8px 15px var(--shadow-accent)` glow, with `--transition-card`. On hover, technology chips turn `--color-card-accent` with `--color-bg-card` text, and project tags turn `--color-accent` with `--color-bg` text.

## Style Layers

Three files provide the foundation on which all component styles build.

| File | Purpose |
|------|---------|
| `src/index.css` | CSS custom properties (design tokens) and the base reset |
| `src/components/Sidebar/Sidebar.css` | All sidebar layout and control styling; class names map 1-to-1 to the former styled exports |
| `src/App.css` | Two-column layout shell (`.container`, `.main-content`, `.section`) |

`index.css` is imported by `src/index.jsx` and provides both the base reset (box-sizing, font family, background, line-height) and the CSS custom properties available to every downstream stylesheet.

## Design Tokens

All colour, spacing, shadow, and transition values are defined in `src/index.css` under `:root`. Referencing tokens instead of raw values means a colour or spacing change propagates across the entire UI from one edit.

| Token | Value | Usage |
|-------|-------|-------|
| `--color-bg` | `#0a192f` | Page and section backgrounds |
| `--color-bg-card` | `#17335f` | Card backgrounds (projects, technologies, about, legal, form fields) |
| `--color-bg-card-hover` | `#234a80` | Card hover state |
| `--color-bg-tag` | `#2b3a59` | Technology tag pill backgrounds |
| `--color-bg-subtle` | `#0f2238` | Image placeholder background |
| `--color-accent` | `#6cb6ff` | Headings, links, borders, icon highlights |
| `--color-accent-contrast` | `#062a4a` | Text/icon color placed on top of an accent-colored background |
| `--color-text` | `#ccd6f6` | Primary body text |
| `--color-text-muted` | `#8892b0` | Secondary text (job title, captions) |
| `--color-border` | `#1d3557` | Hairline borders |
| `--color-card-text` | `#e2e9fb` | Text inside cards — cards have their own surface color, so this is intentionally not the same as `--color-text` |
| `--color-card-text-muted` | `#a7b3d6` | Secondary text inside cards |
| `--color-card-accent` | `#7fc0ff` | Accent color inside cards |
| `--color-card-border` | `#2a4a7a` | Card borders |
| `--color-card-tag-bg` | `#22406e` | Technology tag pill background inside cards |
| `--shadow-accent` | `rgba(108,182,255,0.45)` | Card hover drop shadow |
| `--shadow-accent-hover` | `rgba(108,182,255,0.6)` | Image hover drop shadow |
| `--radius-card` | `8px` | Card and image border radius |
| `--transition-card` | `background-color 0.3s ease, box-shadow 0.3s ease` | Shared card hover transition |
| `--padding-section` | `5rem 2rem` | Uniform section padding |
| `--padding-card` | `1.5rem` | Uniform card internal padding |

## Sidebar CSS

`src/components/Sidebar/Sidebar.css` contains all sidebar layout and control styling in plain CSS. The sidebar has complex responsive behaviour (fixed-to-static collapse at 768px), multiple interactive states (hover transforms, active link slides), and tightly coupled dynamic logic — all expressed through class names that map 1-to-1 to the former styled-component exports, so grep still connects CSS to JSX. The highlight of the current section's link is styled through its `aria-current` attribute, the same attribute that announces it to screen readers.

| Class | Role |
|-------|------|
| `.sidebar` | Fixed full-height column on desktop; collapses to a static top block on mobile |
| `.sidebar-name` | Name and job title block; uses `clamp()` to keep the name on one line within the fixed sidebar width |
| `.sidebar-link` | Section anchor; slides right 10px and switches to accent colour on hover and while `aria-current` is set |
| `.sidebar-menu` | Vertical nav link column; hidden via `display: none` on mobile |
| `.sidebar-lang-group` | Language toggle button group with ghost-button styling and lift-on-hover transition |
| `.sidebar-cv-link` | Anchor styled identically to the language buttons so both actions feel like peers |
| `.sidebar-footer` | Footer text and legal navigation button area |
| `.sidebar-legal-btn` | Invisible-border `<button>` used for the Impressum and Datenschutz footer links |

## CSS Files Per Component

Section components each have their own `.css` file co-located in the component directory. All CSS files reference the design tokens from `src/index.css`.

| File | Covers |
|------|--------|
| `src/App.css` | Page shell: the sidebar beside the scrolling main column (stacked below 768px) and the section wrapper |
| `src/components/Hero/Hero.css` | Eyebrow, headline, lead paragraph and the call-to-action buttons |
| `src/components/About/About.css` | Photo header and storytelling blocks |
| `src/components/Projects/Projects.css` | Project grid, cards and the portfolio-meta strip; its container, grid and card classes are reused by `Legal.css` |
| `src/components/Skills/Skills.css` | Single-column stacked skill cards |
| `src/components/Timeline/Timeline.css` | Career and education cards and the +/− disclosure toggle |
| `src/components/Contact/Contact.css` | Contact form and social links; the form buttons share their look with the ghost buttons in `Hero.css` |
| `src/components/Legal/Legal.css` | Impressum and Datenschutz sections |
| `src/components/Sidebar/Sidebar.css` | See [Sidebar CSS](#sidebar-css) |

## Responsive Design

The single layout breakpoint is `max-width: 768px`. Below it the following changes take effect.

| Element | Desktop | Mobile |
|---------|---------|--------|
| `div.container` | `flex-direction: row` | `flex-direction: column` |
| `.sidebar` | `position: fixed`, `width: 350px`, `height: 100vh` | `position: relative`, `width: 100%`, `height: auto` |
| `.sidebar-menu` (nav links) | visible | `display: none` |
| `.main-content` | `margin-left: 350px` | `margin-left: 0` |
| `.project-links` (card links) | two columns | one column |
| `.section` padding | `2rem 0` with `--padding-section` inside | reduced |

## Conventions

- Prefer design tokens over raw hex or pixel values. If a new colour or spacing value is needed, add it to `:root` in `src/index.css` first.
- Use plain CSS files co-located with their components. Class names follow kebab-case with a component prefix (e.g. `.sidebar-link`, `.project-card`).
- Every CSS file starts with a header comment naming the file, its module, a summary and the design reason (`File`, `Module`, `Summary`, `Enterprise`), like the JavaScript headers.
- Transition durations follow `--transition-card` (300ms ease) unless a component requires a distinct rhythm — for example, the sidebar hover uses a shorter 150ms ease.

## References

- [MDN CSS custom properties](https://developer.mozilla.org/en-US/docs/Web/CSS/Using_CSS_custom_properties)
- [React `use`](https://react.dev/reference/react/use)
- [Building Blocks](05-building-blocks.md) — which components own which style files
- [Internationalisation](08b-concepts-i18n-theming.md) — language switching and translation keys
