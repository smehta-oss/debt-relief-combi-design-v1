> **This repo: Version A, the phone landing page** ("Borrow or get out of debt"). `npm run dev` and `npm run build` use this version. Version B is in [debt-and-loan-combi-v2](https://github.com/smehta-oss/debt-and-loan-combi-v2).

# Debt & Loan screens · Vite + React

React build of every non-archive screen from the "Splash and Journey - Debt & Loan" and "No PII short journey" canvas pages.

## Run

Two versions of the product, one codebase. Each opens on its own landing page and both lead into the same journey.

```
npm install
npm run dev:a      # Version A, "Borrow or get out of debt" landing  → http://localhost:5173
npm run dev:b      # Version B, "Video hero and bento" landing       → http://localhost:5174
npm run build      # builds both: dist/borrow and dist/bento
```

Routes are hash based (no router dependency):
- `#/` the version's landing page
- `#/apply` the live journey, starting at Q1 ("How are your bills going?"), which forks to loan or relief. Borrow CTAs go here.
- `#/apply?path=relief` skips Q1 and starts straight in debt relief (4 questions, no switch to loans). Every "Get out of debt" / relief CTA goes here.
  Arriving from a landing page always starts a fresh application, and Back on the first question returns to the landing page.
- `#/results-loan`, `#/results-relief` where the journey ends
- `#/screens` the old index of every exported screen, kept as a design reference

## The journey

`src/journey/` is one stateful component, not a page per question. The header, progress bar and "Your match" rail stay mounted; only the question animates out and in, the bar and arc tween to the new value, and rail rows tick over as you answer.
- Single-choice questions auto-advance a beat after you pick. Multi-select ("Types of debt") uses Continue.
- Keyboard: letter keys pick an option, Enter continues, Escape closes the progress sheet.
- Back keeps your earlier answers. The rail's "See … instead" link switches between the loan and relief paths.
- The contact step has real inputs, validation and phone formatting, then a short "finding your matches" state before results.
- Answers are kept in sessionStorage, so a refresh keeps your place.
- Copy lives in `src/journey/data.js`; styles in `src/journey/style.css` (the shared jr2 stylesheet plus motion).

The original `jr2-*` screens are still under `src/screens/` and reachable from `#/screens`, but the product no longer uses them.

## Structure

```
src/
  main.jsx               loads tokens, mounts <App/>
  App.jsx                index page + hash routing (screens are lazy-loaded)
  screens.js             screen registry (slug, group, title)
  lib/dc.js              DCLogic base class + useDC() hook
  tokens/                tokens.css, typography.css, fonts.css, tokens.json  (see TOKENS.md)
  styles/results-app.css shared results stylesheet (scoped to .scr-results)
  screens/<Screen>/
    index.jsx            the screen: its logic class + JSX
    style.css            its styles, scoped to .scr-<slug> so screens never clash
public/
  assets/img/            images and logos
  fonts/                 Schnyder S (.woff2)
```

## How it works

- Each screen is responsive: desktop ≥1100px, tablet 641–1099px, mobile ≤640px. The tablet and mobile artboards on the canvas are the same screen at 834 and 390px.
- Interactive screens keep the logic from the design canvas unchanged: a `Component` class with `state`, `setState` and `renderVals()`. `useDC()` runs it as a hook, and the returned values feed the JSX. Once the behaviour is agreed, this is the natural place to refactor into plain hooks and shared components (rail, option row, CTA, partner card).
- Every screen's CSS is prefixed with its own `.scr-<slug>` class and its keyframes are renamed, so styles from one screen can't leak into another.
- The results screens are static markup. They were exported separately for desktop and mobile, so each screen renders both and swaps at 767px.

## Notes

- Partner logos, issuer badges and figures such as "3 partners found" or "1.8M+" are prototype placeholders.
- Both landing-page CTAs go to the live journey (`#/apply`), which splits into loan or relief from the first answer.
- The results accordions and sticky bar are exported markup. They show the designed state but aren't wired up.
