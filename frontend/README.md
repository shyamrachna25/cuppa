# Cuppa 2.0 - Coffee Brew Log & Tasting Board (redesign prototype)

An experimental, high-fidelity redesign of **Cuppa**, built for the CS 5610 Web Development final
project at Northeastern University. Cuppa helps people record coffee brewing recipes, recreate their
best brews, and discover coffee through community tasting reviews.

> **Status: migrated.** This design started as a disposable static prototype (tag `prototype-v1`,
> mock data in `localStorage`). It has since been wired up to the real Express + MongoDB backend
> in `../backend` (see "Mock functionality to connect to the backend" below, now "What changed when
> this was wired to the real backend") and lives on the `final-project-v2` branch - `main` (the
> graded Project 3 submission) and its deployment are untouched.

![Homepage, desktop](docs/screenshots/home-desktop.png)

---

## Contents

- [Quick start](#quick-start)
- [Demo walkthrough](#demo-walkthrough)
- [V2: an enhanced version of the original Cuppa](#v2-an-enhanced-version-of-the-original-cuppa)
- [Design direction](#design-direction)
- [Architecture](#architecture)
- [Implemented features](#implemented-features)
- [Usability findings → fixes](#usability-findings--fixes)
- [Coffee Reviews usability study (Sai Varun) → fixes](#coffee-reviews-usability-study-sai-varun--fixes)
- [Recipe Book](#recipe-book)
- [Accessibility](#accessibility)
- [Test results](#test-results)
- [Deployment](#deployment)
- [Screenshots](#screenshots)
- [Mock functionality to connect to the backend](#mock-functionality-to-connect-to-the-backend)
- [Known limitations](#known-limitations)

## Quick start

Requires Node 20+, MongoDB (a connection string in `MONGODB_URI`), and a `SESSION_SECRET` - same
requirements as `../backend`, since this frontend now needs that real backend running to do
anything beyond render empty pages.

```bash
# one-time, in ../backend: npm install, set MONGODB_URI/SESSION_SECRET, npm start (port 3000)
npm install
npm run dev          # http://localhost:5173, proxies /api/* to the backend on :3000
```

| Script                    | What it does                                                                                                             |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `npm run dev`             | Vite dev server (proxies `/api` to `http://localhost:3000`)                                                              |
| `npm run build`           | Production build into `dist/` (served by `../backend/server.js`)                                                         |
| `npm run preview`         | Serve the build alone at http://localhost:4173, **no backend** - fine for a quick visual check, not for the checks below |
| `npm run lint`            | ESLint (React, hooks, **jsx-a11y strict**, Prettier-compatible)                                                          |
| `npm run format:check`    | Prettier check (`npm run format` to fix)                                                                                 |
| `npm test`                | Vitest unit tests for utilities and the data generator                                                                   |
| `npm run test:e2e`        | Playwright run-through of the full 13-step demo workflow                                                                 |
| `npm run test:a11y`       | axe-core audit of every route and interactive state                                                                      |
| `npm run test:responsive` | Horizontal-overflow + "Log a Brew above the fold" check at 6 widths                                                      |
| `npm run test:study`      | Replays the four tasks from the Coffee Reviews usability study                                                           |
| `npm run test:recipes`    | Recipe Book end to end: save, Brew this, rename, remove, charts                                                          |
| `npm run screenshots`     | Regenerates `docs/screenshots/`                                                                                          |
| `npm run check`           | lint + format check + unit tests + build                                                                                 |

<!--
REVIEW (Alejandra Rivas): `npm run format:check` (and therefore `npm run check`) fails on
Windows even though the code is formatted. frontend/.prettierrc.json has no "endOfLine"
option, so Prettier defaults to "lf", and with git core.autocrlf=true the files are checked
out with CRLF. On my machine it reported ~155 files; with --end-of-line auto, nothing in
src/ is flagged. The root .prettierrc.json on main had "endOfLine": "auto". Suggest adding
it to frontend/.prettierrc.json, or adding a .gitattributes with "* text=auto eol=lf".
-->

The browser-based scripts (`test:e2e`, `test:a11y`, etc.) need the **real backend** behind them -
they exercise live login, saving and deleting. Run `npm run build`, then `cd ../backend && npm
start`, then from here: `BASE_URL=http://localhost:3000 npm run test:e2e` (and the same
`BASE_URL=http://localhost:3000` prefix for the other `test:*` scripts - their default of
`http://localhost:4173` is `vite preview`, which has no backend behind it and will fail every
login-gated step). They use your installed Google Chrome through `playwright-core` (no browser
download); set `CHROME_PATH` if Chrome lives elsewhere.

## Demo walkthrough

On **Login**, choose **Continue with demo account** to sign in as the real seeded `demo_brewer`
account, whose journal holds 1,200 real brews in MongoDB. Or create your own account on
**Register** to see an empty journal. Everything you do is saved on the server - this is the
shared demo account, so changes you make are visible to anyone else trying the demo too.

The full scripted workflow from the brief works end to end, and `npm run test:e2e` checks it
automatically:

1. Create an account or enter the demo account.
2. Log a Colombia Huila pour-over: ratio `1:16`, time `3:30`, `200` °F, four cups.
3. Find it by searching “Huila”. It is also highlighted as **Just saved**.
4. Filter history by **Espresso** and set rating to **5 cups only** to find a five-cup espresso.
5. **Edit** the new brew, change it to five cups, then **Save changes** → **Confirm changes**.
6. **Repeat this brew** opens the form with the recipe already filled in.
7. **Delete** a brew from the confirmation dialog, which names the brew being deleted.

## V2: an enhanced version of the original Cuppa

V1 (tag `prototype-v1`) was a fresh redesign. V2 keeps V1's structure, usability fixes and
accessibility work, and brings back the identity and features of the Cuppa we originally
submitted, so the result reads as a substantially improved version of that app rather than a new one.

**Brought back from the original Cuppa**

| Original Cuppa                                                                         | Where it lives in V2                                                                                              |
| -------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Dark espresso nav bar with a caramel-to-cherry stripe                                  | `SiteHeader` (mobile menu included); the same stripe tops the auth card and closing banner                        |
| Steaming-cup logo and bold serif wordmark                                              | `Wordmark` (steam animates gently; still under reduced motion)                                                    |
| Caramel gradient buttons                                                               | `Button` primary variant, with espresso text at ≥ 4.65:1 contrast                                                 |
| Cherry `#8A3324` accent: roaster names, filled rating cups                             | `--cherry` token; `CupScore`, `CupRating`, review cards, Tasting Board heading                                    |
| Bean / brewer / cup background patterns                                                | `public/patterns/*.svg`, chosen per section in `Layout` (Home and auth: beans, My Brews: brewers, Tastings: cups) |
| Tagline “Brew it. Rate it. Find your next bag.” and intro sentence                     | Home hero                                                                                                         |
| The original hero photo (`hero-coffee.jpg`)                                            | Home hero, inside the arched frame with the overlapping “Best brew” card                                          |
| The two My Brews / Tasting Board cards                                                 | Home, under the hero; signed-in users also see their best brew with a Repeat button                               |
| Brew cards in a grid with a coloured edge per method                                   | `BrewCard` (default **Cards** view), `METHOD_COLORS`; the V1 list is still one click away (**List**)              |
| The six methods: Pour Over, French Press, Espresso, AeroPress, Cold Brew, Other        | `BREW_METHODS` (Cold Brew keeps its slate colour)                                                                 |
| “2 days ago” relative dates                                                            | `formatRelativeDate()` on brew and review cards (full date in the tooltip and `datetime`)                         |
| Per-coffee average rating (“Average 4.1 from 13 reviews”), grouped by coffee + roaster | `features/tastingBoard/utils/coffeeAverages.js`, shown on every review card (User Story 6)                        |
| Roaster filter and “N reviews” / “N of M match” count                                  | Tasting Board filters and results header (User Story 5)                                                           |
| “Reviewed by …, 3 days ago” byline                                                     | `ReviewCard`                                                                                                      |
| Centred log-in card on the bean pattern, with user and lock icons in the fields        | `AuthLayout`, `FormField` `icon` prop, `PasswordField`                                                            |
| `/tastings` route                                                                      | Route renamed back; V1's `/tasting-board` links redirect                                                          |

**Kept from V1 (the enhancements)**: visible password requirements, °F everywhere, the dominant
Log a Brew button, confirmation before saving edits, stats summary, best-brew panel with Repeat,
Recently brewed, search/sort/pagination over 1,200 brews, the three-section brew form, the
details dialog, the mobile menu, and the full accessibility and test suite.

Storage keys moved from `cuppa:v1:` to `cuppa:v2:` when the method list changed, and to `cuppa:v3:`
when the demo ratings started following the recipe (Recipe Book). A browser with older data simply
starts fresh.

## Design direction

The look is warm and editorial rather than SaaS: a specialty-roaster brand crossed with a personal
journal, with the clarity of a good productivity tool.

- **Palette** (`src/styles/tokens.css`): espresso `#30221B`, roast `#68432D`, the original oat
  page background `#F4EDE2`, cherry `#8A3324` as the accent, sage `#45634C` for success states,
  warm white `#FFFCF7`, secondary text `#68584C`, plus an accessible
  red `#9B2C2C` for destructive actions. Caramel `#B8743F` is decorative only, and a darker
  `--caramel-ink` is used wherever it carries text.
- **Type:** Playfair Display (self-hosted variable font) for headings and editorial accents; DM Sans
  for UI and body text. Headings use `clamp()` so they scale without taking over the viewport.
- **Texture and depth:** a subtle SVG paper grain, thin warm borders, and restrained warm shadows.
- **Wordmark:** the original steaming-cup mark beside “Cuppa” in heavy Playfair.
- **Photography and illustration.** The hero uses the original Cuppa photo (`src/assets/hero-coffee.jpg`,
  resized to 720px wide, 136 kB, loaded with `fetchpriority="high"`). The open brew journal, the
  coffee-bag illustrations and the empty-cup states are hand-built SVGs.
- **Layouts:** an asymmetric hero with an arched frame and an overlapping recipe card; alternating
  editorial feature rows instead of a card grid; a journal-style brew history (date column, recipe
  line, cup score); a dark featured panel for Best Brew; and a featured review plus filterable cards
  on the Tasting Board.
- **Micro-interactions:** a steam drift, bag tilt on hover, the nav underline, the Repeat icon
  turning on hover, and a CSS-only cup-rating hover preview. All motion is disabled under
  `prefers-reduced-motion`.

## Architecture

```
src/
  main.jsx, App.jsx           Router + providers
  styles/                     tokens.css (design tokens) · global.css (reset, focus, grain)
  context/                    AuthContext · BrewsContext · ToastContext
  services/                   authService · brewService   ← mock “API” over localStorage
  hooks/                      useDocumentTitle · useRouteFocus · useDebouncedValue · useBrewSuggestions
  utils/                      format · brewStats · brewQuery · validation · storage · random (+ *.test.js)
  data/                       constants · generateBrews (deterministic 1,200-brew generator)
  components/
    layout/                   Layout · SiteHeader · SiteFooter · SkipLink · RequireAuth
    ui/                       Button · Dialog · FormField · CupRating · CupScore · Pagination · EmptyState · ToastRegion · Wordmark · CupGlyph
    brews/                    StatsSummary · BestBrew · RecentBeans · BrewFilters · BrewRow · RecipeSpecs · BrewForm · MethodPicker · dialogs
    auth/                     AuthLayout · PasswordField · PasswordRequirements
    illustrations/            JournalSpread · CoffeeBag · EmptyCup
    recipes/                  SweetSpotCard · RecipeCard · RecipeTrend · InsightBars · RecipeDialogs
  pages/                      Home · MyBrews · NewBrew · EditBrew · Login · Register · NotFound
  features/tastingBoard/      Self-contained module (teammate-owned in the original app):
                              pages · components · hooks/useReviews · services/reviewService · data/seedReviews
```

- Every reusable component has its own `.jsx` file and CSS Module, and declares PropTypes.
- **Services mirror REST calls.** `brewService`, `authService` and `reviewService` are the only
  modules that touch storage. Each function is commented with the Express endpoint that should
  replace it.
- **Filter state lives in the URL** (`/brews?method=Espresso&rating=5&page=3`). Filters survive a
  refresh and the round trip to the edit page.
- **Only seven runtime dependencies:** React, React DOM, React Router, Lucide React, PropTypes and
  two self-hosted font packages.

## Implemented features

**Global**

- Sticky header with an active-route indicator, the account chip (with a demo badge) and Log out.
- Keyboard-accessible mobile menu: `aria-expanded`, Escape to close, closes on route change and on
  an outside click.
- Skip link; focus moves to the page `<h1>` on client-side navigation; per-page `<title>`.
- Toast notifications in persistent live regions (polite for success, assertive for errors). They
  pause on hover or focus and can be dismissed.
- Protected routes redirect to Login and return you afterwards (`?next=`, restricted to same-site
  paths).

**Homepage:** editorial hero with the required headline, copy and both calls to action; the two
core experiences; a three-step “How Cuppa works”; a closing call to action; the footer.

**My Brews dashboard**

- Greeting, heading, description, and a dominant **+ Log a Brew** button in the heading area,
  above the fold at every tested size.
- Summary strip computed from the data: total brews, average rating, most-used method (with its
  share), five-cup brews.
- **Best brew** feature showing bean/roaster, origin, method, ratio, grind, time, °F, rating and
  notes, with **Repeat this brew** and **View details**.
- **Recently brewed:** the last four distinct coffees, each with a one-tap Repeat.
- **Brew history:**
  - Search by bean or roaster; filter by method and rating; sort by newest, oldest or highest
    rated.
  - A **More filters** disclosure with origin and date range.
  - **Clear filters** showing how many filters are active.
  - A debounced result count announced to screen readers.
  - **Cards** (the original grid, method-coloured edges, relative dates) or **List** (dated journal
    rows); the choice is remembered in this browser.
  - Pagination with 12 per page and a compact “Page X of Y” on mobile.
- Row actions: **Details** (dialog), **Edit**, **Repeat**, **Delete** (confirmation dialog). Each
  has a unique accessible name, e.g. “Edit Hearth & Kiln · Kochere, Dec 3, 2026”.
- Empty states for a new user and for a search with no matches. A newly saved or edited brew is
  highlighted as “Just saved”.
- **Reset demo data**, behind a confirmation.

**Log a Brew / Repeat / Edit**

- Three numbered sections (Your coffee · Your recipe · Your experience), with a section index that
  shows each section's completion.
- Native inputs throughout:
  - autocomplete `datalist` for bean and origin;
  - radio tiles for method;
  - `select` for grind;
  - text inputs for ratio and brew time (they accept `1:16` or `16`, and `3:30` or `14:00:00`);
  - `type=number` for **Water temperature (°F)**, with a visible °F suffix;
  - `type=date` for the brew date, which can't be in the future.
- Examples and placeholders change with the chosen method (espresso suggests `1:2` and `0:28`).
- Inline validation on blur, an error summary on submit (focused, with links to each field), and
  descriptive messages with an icon (not colour alone).
- Accessible cup rating built on native radio inputs, also shown in text (“4 of 5 · Really good”).
- Cancel asks before discarding unsaved changes. Saving returns to the dashboard with a success
  toast and updated stats.
- **Edit** is clearly marked (eyebrow and badge) and asks **“Save changes to this brew?”**
  (Cancel / Confirm changes). Cancel or Escape returns to the form with the edits intact.

**Tasting Board** (feature module)

- Editorial heading, introduction and a featured five-cup review; 240 seeded reviews.
- Every card shows that coffee's **average rating and review count**, grouped by coffee and
  roaster and recalculated whenever a review is added, edited or deleted.
- Search across coffee, roaster, origin and notes; filters for roaster, origin, roast and rating; sort;
  “Only my reviews”; and popular-tasting-note chips (`aria-pressed`).
- Review cards with bean, roaster, origin, roast, cup rating, tasting notes, reviewer and date,
  plus a coffee-bag illustration whose colour comes from the roaster and origin.
- Create, edit and delete reviews. Edit and Delete appear **only for the signed-in user's own
  reviews**, and the same ownership check is enforced in the data hook and on the edit route.

**Login and Register**

- The original centred card on the bean pattern, with the caramel-to-cherry stripe, user and lock
  icons inside the fields, and a short quote underneath.
- Username, password and a show/hide toggle (`aria-pressed`); clear field and form-level errors.
- A clearly labelled **demo account** option.
- Register lists the **password requirements before you submit**, with live met / not-met
  feedback in text and icon.
- Both pages say plainly that this is mock authentication.

## Usability findings → fixes

| #   | Finding (original study, 3 participants)        | Fix in Cuppa 2.0                                                                                                                                                                                                                                                            |
| --- | ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Password requirements were unclear              | `PasswordRequirements` sits beside the password field from the start, is linked through `aria-describedby`, and updates live (met / not met yet). After a failed submit, unmet rules turn red with an ✕ and a text description.                                             |
| 2   | Water temperature units were unclear            | The field is labelled **“Water temperature (°F)”**, has a °F suffix and a Fahrenheit hint, and the validation messages mention °F. Every displayed temperature uses `formatTemp()` → `200°F`. The app uses Fahrenheit throughout.                                           |
| 3   | Log a Brew was not prominent enough             | The largest, darkest button on the page, in the dashboard heading area: 56px tall and full-width on mobile. `npm run test:responsive` confirms it is above the fold from 320px to 1440px. It's also reachable from the footer, the empty state and every **Repeat** action. |
| 4   | Editing had no confirmation                     | A native `<dialog>`: “Save changes to this brew?” with **Cancel** (focused first) and **Confirm changes**. Escape or Cancel keeps the edits in the form, and focus returns to Save. Edit mode is also labelled on the page.                                                 |
| -   | One participant wanted more filters; two didn't | Method, rating and sort stay visible. Origin and date range sit behind a **More filters** disclosure, so nothing extra shows up for people who don't need it.                                                                                                               |
| -   | Participants liked the cup rating               | Kept and improved: native radio inputs, arrow-key support, a hover preview and a text readout.                                                                                                                                                                              |

## Coffee Reviews usability study (Sai Varun) → fixes

A second study tested the Tasting Board with four tasks: T1 filter by roaster and rating and read
the average, T2 log in and write a five-cup review, T3 edit that review, T4 delete it. These are
the six issues it found and what changed. `npm run test:study` replays all four tasks in Chrome and
checks every fix below.

| #   | Finding                                                                                      | Fix                                                                                                                                                                                                                                                                                                                                               |
| --- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | “Tasting Board” didn't say what it was, and people mixed up Log a Brew and writing a review  | Renamed **Coffee Reviews** in the nav, footer, page title and heading (the “Tasting Board” name stays as the eyebrow). The Home cards mark My Brews **Private · only you** and Coffee Reviews **Public · for everyone**. (A purpose note on each page was tried and later removed to keep the pages clean.)                                       |
| 2   | After logging in, people landed on My Brews and had to find their way back to write a review | Log in / Get Started in the header carry `?next=` with the current page, so logging in from Coffee Reviews returns you there. The Home cards are marked **Private · only you** and **Public · for everyone**, and each has its own action: **Log a Brew** and **Write a review** (which goes through login and then straight to the review form). |
| 3   | The review's own rating and the coffee's average rating looked the same                      | Each card labels its cups **“This review’s rating”**, and the average box says **“Average of all N reviews for this coffee”** (or “this is the only review of this coffee”). The rating filter is also labelled “This review’s rating”.                                                                                                           |
| 4   | There was no single place to find your own reviews to edit or delete                         | New **My Reviews** page (`/my-reviews`, signed in only) in the nav, footer and Coffee Reviews header, with edit and delete on each card. Editing from My Reviews returns to My Reviews.                                                                                                                                                           |
| 5   | Publishing, editing and deleting gave no clear confirmation                                  | Toasts (“Review published”, “Review updated”, “Review deleted”), and the saved review appears first with a **Just posted** / **Just updated** tag.                                                                                                                                                                                                |
| 6   | Filtering didn't say how many reviews matched                                                | The results header reads **“16 reviews found (of 240)”** while filters are on.                                                                                                                                                                                                                                                                    |

## Recipe Book

A second page for the brew journal (`/recipes`, signed in), joining insights and a recipe book:
Cuppa finds the recipe behind your best cups and keeps the ones you save.

- **Your sweet spots.** For each method with at least five brews: the ratio your cups rate highest
  at, plus the grind, time and water of your 4- and 5-cup brews at that ratio and the coffee you
  brewed it with most. Each card shows its evidence (“Brews at 1:2 average 4.2 cups across 45
  brews. Your Espresso average is 3.6”) and a “+0.6 cups” lift.
- **Brew this** opens Log a Brew prefilled with the recipe (`/brews/new?sweet=…` or `?recipe=…`),
  with Back and Cancel returning to the Recipe Book.
- **My Recipe Book.** Save a sweet spot, or tap the bookmark on any brew card in My Brews, and
  name it (“Weekday V60”). Each saved recipe shows how often you've brewed it, its average, when
  you last brewed it and a small trend line with the trend in words (“Up 0.7 cups over your last
  3 brews”). Rename and remove (with confirmation) on every card.
- **What makes your best cups.** Average rating by method, by ratio (with a method picker) and by
  year, on an honest 0–5 scale.
- **Summary strip:** saved recipes, strongest sweet spot, and how your average cup changed.
- **Data:** everything is computed from the brew log in `utils/recipeInsights.js` (pure functions,
  unit-tested). Saved recipes live in `services/recipeService.js` behind `RecipesContext`. The demo
  account starts with three saved recipes. Demo ratings now depend on how close each brew is to
  its method's ideal ratio, time and temperature, and improve slightly over time, so the insights
  have real patterns to find.

## Accessibility

Target: **WCAG 2.2 AA**. What's in place:

- Landmarks: header, main and footer, plus three labelled navs (main, mobile and footer), and
  `role="search"` on the filter forms.
- One `<h1>` per page with a logical heading order.
- Skip link, visible 3px focus rings (a light variant on dark surfaces), and focus moved on
  navigation.
- Only native controls: buttons, links, inputs, selects, radios and checkboxes. No clickable divs.
- Labels tied to every input; errors linked with `aria-describedby` and `aria-invalid`; required
  fields marked with an asterisk and the `required` attribute, plus a legend explaining the
  asterisk.
- Icon-only controls have accessible names. Repeated row actions include context in their names.
- Dialogs use native `<dialog>` with `showModal()`. That provides the inert background and focus
  trap; the component adds initial focus (Cancel on destructive dialogs), Escape handling and focus
  restoration, with a fallback when the trigger has been removed.
- Toasts and result counts are announced through live regions that exist before any message
  appears.
- State is never shown by colour alone: text plus icons for errors, success, the selected rating,
  active filters and pressed chips.
- Text contrast is AA or better on every surface; form-control borders are at least 4:1.
- `prefers-reduced-motion` turns off every animation; layouts reflow at 320px and at 400% zoom.
- Images and illustrations: the hero photo has descriptive alt text; purely decorative art is
  `aria-hidden`.
- Charts: each Recipe Book chart has a written summary, names and values every bar in text, marks
  the best bar with a “Best” label (not colour alone), and has a **Show as a table** data table.

## Test results

All results below are from the production build (`vite build` + `vite preview`), with Chrome
158 on macOS.

| Check                                            | Result                                                                    |
| ------------------------------------------------ | ------------------------------------------------------------------------- |
| `npm run lint` (ESLint + jsx-a11y strict)        | ✅ 0 errors, 0 warnings                                                   |
| `npm run format:check` (Prettier)                | ✅ all files formatted                                                    |
| `npm test` (Vitest)                              | ✅ 30 tests, 6 files                                                      |
| `npm run build`                                  | ✅ JS 440 kB (137 kB gzip), CSS 92 kB (16 kB gzip)                        |
| `npm run test:a11y` (axe-core, WCAG 2.2 AA + BP) | ✅ **0 violations** across 35 audits (9 routes × 2 viewports + 17 states) |
| `npm run test:e2e` (13-step workflow)            | ✅ all steps pass, including focus checks and persistence after reload    |
| `npm run test:responsive`                        | ✅ no horizontal overflow on 54 route × viewport combinations             |
| `npm run test:study` (Coffee Reviews study)      | ✅ T1–T4 pass: filters + count, login return, publish, edit, delete       |
| `npm run test:recipes` (Recipe Book)             | ✅ 8 checks: save, Brew this, save from a brew, rename, remove, charts    |
| `npm run test:keyboard`                          | ✅ skip link, route focus, dialogs, cup rating arrows, mobile menu        |
| Lighthouse (mobile preset, 10 routes)            | ✅ Accessibility **100** on every route (table below)                     |

**Lighthouse 13**: default mobile emulation with simulated throttling. Signed-in routes were
audited in a Chrome profile signed in to the demo account (`--disable-storage-reset`), so they
score the real page rather than the redirect to Login.

| Route                   | Performance | Accessibility | Best Practices | SEO |
| ----------------------- | ----------- | ------------- | -------------- | --- |
| `/`                     | 100         | 100           | 100            | 100 |
| `/brews`                | 100         | 100           | 100            | 100 |
| `/brews/new`            | 100         | 100           | 100            | 100 |
| `/recipes`              | 100         | 100           | 100            | 100 |
| `/brews/brew-1200/edit` | 100         | 100           | 100            | 100 |
| `/tastings`             | 100         | 100           | 100            | 100 |
| `/tastings/new`         | 100         | 100           | 100            | 100 |
| `/my-reviews`           | 100         | 100           | 100            | 100 |
| `/login`                | 100         | 100           | 100            | 100 |
| `/register`             | 100         | 100           | 100            | 100 |

Issues found and fixed during testing:

- A toast live region used `role="status"` directly on a `<ul>` (axe `aria-allowed-role`).
- Caramel section numerals were 3.6:1 contrast (now `--caramel-ink`, 5.6:1).
- The global list reset was overriding component margins.
- A filter race condition: React Router 7 applies navigations as transitions, so quick filter
  changes read stale state. Filter state now lives in React and is mirrored to the URL.
- Layout shift (CLS 0.78) from loading brews in an effect. They now load synchronously.
- The missing `robots.txt`.
- V2: footer layout shift (CLS 0.81) while a protected route redirects to Login and the italic font
  loads. `<main>` now reserves the viewport height.
- V2: the workflow test read focus one frame before the app moved it after a delete; it now waits
  for focus instead of racing it.

## Deployment

This is no longer a standalone static frontend - it's served by the real Express backend in
`../backend`, exactly like the original Cuppa. `npm run build` here produces `dist/`, and
`backend/server.js` serves it (`express.static(".../frontend/dist")`) with an SPA fallback to
`index.html` so client-side routes survive a refresh. There's no separate static-hosting step.

To run it locally: `npm run build` here, then `cd ../backend && npm start` (needs `MONGODB_URI`
and `SESSION_SECRET` in its environment) and open http://localhost:3000. For `npm run dev`
instead, this file's `vite.config.js` proxies `/api/*` to `http://localhost:3000`, so run the
backend alongside `npm run dev` the same way.

To deploy: on Render, **New → Web Service**, point it at the `final-project-v2` branch of this
repo (not `main` - that's the graded Project 3 submission and stays on its own, untouched Render
service), build command `cd frontend && npm install && npm run build && cd ../backend && npm install`,
start command `cd backend && npm start`, and set `MONGODB_URI`/`SESSION_SECRET` in that service's
own environment variables (use a separate database from the submitted app's, so nothing here can
ever affect graded data).

## Screenshots

Desktop (1440px) and mobile (390px) full-page captures of every major page are in
[`docs/screenshots/`](docs/screenshots). Regenerate them with `npm run screenshots`.

| Page           | Desktop                                                             | Mobile                                                            |
| -------------- | ------------------------------------------------------------------- | ----------------------------------------------------------------- |
| Home           | [home-desktop](docs/screenshots/home-desktop.png)                   | [home-mobile](docs/screenshots/home-mobile.png)                   |
| My Brews       | [my-brews-desktop](docs/screenshots/my-brews-desktop.png)           | [my-brews-mobile](docs/screenshots/my-brews-mobile.png)           |
| Log a Brew     | [log-brew-desktop](docs/screenshots/log-brew-desktop.png)           | [log-brew-mobile](docs/screenshots/log-brew-mobile.png)           |
| Edit Brew      | [edit-brew-desktop](docs/screenshots/edit-brew-desktop.png)         | [edit-brew-mobile](docs/screenshots/edit-brew-mobile.png)         |
| Coffee Reviews | [tasting-board-desktop](docs/screenshots/tasting-board-desktop.png) | [tasting-board-mobile](docs/screenshots/tasting-board-mobile.png) |
| My Reviews     | [my-reviews-desktop](docs/screenshots/my-reviews-desktop.png)       | [my-reviews-mobile](docs/screenshots/my-reviews-mobile.png)       |
| Recipe Book    | [recipe-book-desktop](docs/screenshots/recipe-book-desktop.png)     | [recipe-book-mobile](docs/screenshots/recipe-book-mobile.png)     |
| Login          | [login-desktop](docs/screenshots/login-desktop.png)                 | [login-mobile](docs/screenshots/login-mobile.png)                 |
| Register       | [register-desktop](docs/screenshots/register-desktop.png)           | [register-mobile](docs/screenshots/register-mobile.png)           |

## What changed when this was wired to the real backend

This section used to be a forward-looking plan ("mock functionality to connect to the backend").
It's now a record of what actually happened during the migration onto `final-project-v2`:

| Was (prototype-v1, mock)                                                                  | Is now (real Express + MongoDB backend)                                                                                                                                                                                                                                                                                            |
| ----------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `services/authService.js`: users and session in localStorage, unsalted SHA-256            | Real `POST /api/auth/register`, `/login`, `/logout`, `GET /session` (bcrypt + Passport + an express-session/connect-mongo cookie). See `authService.js` and `AuthContext.jsx`.                                                                                                                                                     |
| `services/brewService.js`: `loadBrews` / `saveBrews` / `buildBrew` over localStorage      | `GET/POST /api/brews`, `PUT/DELETE /api/brews/:id`, scoped to the signed-in user. `brewMapper.js` converts between this app's brew shape (`bean`, `ratio` as a number, `brewTimeSec`, `tempF`) and the backend's wire shape (`beanName`, `ratio` as `"1:16"`, `brewTime` as `"3:30"`, `waterTemp`), so nothing else had to change. |
| `BrewsContext`: synchronous, bulk-array localStorage read/write on every change           | Fetches the signed-in user's brews once (`GET /api/brews`), then `addBrew`/`updateBrew`/`deleteBrew` are real async calls; filter/sort/paginate stay client-side exactly as before.                                                                                                                                                |
| `data/generateBrews.js`: 1,200 synthetic brews generated in the browser for the demo user | Removed from the runtime path. The real 1,200-brew seed already lives in MongoDB (`backend/scripts/seedBrews.js`, account `demo_brewer`). The generator is kept only as a deterministic fixture for `brewQuery.test.js`.                                                                                                           |
| `features/tastingBoard/services/reviewService.js`, `seedReviews.js`'s mock list           | `GET/POST /api/tastings`, `PUT/DELETE /api/tastings/:id`. `reviewMapper.js` handles the `coffee` ↔ `coffeeName` rename. `roastLevel`, `process` and `body` were added to the backend (`db/tastings.js`, additive and optional - older seeded reviews just don't have them).                                                        |
| Review ownership checked only on the client (`useReviews`)                                | Still checked on the client for UX, **and** re-checked by the server (`PUT/DELETE /api/tastings/:id` only match `{ _id, userId }`).                                                                                                                                                                                                |
| `RequireAuth`: read a local session object synchronously                                  | Asks the server (`GET /api/auth/session`) once on load; `AuthContext` exposes `checkingSession` so a signed-in user isn't bounced to `/login` for a flash while that request is in flight.                                                                                                                                         |
| **Reset demo data** (restored the original 1,200 brews from a bundled generator)          | Removed. The real `demo_brewer` account is shared by everyone trying the deployed site, not private to one browser, so a self-serve "wipe and regenerate" button isn't safe to expose. My Brews shows a plain notice instead: "You're using the shared demo account - changes are visible to anyone else using it too."            |
| `services/recipeService.js` (saved Recipe Book entries)                                   | **Intentionally left as-is.** Sweet-spot insights are computed from real brews; named _saved_ recipes still live in localStorage per browser (disclosed on the Recipe Book page). There's no `recipes` collection - adding one was judged lower priority than the Brew Log/Coffee Reviews CRUD the rubric actually grades.         |
| Login/Register disclaimer: "accounts are simulated and stored in this browser"            | Updated to say accounts are real and stored on the server, since that's now true.                                                                                                                                                                                                                                                  |

## Known limitations

- **Photography.** Only the hero uses a photo (the original Cuppa `hero-coffee.jpg`); confirm its
  licence before any public release beyond the course.
- **Saved Recipe Book entries are per browser.** Brews and Coffee Reviews are real and shared
  (MongoDB); the _named, saved_ recipes in the Recipe Book are still `localStorage`-only and won't
  follow you to another device. See "What changed when this was wired to the real backend" above.
- **Optional enhancements not built:** dark theme and method illustrations. Each would add
  contrast testing and complexity without serving the core workflow yet.
- **Testing scope.** Accessibility was tested with axe-core, Lighthouse and scripted keyboard
  checks in Chrome, against the static prototype before this migration. Re-run `npm run
test:browser` against the real backend (see Deployment) before relying on these results again,
  and do a manual screen-reader pass (VoiceOver/NVDA) and a check in Safari/Firefox - none of
  those were covered either.
- Date inputs use the browser's locale format (e.g. `12/11/2026` in en-US).
- The shared `demo_brewer` account's 1,200 brews live in MongoDB now (see `backend/scripts/
seedBrews.js`), not in `localStorage` - "Reset demo data" was removed because this is no longer
  a private per-browser copy (see the migration table above).

## License

[MIT](LICENSE)
