# ReturnFlow — Mobile App Design Specification

## Delivery Agent · Hub Person · Admin (light)

This document describes every screen, what's on it, and how it behaves — meant to be detailed enough to hand to a designer/developer and build directly from, and clear enough for the client to review and approve before build starts.

**Visual language used throughout:** deep ink/charcoal for structure, warm paper background, amber for "pending/attention," green for "verified/complete," red for "flagged/problem." A monospace font is used specifically for IDs, codes, and timestamps (order IDs, seal codes) so they're visually distinct from regular text — this becomes a quick visual cue that "this is a trackable reference number."

---

## 0. App Shell — Present on Every Screen

### 0.1 Splash / Launch

- App logo centered, brief loading spinner while checking for a saved login session.
- If a saved session exists → skip straight to Login-check → Home. If not → Login screen.

### 0.2 Login Screen

- **Layout:** Centered card on plain background.
- **Elements:** Phone number field (numeric keypad) → "Send OTP" button → OTP field (4–6 digit) appears after sending → "Verify & Continue" button.
- **Behavior:** After successful OTP verify, the app checks the account's role (Agent or Hub Person) and routes to that role's Home screen automatically — the person never picks their own role, the backend already knows it.
- **States:** Invalid OTP → red inline error text below the field, field border turns red, "Resend OTP" link appears after a 30-second countdown.
- **Language switch:** small globe icon top-right of this screen — lets the person pick Hindi / Marathi / English _before_ logging in, since the login screen itself should be understandable to someone who isn't comfortable in English.

### 0.3 Global Top Bar (every screen after login)

- Left: current screen title.
- Right, in order: **offline/online indicator** (small dot — green "Online," amber "Offline — X queued"), **notification bell** (badge shows unread count), **language icon** (quick-switch without going to Profile).
- Tapping the offline indicator opens a small **Sync Status panel**: list of queued actions waiting to upload, each with a mini progress bar, and a manual "Sync Now" button (disabled if actually offline, with a note "Will sync automatically when back online").

### 0.4 Bottom Navigation

- Delivery Agent: `Tasks · History · Profile`
- Hub Person: `Incoming · Storage · Flagged · Profile`
- Admin (mobile): `Overview · Alerts · Profile`
- Active tab: icon + label filled in ink color with a small amber underline dot; inactive tabs are grey icon + label, no fill.

### 0.5 Notification Panel (opened from bell icon, any role)

- Slide-down list, most recent first.
- Each notification: icon by type (📦 task assigned, ⚠ flag raised, 💰 payout, ✅ confirmation), one-line message, relative time ("12m ago"), tap to jump to the relevant task/item.
- "Mark all as read" link top-right of the panel.

---

## 1. DELIVERY AGENT

### 1.1 Tasks (Home Screen)

- **Purpose:** the agent's single worklist for the day — pickups and deliveries mixed together, sorted for an efficient route.
- **Layout, top to bottom:**
  - Small stat strip: "6 tasks today · 2 completed" in muted text.
  - Filter chips row: `All · Pickups · Deliveries` — tapping filters the list below without leaving the screen.
  - Scrollable list of **Task Cards.**
- **Task Card contents:**
  - Colored left-edge tag: red edge + "PICKUP" label for returns, green edge + "DELIVERY" label for resale drop-offs.
  - Product name + thumbnail placeholder.
  - Address line (short — full address shown on tap).
  - Order ID in monospace, small and muted.
  - Right side: a small "→" chevron indicating tap-to-open.
  - If this task exists only in the local offline queue (not yet synced from server), a small amber "Queued" pill appears on the card.
- **Empty state:** center-screen illustration-style icon + "No tasks assigned right now — pull down to refresh."
- **Pull-to-refresh:** standard pull gesture re-fetches the task list from the server (or shows "You're offline — showing last synced list" if no connection).
- **Tap a card →** opens the relevant flow (1.2 Pickup Flow or 1.3 Delivery Flow) depending on its tag.

### 1.2 Pickup Flow (Return Collection)

A sequence of full screens, each with a **back arrow** (top-left, returns to previous step with data retained) and a persistent **step indicator** (small dots, e.g. ●●○○○, top of body area) so the agent always knows how far along they are.

**Step 1 — Task Detail**

