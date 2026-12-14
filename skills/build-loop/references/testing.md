# Testing

Two layers, both run before every commit that changes behavior: `npm test` (unit, Vitest)
and `npm run test:e2e` (Playwright). Add or update tests in the same commit as the change.
Don't test only through throwaway scripts: a check that isn't in the suite doesn't protect
the next change.

## Unit tests: logic, kept pure

Put logic that can be wrong in small pure modules (`src/shared/`): parsing, scoring, time
zone math, budgets, validation. Pass `now`, the time zone and the state in as arguments.

- **Don't import platform modules into them.** `cloudflare:workers` doesn't resolve under
  Node, so a pure function in a file that also imports a Durable Object breaks its tests.
  Move it out.
- **Test edges, not the happy path twice.** DST nights, a `+05:30` zone, empty and
  malformed input (Bitebook's tests caught `Number("")` counting an unreadable line as
  0 kcal), limits at exactly the boundary.
- **Real outside replies become fixtures.** When a model or API returns something real,
  save it under `tests/fixtures/` and test the parser against it. Made-up replies are
  tidier than real ones.

## End-to-end tests: the real app, phone-sized

Playwright drives the built app, served locally by the real Worker runtime, on a fresh
database each run. See `assets/playwright.config.ts` and `assets/e2e-server.sh`.

**The setup and why:**

- **A fresh local database per run**, with migrations applied (`e2e-server.sh`). Tests can
  assume a known start. `workers: 1`, because the tests share it.
- **Sign-in disabled, on localhost only.** An `AUTH_DISABLED=1` var makes the Worker treat
  requests as a fixed dev user, but **only when the host is localhost**, so the variable
  can never open the live site. Check that the live site refuses requests without a
  session after every deploy.
- **External and paid services stubbed** with vars set only for the e2e build
  (`PUSH_STUB`, `TRANSCRIBE_STUB`, a model API stub). A stub returns a realistic canned
  result and records what it was asked, so tests can assert on the request.
- **Phone conditions:** a 390×844 viewport, a fixed `timezoneId` (choose one that isn't
  UTC, so offset bugs show up), and a fake camera and microphone through Chromium flags
  (`--use-fake-device-for-media-stream`).
- **The service worker in control**, as on the phone. `openApp` loads the page, waits for
  `navigator.serviceWorker.ready` and reloads. Tests that skip this miss caching bugs.

**Seeding state:** create data through the app's own API where you can (it's the
contract). For state the UI can't create yet, the `sql` helper runs SQL against the local
database. Use dates relative to today: fixed dates age out of "last 30 days" windows and
break tests weeks later.

## PWA pitfalls

- **`page.route` doesn't see requests the service worker makes.** If the SW handles
  `fetch`, the page's requests go through it, and Playwright's routing misses them. To
  delay or fail a request, patch `window.fetch` in the page instead (`holdFetch` in
  `helpers.ts`). Don't set `serviceWorkers: "block"`, because then you're testing a
  different app.
- **Hold requests to test in-flight states.** A button that becomes tappable again while an
  import is still finishing only shows up if the request is slow. Hold it, assert the
  button stays disabled, release, assert the result.
- **Test leaving and coming back.** Most bugs that reach the phone happen when the user
  switches apps mid-task and iOS suspends or reloads the PWA. Reload or navigate away in
  the middle of a flow (an open draft, a batch being created, an import) and check that
  state survives.
- **Locators:** prefer roles and accessible names (`getByRole("button", { name: "Save" })`).
  Scope them to a container when the same text appears twice, or strict mode fails.

## Bug fixes: fail first

For every bug the user reports:

1. Write a test that reproduces it, and run it on the current code. **It must fail.** If it
   passes, it isn't testing the bug.
2. Fix, and watch it pass.
3. Commit with `Fix:` and who found it.

If the bug can't be reproduced off the device (Safari scrolling, OS camera behavior), say
so, add a diagnostic event around it, and add it to the "needs a phone" list.

## Flaky tests

A test that fails at random teaches everyone to ignore red. When one fails and passes on
rerun, find the cause rather than rerunning until green: usually a fixed sleep instead of an
`expect.poll`, a time-of-day dependency, or a shared-state leak between tests. Fix it in the
next change that touches the area.

## Real-data checks

Tests run on fake data in a desktop browser. Real use is the other half:

- **Diagnostic events.** The app sends small events (`{type, ms, version, online,
  visibility}`) for slow or fragile steps to a table. They show what happened on the phone
  without asking the user to reproduce it.
- **Query before asking.** "Does the nightly automation run?" is answered by the run
  table's timestamps. "Is it fixed?" is answered by the timings since the fix's version.
- **Mine the data for decisions.** Bitebook's 30-minute settle time came from counting
  how late real re-estimates happened (all 5 within 30 minutes).

## What the tests can't show

Desktop Chromium isn't iOS Safari or an installed PWA. Push delivery, the camera sheet, OS
suspension, Safari's scroll and safe-area quirks, and Shortcuts need the device. Those go on
the "needs a phone" list (see `docs.md`), backed by diagnostic events so the next question
can be answered from data.
