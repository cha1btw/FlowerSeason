# December restaurant workshop program Implementation Plan

> Execute inline using superpowers:executing-plans. Commit and publication require the owner's approval after review of the tested result.

**Goal:** Keep the current calendar UI and replace its data with the owner's seven December 2026 sessions.
**Architecture:** A shared seven-session definition feeds the demo and an atomic one-time database adjustment. Existing matching classical sessions keep their IDs, capacity, durations and bookings. Retire superseded legacy sessions by closing requests, never deleting records or moving their guests to a different venue or format.
**Tech Stack:** TypeScript, Drizzle/PostgreSQL, Node test runner, Next.js, Docker.
**Spec:** Owner's schedule in this chat: 12/12 11:00 and 20/12 11:00 mini wreaths at ресторан Тісто, сир і тітка Белла, 1800 UAH; 13/12 11:00 classical wreaths at ресторан Улюблений дядя, 2900 UAH; 19/12 and 26/12 at 11:00 and 14:00 classical wreaths at кафе Матільда, 2900 UAH. All times Europe/Kyiv.

## Global Constraints
- Preserve calendar component/layout, existing bookings, paid amounts, and historical events.
- Ukrainian copy, no emoji. Only FlowerSeason repository/project; no dependencies or Vercel CLI.
- Existing capacity/duration remain; new rows use the current defaults of 10 places / 120 minutes.
- No commit, push, production migration or deployment until current-task approval.

## Review Focus
- Seven slots map to correct Kyiv starts, prices and venues, including both afternoon slots.
- Existing December 19/26 11:00 booking identities survive; superseded December 12 16:00 history remains intact and hidden from new requests.
- Rerunning preparation preserves subsequent owner edits and creates no duplicates.
- Ambiguous duplicate candidates abort atomically without losing bookings.
- Older seed entrypoints cannot reintroduce the superseded program after this update.

## Tasks
- [x] Add real prepare-db integration tests for fresh/legacy databases, seven outputs, repeat builds, preserved bookings and conflicts; demonstrate expected failure.
- [x] Add shared program and transactional update, wire build preparation, and update demo data/documentation.
- [x] Run Docker typecheck/test and browser checks on desktop/phone without changing calendar layout; obtain independent code review.
- [x] Present tested schedule and ask for commit/publication approval; leave live site unchanged until then.

## Ledger
- Baseline: branch work at 2c27200; pre-existing next-env.d.ts change preserved.
- Live read-only check: three upcoming legacy sessions (December 12 16:00, 19/26 11:00) at the old Matilda venue; capacity/duration 10/120.
- Decision: superseded session booking records remain attached to their original time/format; no silent guest transfers to the new mini workshop.

- Review fix: Docker startup now calls the same preparation entrypoint as production builds.
- Review fix: retire only the exact superseded legacy slots, including the historical straw workshop; preserve separately created December events and their bookings.
- Review fix: recognize mixed old/new known classical titles and Matilda venue labels; duplicates still abort atomically.
- Regression evidence: new tests failed before these fixes for an independent booked December 28 event, direct upgrade from the original five slots, and both mixed metadata variants.
- Final verification: Docker typecheck passed; full suite 106 passed, 19 skipped, zero failures. Desktop (1440px) and phone (390px) checks confirmed all seven cards, dates and booking forms with no overflow or browser errors.
- Rebuilt/recreated Docker app with the updated startup command; /workshops returned HTTP 200 with the seven requested slots. Production remains unchanged pending approval.
- Owner approved committing and publishing the reviewed schedule on December 7, 2026 ("Да давай").