- Buyer name, phone (tap-to-call icon), full address (tap opens map app externally).
- Product name, SKU, expected condition note if any ("Buyer reported: box damaged").
- Large primary button: **"Start Pickup."**

**Step 2 — Confirm Buyer**

- "Enter the 4-digit code shown to the buyer, or scan the return QR code" — two tabs: `Enter Code` / `Scan QR` (camera opens for QR).
- Confirms this is the right order before anything else proceeds.

**Step 3 — Capture Evidence**

- A checklist of 5 required captures, each shown as a row: icon, label, status text.
  - Front of product · Back of product · Serial/label close-up · Packaging/box · Video walkthrough
- Tapping an uncaptured row opens the camera (or video recorder for the last one) directly — no separate "gallery picker," the app forces a live capture only, so a photo can't be substituted from an old gallery image.
- After capture, the row turns green with a checkmark and shows a **thumbnail preview** + "Retake" text link.
- While a capture is uploading in the background (see 1.6), the row shows an amber "Uploading… 40%" progress bar instead of the green checkmark, so the agent can keep moving without waiting.
- **"Continue" button is disabled and greyed out** until all 5 rows are green — this is enforced, not optional, with a tooltip on tap explaining why if the agent tries to force it.

**Step 4 — Condition Grade (Agent's Suggestion)**

- Grid of 6 large tappable chips: Sealed/Unused, Like New, Used–Good, Used–Damaged, Wrong Item, Missing Accessories.
- Selecting one highlights it (filled ink background, white text); others stay outlined.
- Small note under the grid: "This is your suggestion — the Hub Person will do the final check when the item arrives."
- **Continue** enabled only once a chip is selected.

**Step 5 — Buyer Confirms**

- Large signature pad area (draw with finger) OR a 4-digit OTP field sent to the buyer's phone — whichever the client prefers (design supports either; OTP is simpler to build first).
- Short line above: "Ask the buyer to confirm this item and its condition."
- **Verify & Continue** button.

**Step 6 — Done (Handed to Route)**

- Large checkmark animation, "Pickup recorded ✓."
- Small note: "Deliver this to [Hub Name] — it'll appear on your route." _(Physical hand-off to the hub happens as its own stop/step in the agent's day — see note below.)_
- **"Back to Tasks"** button returns to 1.1, and this task now shows a grey "Completed — awaiting hub drop-off" state if the agent hasn't physically reached the hub yet, or disappears from the active list once hub arrival is separately confirmed (this final "arrived at hub" check-in is a short additional geofenced step triggered automatically when the agent's location matches the hub — a lightweight background check, not a manual screen, so it doesn't add friction to every single pickup).

### 1.3 Delivery Flow (Resale Item → New Buyer)

**Step 1 — Task Detail**

- Buyer name, phone (tap-to-call), address (tap for map), product name + thumbnail, order ID.
- Note: "Paid via UPI — no payment collection needed."
- Primary button: **"Start Delivery."**

**Step 2 — Confirm Buyer**

- Same OTP/order-ID confirm pattern as pickup, to make sure the right person is receiving it.

**Step 3 — Hand Over**

- Simple confirmation screen: product image, "Hand the product to the buyer now" instruction, single button **"I've handed it over."**

**Step 4 — Buyer Confirms Receipt**

- Signature pad or OTP, same pattern as the pickup flow's buyer-confirm step.

**Step 5 — Done**

- Checkmark, "Delivered ✓," **Back to Tasks.**

### 1.4 History

- **Layout:** filter chips `All · Pickups · Deliveries`, then a date-grouped list ("Today," "Yesterday," "12 Jul").
- Each row: product name, task type tag (same red/green edge convention), status (Completed / Handed to Hub / Delivered), tap to view a **read-only** version of that task's steps and any photos/signature captured — useful if the agent needs to double check what they submitted.

### 1.5 Profile

- Agent name, photo placeholder, phone number.
- Assigned hub name.
- Language selector (same three options as login).
- **Sync & Storage** section: how many items are queued offline, local storage used by cached photos/videos, a "Clear synced cache" button to free space (only removes already-uploaded media, never queued/unsynced data).
- Battery/data usage note: small text showing today's data used by the app, and a toggle **"Upload on Wi-Fi only"** vs **"Wi-Fi + mobile data."**
- **Logout** button at the bottom, red text, confirmation dialog before logging out.

---

## 2. HUB PERSON

### 2.1 Incoming

- **Purpose:** items just dropped off by agents, waiting to be checked in.
- **Layout:** list of cards, each showing product name, agent's name who delivered it, seal status ("Not yet sealed"), and a **"Verify"** button.
- Badge count in the tab icon shows how many are waiting.
- **Empty state:** "Nothing waiting right now."

### 2.2 Verify & Seal Flow

**Step 1 — Review Agent's Evidence**

- Shows the 5 photos/video the Delivery Agent captured, laid out as a small gallery grid, tap any to view full-screen.
- Shows the agent's suggested condition grade as a highlighted chip (not editable here — just shown for reference).

**Step 2 — Confirm Authenticity**

- Big yes/no style choice: **"Does this match the expected product?"** → `Yes, it matches` / `No — flag this`.
- If "No" is tapped: a required text box appears — "What's wrong?" (e.g. "different color than photos," "damaged beyond what agent reported") — submitting this sends the item to the **Flagged** tab instead of continuing.

**Step 3 — Confirm/Adjust Condition Grade**

- Same 6-chip grid as the agent's step, pre-filled with the agent's suggestion, but the Hub Person can change it — this is the "real" grade that gets used for pricing later.

**Step 4 — Seal**

- Button **"Generate Seal."** Produces a seal code (large, monospace, in a dashed-border box) — this represents scanning/printing a physical tamper-evident sticker and binding it to this item's digital record.
- Button **"Apply Seal — Confirm Sealed"** to finish this step.

**Step 5 — Assign Storage**

- Dropdown or grid of this hub's shelf/bin codes (e.g., A-01, A-02…), tap to select.
- Optional note field for anything unusual.
- **"Store Item — Done"** button completes the flow, item disappears from Incoming.

### 2.3 Storage

- **Purpose:** simple view of what's physically in the hub right now.
- **Layout:** list or grid of bins, each showing how many items are in it, tap a bin to see the item list inside it.
- Search bar at top to find an item by seal code or product name directly.

### 2.4 Flagged

- List of items this Hub Person marked as "doesn't match" or otherwise suspicious.
- Each card shows the reason typed in Step 2 of the Verify flow, and a status: `Under review` (Supervisor hasn't looked yet) or `Resolved` (Supervisor responded).
- Tap to see full detail including any note the Supervisor added back.

### 2.5 Profile

- Same structure as Agent's Profile (name, hub, language, logout) — no sync/storage section needed here since Hub Person's work happens on-site with a live connection more often than Agent's does, but the offline indicator in the top bar still applies for spotty hub wifi.

---

## 3. ADMIN (Mobile — Light Oversight Only)

Kept intentionally minimal — Admin's real work happens on the web app; mobile is for a quick check-in.

### 3.1 Overview

- A short scroll of stat cards: items in transit today, items awaiting pricing, open flags, today's completed deliveries.
- Each stat card tap opens a simple filtered list (not the full web dashboards).

### 3.2 Alerts

- Same notification-panel pattern as the bell icon, but as a full dedicated screen — every flag, dispute, and system alert across all hubs, newest first.

### 3.3 Profile

- Standard profile pattern, plus a note/link: "For full reports and management tools, use the ReturnFlow web dashboard."

---

## Appendix — Shared Component Behavior Reference

- **Buttons:** primary action = solid ink-colored background, white text. Secondary/back actions = outlined, transparent background. Disabled state = light grey fill, no interaction, slightly reduced opacity.
- **Cards:** white background, thin border, subtle shadow, rounded corners (~10px). Tapping anywhere on the card (not just a button) navigates forward, to reduce mis-taps on small screens.
- **Status badges:** small pill shapes — green background/text for "good/complete" states, amber for "pending/attention," red for "problem/flagged." Used consistently across both apps so a color always means the same thing everywhere.
- **Loading state:** small spinner replacing button text (not a full-screen blocker) wherever possible, so the person can see the screen didn't freeze.
- **Error state:** short red text directly under the relevant field/action, plain language (no error codes shown to the user), with a retry action where relevant.
- **Offline queueing:** any action taken while offline is stored locally and shown with an amber "Queued" indicator; once connectivity returns, queued actions sync automatically in the background with a brief toast notification ("3 items synced") — no manual re-entry ever required from the agent or hub person.
