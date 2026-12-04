# Crosscutting Concepts: i18n & Theming

[← Architecture index](index.md)

Language switching (i18next/react-i18next) and the light/dark theme system are two crosscutting concepts that touch nearly every component, which is why they're documented together rather than under Building Blocks.

## Table of Contents

- [Language Switch Sequence](#language-switch-sequence)
- [Namespaces and Keys](#namespaces-and-keys)
- [Key Structure](#key-structure)
- [Translation Resolution](#translation-resolution)
- [Configuration Details](#configuration-details)
- [Adding a Translation Key](#adding-a-translation-key)
- [Adding a New Language](#adding-a-new-language)
- [Special Cases](#special-cases)
- [Theme System](#theme-system)
- [Style Layers](#style-layers)
- [Design Tokens](#design-tokens)
- [Sidebar CSS](#sidebar-css)
- [CSS Files Per Component](#css-files-per-component)
- [Responsive Design](#responsive-design)
- [Conventions](#conventions)
- [References](#references)

## Language Switch Sequence

The sequence below traces what happens from the moment the user clicks a language button to the point where the updated UI renders.

```mermaid
sequenceDiagram
    participant User
    participant LanguageButtons as LanguageButtons (Sidebar)
    participant i18next
    participant LocaleJSON as Locale JSON (en / de)
    participant Components as Translated Components

    User->>LanguageButtons: clicks EN or DE button
    LanguageButtons->>i18next: i18n.changeLanguage('en' | 'de')
    i18next->>LocaleJSON: resolves translation namespace
    LocaleJSON-->>i18next: returns key/value map
    i18next-->>Components: triggers re-render via react-i18next context
    Components-->>User: updated UI in selected language
```

Because both locale files are imported directly at i18next init and bundled at build time, there is no network request on language switch. The transition is synchronous.

## Namespaces and Keys

The app uses a single i18next namespace — `translation`, the default — containing all translatable strings.

## Key Structure

All keys live in a single `translation` namespace — i18next's default — so no namespace prefix is needed when calling `t()`. Access nested keys in components with dot notation: `t('aboutSection.heading')`.

## Translation Resolution

When a component calls `t('key')`, i18next resolves the value in this order.

```mermaid
flowchart TD
    Call["t('key') called in component"]
    CheckCurrent["Look up key in current locale\n(default: de)"]
    Found1{"Key found?"}
    ReturnValue["Return translated string"]
    CheckFallback["Look up key in fallback locale\n(en)"]
    Found2{"Key found?"}
    ReturnFallback["Return English fallback string"]
    ReturnKey["Return key name as-is\n(visible in UI — indicates a missing key)"]

    Call --> CheckCurrent
    CheckCurrent --> Found1
    Found1 -->|"yes"| ReturnValue
    Found1 -->|"no"| CheckFallback
    CheckFallback --> Found2
    Found2 -->|"yes"| ReturnFallback
    Found2 -->|"no"| ReturnKey
```

## Configuration Details

The i18next instance is configured in `src/i18n/index.js` and imported by `src/App.js` (`import "./i18n";`, with an inline comment noting it must be imported before any translated component renders) rather than by the app's entry point — this keeps the import next to the component tree it gates instead of buried in bootstrapping code. All components access translations via the `useTranslation()` hook: `const { t } = useTranslation()`.

| Setting | Value | Reason |
|---------|-------|--------|
| `lng` | `'de'` | Portfolio targets a German-speaking job market; German is the default experience |
| `fallbackLng` | `'en'` | Falls back to English if a key is missing from the German locale file |
| `interpolation.escapeValue` | `false` | React already escapes interpolated values; disabling prevents double-escaping |
| Namespace | `translation` (default) | A single namespace is sufficient; splitting would add configuration overhead without benefit |

## Adding a Translation Key

Follow these steps in order to add a new translatable string.

1. Add the key to `src/i18n/locales/en.json` with the English value.
2. Add the same key — with identical nesting — to `src/i18n/locales/de.json` with the German value.
3. Access the key in the component: `const { t } = useTranslation(); t('your.new.key')`.
4. Run `npm start` and switch between EN and DE to verify both values render correctly.

If the German translation is not yet available, add the key to `de.json` with an empty string `""`. i18next will display the English fallback until the German value is supplied.

## Adding a New Language

Follow these steps in order to introduce a third locale.

1. Create `src/i18n/locales/<code>.json` (e.g. `fr.json`) with the same top-level key structure as `en.json`.
2. Import the file and register it in `src/i18n/index.js`'s `resources` map.
3. Add a toggle button for the new language to the sidebar's language switch group in `SidebarMenu.js`.
4. Add the new language's button label to every existing locale file.

## Special Cases

### HTML content in legal keys

Legal-section content (Impressum/Datenschutz) is authored in the locale files with a small set of tags: `<p>`, `<h4>`, `<strong>` and `<br/>`. `Legal` renders it with react-i18next's `Trans` component, which maps exactly those tags to React elements. No HTML string is injected into the DOM, and any other tag in the copy is displayed as text. A new tag in the legal copy therefore needs an entry in the tag map in `Legal.jsx`.

### German project summaries

Project records in `src/data/projects.config.js` carry both `summaryEn` and `summaryDe` fields, hand-curated alongside the rest of the project entry. `ProjectSummary` selects the field matching the active locale.

## Theme System

The app has its own independent light/dark theme, separate from (and unrelated to) this documentation site's own theme toggle from [chapter 07's build tooling](08d-concepts-build-tooling.md) — the two are different codebases with different storage keys.

`src/context/ThemeContext.js` is the single source of truth. `ThemeProvider` holds `theme` in `useState`, initialized by `getInitialTheme()`: it reads `localStorage` key `portfolio-theme`, and falls back to `'dark'` — not the OS `prefers-color-scheme` setting — if nothing is stored or storage throws (SSR, tests, private browsing). Dark is treated as the site's default identity, a deliberate product choice rather than an oversight.

A `useEffect` keyed on `theme` mirrors the value onto `<html data-theme="...">` and persists it back to `localStorage`, catching storage errors silently. Because this runs in an effect rather than a pre-paint inline script, there is a brief flash of the default (dark) theme on first load before a stored `light` preference applies — unlike this documentation site's own boot script (see [Build Tooling](08d-concepts-build-tooling.md)), which sets the attribute before first paint specifically to avoid that flash. This is a known asymmetry between the two theme systems, not a bug in either.

`useTheme()` reads the context and works without a `ThemeProvider` ancestor (defaulting to `{ theme: 'dark', toggleTheme: () => {} }`), which keeps isolated component tests simple.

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

`index.css` is imported by `src/index.js` and provides both the base reset (box-sizing, font family, background, line-height) and the CSS custom properties available to every downstream stylesheet.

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

`src/components/Sidebar/Sidebar.css` contains all sidebar layout and control styling in plain CSS. The sidebar has complex responsive behaviour (fixed-to-static collapse at 768px), multiple interactive states (hover transforms, active link slides), and tightly coupled dynamic logic — all expressed through class names that map 1-to-1 to the former styled-component exports, so grep still connects CSS to JSX. The `react-scroll` `Link` component receives its `className` prop directly instead of being wrapped in a `styled()` call.

| Class | Role |
|-------|------|
| `.sidebar` | Fixed full-height column on desktop; collapses to a static top block on mobile |
| `.sidebar-name` | Name and job title block; uses `clamp()` to keep the name on one line within the fixed sidebar width |
| `.sidebar-link` | `react-scroll` Link; slides right 10px and switches to accent colour on hover/active |
| `.sidebar-menu` | Vertical nav link column; hidden via `display: none` on mobile |
| `.sidebar-lang-group` | Language toggle button group with ghost-button styling and lift-on-hover transition |
| `.sidebar-cv-link` | Anchor styled identically to the language buttons so both actions feel like peers |
| `.sidebar-footer` | Footer text and legal navigation button area |
| `.sidebar-legal-btn` | Invisible-border `<button>` used for the Impressum and Datenschutz footer links |

## CSS Files Per Component

Section components each have their own `.css` file co-located in the component directory. All CSS files reference the design tokens from `src/index.css`.

| File | Covers |
|------|--------|
| `src/App.css` | Two-column flex layout shell, section scroll margins |
| `src/components/About/About.css` | Profile/bio flex layout, tech-stack grid, profile image hover and hue-rotate effect |

## Responsive Design

The single layout breakpoint is `max-width: 768px`. Below it the following changes take effect.

| Element | Desktop | Mobile |
|---------|---------|--------|
| `div.container` | `flex-direction: row` | `flex-direction: column` |
| `.sidebar` | `position: fixed`, `width: 350px`, `height: 100vh` | `position: relative`, `width: 100%`, `height: auto` |
| `.sidebar-menu` (nav links) | visible | `display: none` |
| `.main-content` | `margin-left: 350px` | `margin-left: 0` |
| `.section` padding | `2rem 0` with `--padding-section` inside | reduced |

## Conventions

- Prefer design tokens over raw hex or pixel values. If a new colour or spacing value is needed, add it to `:root` in `src/index.css` first.
- Use plain CSS files co-located with their components. Class names follow kebab-case with a component prefix (e.g. `.sidebar-link`, `.project-card`).
- Group CSS rules by concern with banner comments: `/* ─── Layout ─── */`, `/* ─── Responsive ─── */`, `/* ─── Skeleton Loader ─── */`.
- Write class names in kebab-case: `.project-card`, `.project-content`, `.tech-box`.
- Transition durations follow `--transition-card` (300ms ease) unless a component requires a distinct rhythm — for example, the sidebar hover uses a shorter 150ms ease.

## References

- [i18next documentation](https://www.i18next.com)
- [react-i18next documentation](https://react.i18next.com)
- [i18next configuration options](https://www.i18next.com/overview/configuration-options)
- [MDN CSS custom properties](https://developer.mozilla.org/en-US/docs/Web/CSS/Using_CSS_custom_properties)
- [architecture/05-building-blocks.md](05-building-blocks.md) — which components own which style files
