# <App> spec

Before trusting any section, read the header rules in [`CLAUDE.md`](../CLAUDE.md). In short,
**Core** sections are long-lived, **Contract** sections give way to the code once it's
built, and **Plan** sections expire.

---

## 1. Purpose and principles

> **Tier:** Core · **Verified:** YYYY-MM-DD

What the app is for, who it's for, and the invariants that must hold whatever the code
does (e.g. "data never leaves the user's own storage").

## 2. Data model

> **Tier:** Contract · **Verified:** YYYY-MM-DD

Until built: the tables and what each holds. Once built: "See `migrations/`", plus the
reasoning the schema can't show.

## 3. Screens

> **Tier:** Plan · **Verified:** YYYY-MM-DD · **Expires:** YYYY-MM-DD

## 4. Build order

> **Tier:** Plan · **Verified:** YYYY-MM-DD · **Expires:** YYYY-MM-DD

Numbered steps. Remove a step once it's built; parked ideas go in a "Parked" list below.

## 5. What still needs a phone

> **Tier:** Plan · **Verified:** YYYY-MM-DD · **Expires:** YYYY-MM-DD

Checked so far: (one line, and how: by the user, or from real data).

Still to check, then delete this section:

- **<Feature> (D<n>):** what to do on the phone, and what to look for.
