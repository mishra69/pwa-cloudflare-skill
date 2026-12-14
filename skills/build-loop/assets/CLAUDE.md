# <App>: working rules

<One or two sentences: what the app is and who uses it.> Start with `docs/SPEC.md`, but
read it according to the rules below. (Method: the `build-loop` skill.)

## How to trust the docs

The spec ages, and its sections age at different speeds. Every section has a header line:

> **Tier:** Core | Contract | Plan · **Verified:** YYYY-MM-DD · **Expires:** YYYY-MM-DD

- **Core** (long-lived): the purpose, principles and invariants. It has no expiry. If code
  contradicts Core, treat that as a bug, or ask whether Core should change. Never quietly
  follow the code. Any change to Core needs a dated entry in `docs/decisions.md`.
- **Contract** (medium-lived): formats that outlive any one version of the code, such as API
  replies, the database schema and storage key layout. They are versioned. Once a contract
  is implemented, **the code is authoritative**: shrink the section to a pointer to the file
  plus the reasoning the code can't hold.
- **Plan** (short-lived): stack choices, screens, build order and open questions. A Plan
  section past its `Expires` date is a **hint, not an instruction**. Check the code first,
  then update the section (new Verified/Expires dates) or delete it. Delete Plan sections
  once they are built, because the code and git history are the record.

Precedence when they disagree: **Core > code > Contract text > Plan text.**

## Keeping it fresh

- At the start of a session, run `scripts/spec-expired.sh` and mention any expired
  sections before relying on them.
- If a commit changes behavior that the spec describes, update that section in the
  same commit and bump its `Verified` date.
- Don't restate in the spec what the code already says clearly.
- `docs/decisions.md` is append-only. Never edit old entries. Add a new entry that
  supersedes the old one.

## How we work

Every change goes through the same loop, in one commit where possible:

1. **Decide.** Talk it through with the user first; they decide product questions. Record
   anything that changes Core or Contract, or reverses an earlier choice, as a new entry
   in `docs/decisions.md`.
2. **Update the spec** sections the change touches, and bump their `Verified` dates.
3. **Build with tests:** unit tests for logic, e2e tests for flows. A bug fix starts with a
   test that fails on the old code.
4. **Ship:** `<migrate command>` for new migrations, then `<deploy command>`. Check the live
   site refuses requests without a session.
5. **List what only the phone can show** in the spec's "needs a phone" section, and say so
   to the user. Check their real data first before asking them to test.

Bug-fix commits start with `Fix:` and say who found it (user on phone, e2e test, data check).

## Tests

Run `npm test` and `npm run test:e2e` before committing a change to behavior, and add or
update tests with it. Don't test only through throwaway scripts.
