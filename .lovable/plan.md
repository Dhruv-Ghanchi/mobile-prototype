# ReturnFlow Mobile Prototype — Build Plan

Frontend-only, all 3 roles, mock data. No backend. Visual direction: Industrial logistics utility (warm paper #f8f6f2, ink #1a1a1c, amber #b45309, green #15803d, red #b91c1c; Inter + JetBrains Mono).

## Stack decisions

- TanStack Start routing (project default), mobile viewport centered in a 390px frame on desktop.
- Mock data + login state in a tiny Zustand-like context (plain React context + `useState`, no dep needed).
- No auth, no OTP verification — login screen accepts any phone, then a **role picker** (Agent / Hub / Admin) routes to that role's shell.
- All "captures," "signatures," and "seals" are simulated via tap-to-toggle state (no camera access).

## Design tokens (src/styles.css)

Add to `:root` and mirror in `@theme inline`:

- `--paper: #f8f6f2`, `--ink: #1a1a1c`
- `--seal-amber: #b45309`, `--seal-green: #15803d`, `--seal-red: #b91c1c`
- Set body background to `--paper`, foreground to `--ink`.
- Load Inter + JetBrains Mono via `<link>` in `__root.tsx` head.
- Register `--font-sans` and `--font-mono` in `@theme`; use `font-mono` on all IDs, seal codes, timestamps, and the offline status pill.

## Route structure

```
src/routes/
  __root.tsx                    // shell: mobile frame + top bar + bottom nav based on role
  index.tsx                     // login → role picker (replaces placeholder)
  agent/
    tasks.tsx                   // Tasks list (home)
    history.tsx
    profile.tsx
    pickup.$taskId.tsx          // multi-step pickup flow (step in URL search param)
    delivery.$taskId.tsx        // multi-step delivery flow
  hub/
    incoming.tsx
    storage.tsx
    flagged.tsx
    profile.tsx
    verify.$itemId.tsx          // verify & seal flow
  admin/
    overview.tsx
    alerts.tsx
    profile.tsx
```

Delete the placeholder `src/routes/index.tsx` content; make `/` the login screen.

## Shared components (src/components/)

- `MobileFrame` — 390×844 centered frame with paper bg + shadow (visible on desktop viewport).
- `TopBar` — title, offline dot (toggleable via context), bell w/ badge, language chip.
- `BottomNav` — role-aware tabs; active tab = ink icon + amber underline dot.
- `TaskCard` — colored left edge (red pickup / green delivery), mono ID pill, priority badge, chevron.
- `StepDots` — filled/empty dots for flow progress.
- `StatusPill` — variants: pending (amber), complete (green), flagged (red), queued (amber).
- `EvidenceRow` — checklist row with 3 states: empty (tap to "capture"), uploading (amber progress), captured (green + thumb).
- `ConditionGrid` — 6 selectable chips.
- `SignaturePad` — canvas draw, OR OTP variant.
- `SealCode` — dashed-border mono block that generates a random code on tap.

## Mock data (src/lib/mockData.ts)

- `agentTasks`: 6 tasks (mix pickup/delivery) with product, address, buyer, order ID, priority.
- `hubIncoming`: 4 items with agent name, 5 mock capture URLs (unsplash placeholders), suggested grade.
- `hubStorage`: bins A-01..A-08 with counts.
- `hubFlagged`: 2 items with reason + status.
- `adminStats`: in-transit, awaiting pricing, open flags, delivered today.
- `alerts`: 6 notifications.

## App state (src/lib/appState.tsx)

React context providing: `{ role, setRole, isOnline, toggleOnline, notifications, tasks, updateTask, hubItems, updateHubItem, language, setLanguage }`. All in-memory, resets on reload. Enough to make flows feel real (marking a task complete removes it from Tasks; verifying an item moves it out of Incoming; flagging it moves it to Flagged).

## Flow behaviors (mocked but real-feeling)

- **Pickup flow steps** (5 steps, one screen each, back arrow preserves state via URL search `?step=N`):
  1. Task detail → Start
  2. Confirm buyer: enter any 4-digit code → Continue
  3. Evidence: 5 rows; tapping empty row shows a 1.2s "Uploading… 40%" simulation, then flips to green ✓ w/ thumbnail. Continue disabled until all 5 green.
  4. Condition grade: 6 chips, pick one.
  5. Buyer confirm: OTP input (accepts any 4 digits) or draw signature.
  6. Done screen → back to Tasks; task marked completed.
- **Delivery flow**: 4 steps, same pattern minus condition grade.
- **Hub Verify**: gallery grid of agent's 5 mock photos → yes/no match → if no, reason box + move to Flagged. If yes, adjustable condition chip → generate seal (mono code, random) → pick bin from grid → done.

## Screens not in flows

- History: date-grouped completed tasks, tap for read-only recap.
- Storage: bin grid w/ occupancy bars, search bar, tap bin → item list.
- Flagged: cards w/ reason + Under review / Resolved pill.
- Overview (admin): 4 stat cards → tap opens filtered list.
- Alerts: full-screen notification list.
- Profile screens: name/photo placeholder, hub name, language selector, logout (returns to `/`).

## What's intentionally skipped

- Real OTP, geofencing, camera, sync engine, notifications, database, i18n string translation (language picker is visual only), pull-to-refresh (using a Refresh button instead).

## Notes

- Set preview viewport to mobile so the frame fits naturally; frame still centers on desktop.
- Use lucide-react for all icons (bell, camera, chevron, check, package, map-pin, etc.).
- No purple, no gradients — flat paper + ink + semantic accents throughout.
