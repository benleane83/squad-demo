# Lambert — History

## Project Context
**Project:** Metacritic Tracker — personalized dashboard for tracking Games, Movies, TV, Music releases with scores, dates, review links, and personal status tracking (Watched/Interested/Not Interested) plus new release alerts.
**Stack:** React, Node.js, Tailwind CSS
**User:** Ben Leane

## Learnings

- **Phase 9 test infrastructure** (2025): Set up vitest for both server and client. Server uses in-memory SQLite via `vi.mock` to isolate DB tests from production data. Client uses jsdom environment with @testing-library/react. ESM module exports are read-only in vitest — must use `vi.mock()` hoisting instead of monkey-patching.
- **ReleaseCard renders emojis in multiple places** (thumbnail placeholder + badge row), so tests should use `getAllByText` instead of `getByText` for icon assertions.
- **ReactionButtons hover classes** (e.g. `hover:bg-green-600/20`) partially match active classes (e.g. `bg-green-600`), so assertions should match the full active class string including `text-white` to be precise.
- **Root test script** uses `-w client -w server` rather than `--workspaces` since the shared package has no tests.
