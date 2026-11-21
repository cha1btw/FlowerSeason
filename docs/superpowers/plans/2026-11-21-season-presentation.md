# Season presentation Implementation Plan

> Execute inline using superpowers:executing-plans; user supplied the complete requested design and explicitly authorized commit/push.

**Goal:** Two horizontal audience choices, restrained copy, one workshop carousel starting with video, and four December Saturday wreath workshops.
**Architecture:** Retain Next.js/Tailwind components and existing media. Apply a one-time, transactional data adjustment during the existing build preparation; retain booking and session records.
**Tech Stack:** Next.js 16, React 19, TypeScript, Drizzle/Postgres, Docker.
**Spec:** User request in this chat, 2026-11-21.

## Global Constraints
- Only cha1btw/FlowerSeason and flower-season; no Vercel CLI or new dependencies.
- Ukrainian copy; no emoji in website or bot output. Keep copyright and plain directional typography.
- User approved committing and pushing this change; do not delete files or live bookings.
- Preserve the pre-existing generated next-env.d.ts change outside this commit.

## Review Focus
- Cards remain side by side and readable at 320px with no page overflow.
- Carousel retains swipe/button controls and begins with a playable video.
- Existing December rows update once without duplication; later owner edits survive repeat builds.
- December 12 moves to 16:00 Kyiv and preserves bookings, prices and identities.
- Removed workshop is hidden, with booking history retained.

### Task 1: Presentation
- [x] Make gateway two columns at every width; use the matching boxes photo for business.
- [x] Apply the supplied personal portrait once its original file is available.
- [x] Remove separate workshop About image and put video first in carousel.
- [x] Remove emoji from website copy, bot output and related fixtures; keep clear textual statuses.
- [x] Browser checks at 320, 390 and desktop widths; exercise carousel and navigation.

### Task 2: Live schedule
- [x] Add a DB integration test: existing five sessions become four public wreath dates, December 12 16:00 Kyiv, identities/bookings preserved, retry does not revert owner edits.
- [x] Watch test fail, implement transactional one-time adjustment and updated fresh seed/demo schedule, then pass.
- [x] Cover fresh DB and exact-match scope (unrelated dates/sessions untouched).

### Task 3: Verify and publish
- [ ] Run Docker typecheck/test and browser checks, inspect diff and obtain final independent review.
- [ ] Commit only intended files with owner identity; push HEAD to main without force.
- [ ] Wait for Vercel Ready; verify public routes and four-session schedule from live database.

## Ledger
- Baseline: work branch at 954d150; only pre-existing next-env.d.ts differs.
- Ruling: work in existing cloud checkout on work branch; no extra worktree needed for this focused task.
- Ruling: hide the superseded session with closed status, not deletion, to preserve historical bookings.
- Supplied portrait currently only appears inline in chat; requested downloadable attachment and continue independent work.

- Review: fixed partial-seed duplicate and conflicting target-session handling; tests failed before the fix. Kept every booking and both session IDs.
- Review: changed seat-total label to “Місць у заявках”; refreshed the README schedule count.
- Deferred minor: an already displayed Telegram reply keyboard refreshes after /start or /menu; old button taps remain supported.

- Final checks: Docker typecheck passes; 98 tests pass, 19 pre-existing skips. Browser checks pass at 320/390/1440px, including carousel movement.

- Portrait follow-up: received IMG_0571.JPG in the uploaded ZIP, converted to a 1200px WebP without retouching, and applied to the For you gateway card.
