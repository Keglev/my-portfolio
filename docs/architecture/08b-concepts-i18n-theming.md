# Crosscutting Concepts: Internationalisation

[← Architecture index](index.md)

Language switching (i18next/react-i18next) is a crosscutting concept: it touches nearly every component, which is why it is documented here rather than under Building Blocks. The light/dark theme and the styling conventions have their own chapter, [Theming & Styling](08e-concepts-theming.md).

## Table of Contents

- [Language Switch Sequence](#language-switch-sequence)
- [Namespaces and Keys](#namespaces-and-keys)
- [Key Structure](#key-structure)
- [Translation Resolution](#translation-resolution)
- [Configuration Details](#configuration-details)
- [Adding a Translation Key](#adding-a-translation-key)
- [Adding a New Language](#adding-a-new-language)
- [Special Cases](#special-cases)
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

The i18next instance is configured in `src/i18n/index.js` and imported by `src/App.jsx` (`import "./i18n";`, with an inline comment noting it must be imported before any translated component renders) rather than by the app's entry point — this keeps the import next to the component tree it gates instead of buried in bootstrapping code. All components access translations via the `useTranslation()` hook: `const { t } = useTranslation()`.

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
3. Add a toggle button for the new language to the sidebar's language switch group in `SidebarMenu.jsx`.
4. Add the new language's button label to every existing locale file.

## Special Cases

### HTML content in legal keys

Legal-section content (Impressum/Datenschutz) is authored in the locale files with a small set of tags: `<p>`, `<h4>`, `<strong>` and `<br/>`. `Legal` renders it with react-i18next's `Trans` component, which maps exactly those tags to React elements. No HTML string is injected into the DOM, and any other tag in the copy is displayed as text. A new tag in the legal copy therefore needs an entry in the tag map in `Legal.jsx`.

### German project summaries

Project records in `src/data/projects.config.js` carry both `summaryEn` and `summaryDe` fields, hand-curated alongside the rest of the project entry. `ProjectSummary` selects the field matching the active locale.

## References

- [i18next documentation](https://www.i18next.com)
- [react-i18next documentation](https://react.i18next.com)
- [i18next configuration options](https://www.i18next.com/overview/configuration-options)
- [Theming & Styling](08e-concepts-theming.md) — the light/dark theme and the CSS conventions
