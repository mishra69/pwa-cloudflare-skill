---
name: build-loop
version: 1.0.0
description: A working method for a long-lived app built with Claude over many sessions. It keeps a tiered spec whose sections expire, an append-only decision log, and a test suite aimed at where bugs actually escape (unit tests for logic, Playwright end-to-end tests that run the real app with its service worker in a phone-sized browser). It also covers checking real data before asking the user to test, and a short list of what only the phone can show. Use it when starting or setting up a new app, adding a CLAUDE.md, spec or decision log, deciding how to test a PWA or Cloudflare Worker app, writing e2e tests, fixing a bug a user reported, or running a retrospective on how the project is going. Use it even if the user only says "set this up like Bitebook", "add the decision log" or "add tests like my other app".
---

# The build loop

A method for an app that one person builds with Claude over weeks, across many sessions
whose context gets summarized and lost. The repo is the only memory that lasts, so the
method puts what matters into it: **why** (the decision log), **what's true now** (the spec,
with dates that say how far to trust it), and **that it still works** (tests that run before
every deploy).

It came out of a meal-logging PWA on Cloudflare Workers (61 decisions, 85 unit and 45 e2e
tests over 8 weeks). The `pwa-cloudflare` skill covers the PWA layer; this one covers how
the project is run. Neither needs the other.

## The loop

Every change goes through the same steps, in one commit where possible:

1. **Decide.** Talk product questions through with the user; they decide. Anything that
   changes Core or Contract, or reverses an earlier choice, gets a new decision entry.
2. **Update the spec** sections the change touches and bump their `Verified` dates. A built
   Contract shrinks to a pointer at the code. A built Plan item leaves the build order.
3. **Build with tests.** Unit tests for logic, e2e tests for flows. For a bug fix, write the
   test first and watch it fail on the old code. A test that never failed proves nothing.
4. **Ship.** Migrations, then deploy, as separate commands. Then check that the live site
   refuses requests without a session.
5. **Say what only the phone can show.** Add it to the spec's "needs a phone" list and tell
   the user. Before asking them to test, check their real data (database, logs,
   diagnostics); it often answers the question.

The doc change belongs in the same commit as the code. A doc change planned for "later"
rarely happens.

## Setting up a project

Copy from `assets/` and adapt the names:

| File | Goes to | What it is |
|---|---|---|
| `CLAUDE.md` | repo root | The working rules: doc tiers, the loop, tests. Fill in the app's name and commands. |
| `SPEC.md` | `docs/` | A skeleton with tiered section headers. |
| `decisions.md` | `docs/` | The log's header and a first entry. |
| `spec-expired.sh` | `scripts/` | Lists Plan sections past their `Expires` date. Run it at the start of each session. |
| `e2e-server.sh` | `scripts/` | Starts the app on a fresh local database with sign-in and paid services stubbed. |
| `playwright.config.ts` | repo root | Phone viewport, fixed time zone, one worker, the server above. |
| `helpers.ts` | `tests/e2e/` | `openApp` (service worker in control), `sql`, `holdFetch`. |

Then read the two references as you need them:

- **`references/docs.md`**: the tier rules, what deserves a decision entry and how to write
  one, keeping the spec short, the "needs a phone" list.
- **`references/testing.md`**: what to unit test, how the e2e setup works and why, PWA and
  Workers pitfalls (service workers hide requests from `page.route`), testing bug fixes,
  flaky tests, real-data checks.

For an existing project, add the files and write decision entries only for choices that
are still live. Don't reconstruct history.

## Habits that keep it honest

- **Start of session:** run `scripts/spec-expired.sh` and mention expired sections before
  relying on them. An expired Plan section is a hint: check the code first.
- **Precedence when docs and code disagree:** Core > code > Contract text > Plan text. If
  code contradicts Core, it's a bug, or Core needs a new decision. Never quietly follow the
  code.
- **Bug-fix commits start with `Fix:` and say who found it** ("found by: user on iPhone",
  "found by: e2e test", "found by: data check"). A retrospective is then one
  `git log --grep '^Fix:'` instead of reading old chats.
- **Real data before asking.** When something needs confirming, query the live database or
  logs first. Ask the user only what the data can't show, and give them the numbers.
- **Instrument the slow or flaky path.** A diagnostic event per step (with timings and the
  build version) turns "it felt slow" into a cause. In Bitebook, the guess was "photos are
  downloaded again"; the timings showed the photos took 15 ms from the local cache and an
  unrelated list load took 30 s.

## Retrospectives

When the user asks how the method is working, answer from evidence:

- **Docs:** entry count and size, how often entries amend earlier ones, how often code
  comments cite decision numbers, which spec sections are stale (often the "needs a phone"
  list, where checked items never get removed).
- **Tests:** count the failing runs and sort them by cause: a real bug caught, a test
  updated for an intended change, flaky, or written to fail first. Separately, count the
  bugs the user found that the tests missed, and look for their pattern. In Bitebook most
  escaped bugs were phone-only: leaving and returning to the app, Safari scrolling, timing.
  Aim new tests there.
- Be honest about the credit. Tests mostly work as a net against old bugs coming back;
  real-data checks often find more.
