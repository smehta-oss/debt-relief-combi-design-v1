# Tokens

Files in `tokens/`:

| File | What it is |
|---|---|
| `tokens.css` | Colour, radius, control and motion tokens. The **core** block is the design team's set, verbatim. The **extended** block names values the screens already use (Work Sans titles, the warm band, section rhythm 88 / 72 / 56px, the 66px CTA-to-footer gap, journey column widths, card shadow). |
| `typography.css` | The supplied type styles, verbatim: `.question`, `.hero-headline`, `.eyebrow`, `.helper`, `.option-label`, `.button`, `.callout`, `.caption`. |
| `fonts.css` | Schnyder S from `/fonts/` (licensed: serve from the repo, never a CDN), Plus Jakarta Sans and Work Sans from Google Fonts. |
| `tokens.json` | The same values for Figma or other tools. |

## How the screens use them

- Every hard-coded colour in the screens' CSS that matches a token was replaced with `var(--token)` (258 values), so changing a token in `tokens.css` changes every screen.
- White (`#fff`) was left as it is: it is used for text on dark backgrounds as well as cards, so swapping it for `--card` would be wrong in places.
- The journey screens' own classes already match the supplied type styles (checked in the browser):
  - `.fa-q` = `.question`, `.fa-help` = `.helper`, option labels = `.option-label`, `.fa-note` = `.callout`
  - `.fa-eb` = `.eyebrow` and `.fa-btn` = `.button` (they only add a line height)
  - `.fa-claims` is 12px, half a pixel larger than `.caption` (11.5px)
- The type classes are loaded globally, so new work can use them directly.

## Fonts

- Schnyder S **Bold** (700) is the supplied face. A few landing-page numbers also use Schnyder S **Demi** (400–600), so both are included as `.woff2`.
- In the HTML build `fonts.css` points to `../fonts/` so the pages open straight from disk. When served from the journey repo, change it back to `/fonts/` (the React build already uses `/fonts/`).
