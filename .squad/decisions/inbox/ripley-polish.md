# Decision: Final Polish Patterns

**Author:** Ripley (Lead)
**Date:** Phase 10

## ErrorBoundary placement
- ErrorBoundary wraps `<Routes>` inside `<Layout>`, not at the `<App>` level. This ensures the nav/header remain visible when a page crashes, so the user can still navigate away.

## Dark mode approach
- No Tailwind `darkMode` config needed (v4 doesn't use tailwind.config). The app is always-dark via hardcoded utility classes. `class="dark"` on `<html>` is set for any future `dark:` variant usage.

## Data refresh UX
- Refresh button uses an inline notification banner (auto-dismissing after 4s) instead of a toast library. This avoids a new dependency and keeps the UI simple. The notification sits between the nav and main content area.
