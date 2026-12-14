# The spec and the decision log

## Why two documents

The **spec** says what's true now. It gets edited. The **decision log** says why, and never
gets edited: an entry is a record of what was known and chosen on that date. When a later
session wonders "why does it wait 30 minutes?", the log answers in seconds, and the change
can be made without re-arguing the original reasons.

## Spec tiers

Every section of `docs/SPEC.md` starts with a header line:

```
> **Tier:** Core | Contract | Plan · **Verified:** YYYY-MM-DD · **Expires:** YYYY-MM-DD
```

- **Core** (long-lived): purpose, principles, invariants ("photos never leave the user's
  storage"). No expiry. If code contradicts Core, treat it as a bug or ask whether Core
  should change. A Core change needs a decision entry.
- **Contract** (medium-lived): formats that outlive a version of the code, such as an API
  reply schema, the database schema or a storage key layout. Version them. Once built, **the
  code is authoritative**: shrink the section to a pointer at the file plus the reasoning
  the code can't hold.
- **Plan** (short-lived): stack choices, screens, build order, open questions, the "needs a
  phone" list. Give them an `Expires` date 2 to 12 weeks out. A Plan section past that date
  is a **hint, not an instruction**: check the code, then re-verify (new dates) or delete
  it. Delete built Plan items, because the code and git history are the record.

`Verified` is bumped whenever a commit changes behavior the section describes.

**Keep it short.** Don't restate in the spec what the code says clearly. A spec that copies
the code goes stale the first time the code changes without it.

## What deserves a decision entry

Write one when a change:

- alters Core or a Contract;
- reverses or amends an earlier decision;
- picks between real alternatives the user weighed (a product question);
- adopts a number that will be questioned later (a timeout, a budget, a limit), with the
  data behind it.

Don't write one for a bug fix, a refactor or a test. Those belong in commits.

## Entry format

```markdown
## D61 · 2026-12-12 · Meals settle after 30 minutes, not an hour (amends D34)

A meal now goes to Apple Health once its estimate has been unchanged for 30 minutes (still
with no question waiting and nothing queued). The data backs the shorter wait: across 242
analyzed meals, all 5 re-estimates came within 30 minutes of the one before. The user also
saves a meal only once seconds and dessert are in, so late changes are rarer still.
```

- Number, date, and a title that states the decision, not the topic ("Meals settle after
  30 minutes", not "Settling time").
- Name the entry it amends or supersedes in the title.
- Say what was chosen, why, and what was given up. Include the numbers. About 5 to 15
  lines; if an entry needs 30, part of it is probably implementation detail that belongs
  in the code.
- **Append-only.** Never edit an old entry, even to fix it. Add a new one. Its value is as a
  record of what was believed then.
- Cite entries by number in code comments (`// D61`) and spec text. That turns the log into
  something sessions look up rather than read through.

## Growth

Nobody reads the log end to end, so length matters less than findability. A topic can end
up spread over a chain of amendments (D34 → D35 → D50 → D61). When the log passes about
150 entries, add a short index at the top, grouped by topic and listing the current entry
for each. Adding an index isn't editing an entry.

## The "needs a phone" list

A Plan section listing what only a real device can confirm: the installed PWA, push
notifications, camera and microphone, Shortcuts, behavior after the OS suspends the app.
Each item says what to do and what to look for.

It's the section most likely to rot: items get checked and never removed. Before asking the
user about it, check real data. A reminder log with 51 sends, or 18 meals with several voice
notes, confirms the feature without asking. Then remove what's confirmed, keep a one-line
summary of what was checked and how, and delete the section when it's empty.
