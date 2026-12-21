# JobCapturePro Tracking Contract

Canonical event meanings for paid acquisition (`/proof-gap/`, `/proof-sprint/`) and trial provisioning (`app.jobcapturepro.com`).

**PostHog project:** JobCapturePro / Default (`593169`)  
**Marketing capture path:** `assets/js/core/jcp-posthog.js` → PostHog Capture API (no GTM mirror)  
**App capture path:** `posthog-js` on `app.jobcapturepro.com`

---

## Absolute rules

| Rule | Meaning |
|------|---------|
| `trial_cta_clicked` ≠ `trial_started` | CTA click is intent only. |
| `signup_completed` ≠ `trial_started` | Account created ≠ Stripe trial provisioned. |
| `trial_started` | Fires **only** after Stripe confirms a qualifying free trial (`customer.subscription.created` → marketing webhook). |
| Do not fire Meta primary conversion on CTA click | Lead (email) and trial conversion are separate. |

---

## Proof Gap funnel events

### `proof_gap_viewed`
- **Meaning:** Visitor landed on `/proof-gap/` (survey shell ready).
- **When:** Once per page load / session init.
- **PostHog:** Yes (canonical).
- **Meta:** None (diagnostic).
- **GHL:** None.
- **Primary conversion:** No.

### `proof_gap_started`
- **Meaning:** Visitor began the diagnostic (left welcome / first engagement).
- **When:** First progression into the survey.
- **PostHog:** Yes.
- **Meta:** None.
- **GHL:** None.
- **Primary conversion:** No.

### `proof_gap_answered`
- **Meaning:** One survey question answered.
- **When:** After each of the four questions (trade, workflow, jobs/week, marketing-use %). Expected ×4 per completed survey.
- **Properties:** `question`, `answer` (and related step fields).
- **PostHog:** Yes.
- **Meta:** None.
- **GHL:** None (answers are later packed into lead payload).
- **Primary conversion:** No.

### `proof_gap_completed`
- **Meaning:** All required survey answers collected; result can be shown.
- **When:** Immediately after the fourth answer.
- **PostHog:** Yes.
- **Meta:** None.
- **GHL:** None.
- **Primary conversion:** No.

### `proof_gap_email_submitted`
- **Meaning:** Work email captured and durable lead persist succeeded (`/wp-json/jcp/v1/proof-gap-survey-submit`).
- **When:** After successful REST response (`captured: true`).
- **PostHog:** Yes.
- **Meta equivalent:** Browser/GTM **Lead** via `dataLayer` event `demo_opt_in` (`lead_type` / `source` = `proof_gap_survey`) **only after** CRM capture success. Shared `event_id` / `eventID` for browser↔CAPI dedup when GTM/CAPI are mapped.
- **GHL:** Event `proof-gap-survey`; tags `proof-gap-survey`, `proof_gap_survey_v1`; UTMs + Business Type + Use Case (survey summary) + Event Id.
- **Primary conversion:** No (lead / diagnostic). Not the trial primary.

### `proof_gap_transformation_viewed`
- **Meaning:** Visitor saw the job→channels transformation / app sim.
- **When:** Entering the transform / app_sim state after email.
- **PostHog:** Yes.
- **Meta:** None.
- **GHL:** None.
- **Primary conversion:** No.

### `proof_gap_preview_clicked`
- **Meaning:** Visitor opened a channel preview tab/card (website / Google / social / reviews / directory).
- **When:** Optional interaction on transform / trial bridge.
- **PostHog:** Yes.
- **Meta:** None.
- **GHL:** None.
- **Primary conversion:** No.

---

## Proof Sprint landing events

### `proof_sprint_viewed`
- **Meaning:** Visitor landed on `/proof-sprint/`.
- **When:** Once per page init.
- **PostHog:** Yes (`source=proof_sprint`).
- **Meta:** None (page view only via existing GTM `$pageview` / PaidLandingView if mapped).
- **GHL:** None.
- **Primary conversion:** No.

### `proof_sprint_output_viewed`
- **Meaning:** Visitor viewed a One Job → Five Outputs channel panel.
- **When:** Section intersection (first channel) or tab change.
- **Properties:** `channel`.
- **PostHog:** Yes.
- **Meta:** None.
- **GHL:** None.
- **Primary conversion:** No.

### `proof_sprint_case_study_viewed`
- **Meaning:** Visitor expanded the full Local Falcon case study.
- **When:** `<details>` open / toggle.
- **PostHog:** Yes.
- **Meta:** None.
- **GHL:** None.
- **Primary conversion:** No.

### `proof_sprint_faq_opened`
- **Meaning:** Visitor opened an FAQ item.
- **When:** FAQ `<details>` open.
- **Properties:** `question`.
- **PostHog:** Yes.
- **Meta:** None.
- **GHL:** None.
- **Primary conversion:** No.

### `proof_sprint_cta_clicked`
- **Meaning:** Visitor clicked a Proof Sprint trial CTA (placement-aware companion to `trial_cta_clicked`).
- **When:** Click on `[data-ps-trial]`.
- **Properties:** `placement`, `destination`, `source=proof_sprint`.
- **PostHog:** Yes.
- **Meta:** Diagnostic only — **not** primary trial conversion.
- **GHL:** None.
- **Primary conversion:** No.

---

## Shared trial funnel events

### `trial_cta_viewed`
- **Meaning:** A trial CTA was visible in viewport.
- **When:** IntersectionObserver (~50% visible), once per `placement`.
- **Properties:** `source` (`proof_gap` | `proof_sprint`), `placement`.
- **PostHog:** Yes.
- **Meta:** None.
- **GHL:** None.
- **Primary conversion:** No.

### `trial_cta_clicked`
- **Meaning:** Visitor clicked Start Trial / equivalent and is navigating to onboarding.
- **When:** Click handler on trial CTA (before or as navigation starts).
- **Properties:** `source`, `placement`, destination URL (may include attribution).
- **PostHog:** Yes.
- **Meta:** Must **not** be mapped as the successful-trial primary conversion.
- **GHL:** None.
- **Primary conversion:** No.

### `signup_completed`
- **Meaning:** App onboarding succeeded: Auth user created, org created, client signed in with custom token.
- **When:** Client `posthog.capture('signup_completed')` immediately after successful `POST /api/onboarding` + `signInWithCustomToken` (JCP-API `useOnboardingForm.ts`).
- **PostHog:** App project (same 593169 when configured).
- **Meta:** Not emitted by app code directly; any Meta mapping must be via GTM/CAPI listening to this event or a dedicated server event — **verify in GTM/Adspirer separately**.
- **GHL:** Not from this event by default.
- **Primary conversion:** **Candidate** for “account created,” but not the named `trial_started` contract.

### `trial_started`
- **Meaning:** Successful real trial provisioning — a Stripe subscription exists with `status=trialing` for the JCP Scale free trial.
- **Source of truth (marketing-owned, 2026-09-27+):** Stripe webhook `customer.subscription.created` handled by `jobcapturepro.com` (`/wp-json/jcp/v1/stripe-trial-webhook`).
- **Qualification (all required):**
  - `event.type = customer.subscription.created`
  - `subscription.status = trialing`
  - `metadata.lookupKey = scale_monthly` **or** `items.data[0].price.lookup_key = scale_monthly`
  - `metadata.organizationId` present
  - not `additional_location_monthly`
- **Do not treat as trial start:** `customer.subscription.updated`, paid `active` without trial, CTA clicks, or account creation alone.
- **PostHog:** Server-side `trial_started` to project `593169`. Prefer matched lead `ph_distinct_id` as `distinct_id`.
- **Meta:** Server CAPI **`StartTrial`** (Pixel `1440845294314184`). Deferred until attribution match or 300s enrichment timeout (same window as PostHog). Prefers persisted valid `_fbp`/`_fbc`; does not invent click time from Stripe timestamps.
- **Shared `event_id` / `$insert_id`:** `jcp_trial_<stripe_subscription_id>` (one subscription = one conversion). Meta also uses an atomic DB claim so concurrent workers cannot double-POST.
- **Attribution join:** normalized Stripe customer email → durable marketing lead email (newest lead with `created_at <= subscription.created`). Unmatched trials still emit after the enrichment window with `attribution_status=unmatched`.
- **App client event:** Not required. App `signup_completed` remains a separate account-created signal.
- **GHL:** Optional future tag; not required for Meta/PostHog primary.
- **Primary conversion:** **YES**.

### Explicit non-equivalences
| Signal | Equals `trial_started`? |
|--------|-------------------------|
| `signup_completed` | **No** — account created; trial not guaranteed |
| `trial_cta_clicked` / `proof_sprint_cta_clicked` | **No** — intent only |
| Meta Lead / `proof_gap_email_submitted` | **No** — lead / diagnostic |

---

## Identity & attribution continuity

| Field | Role |
|-------|------|
| PostHog `distinct_id` | Sticky marketing-site id (`jcp_ph_id` cookie / localStorage). |
| `ph_distinct_id` | Persisted on durable marketing lead (`attribution_json`) and used as PostHog `distinct_id` for server `trial_started`. Also passed marketing → app via URL for optional bootstrap. |
| `survey_session_id` | Unique Proof Gap survey UUID (not the shared onboarding `sessionId`). |
| `qa_trace_id` | **QA-exclusive** internal audit/trace id (never set by production paid ads). Any non-empty value ⇒ QA traffic (`is_qa`). Persisted in client attribution + durable lead `attribution_json`. |
| UTMs / `fbclid` / `_fbp` / `_fbc` / `landing_page` / `referrer` / `first_touch_timestamp` | First-touch attribution (`jcp-attribution.js`). Cookies and `ph_distinct_id` are POST-only to the lead REST endpoint (not GHL, not public URLs). |

---

## SUCCESSFUL STRIPE TRIAL (primary conversion)

| Item | Value |
|------|-------|
| Source of truth | Stripe `customer.subscription.created` |
| Conditions | `status=trialing` + `scale_monthly` + `organizationId` present + not `additional_location_monthly` |
| Marketing endpoint | `POST https://jobcapturepro.com/wp-json/jcp/v1/stripe-trial-webhook` |
| PostHog | `trial_started` |
| Meta | `StartTrial` (CAPI) |
| `event_id` | `jcp_trial_<stripe_subscription_id>` |
| Primary conversion | **YES** |

---

## Onboarding URL `sessionId`

`jcp_core_onboarding_hardcoded_session_id()` supplies a **shared bootstrap UUID** on marketing→app links. Server requires `sessionId` **or** `stripeSessionId` to be present; it is **not** a per-user auth/tenant secret. See launch report for NON-BLOCKING classification.

---

## Demo funnel (Job Proof Demo) — PostHog snake_case only

| Event | Meaning |
|-------|---------|
| `paid_landing_viewed` | Paid LP view (properties: `surface`, `lp_variant`, UTMs). Not fired on Proof Gap/Sprint. |
| `demo_started` | Personalized demo run started |
| `demo_form_submitted` | Lead email captured (CRM success) |
| `demo_results_viewed` | Demo results / rankings shown |
| `demo_trial_cta_viewed` | Trial CTA in viewport |
| `demo_trial_cta_clicked` | Trial CTA clicked |

dataLayer retains PascalCase (`DemoFormSubmitted`, etc.) for existing GTM/Meta. PostHog never receives those PascalCase names.

**Observability only** — demo is not a third paid acquisition variant alongside Proof Gap / Proof Sprint.

### Naming rule (Approach A)

| Layer | Convention | Example |
|-------|------------|---------|
| dataLayer / GTM | Legacy PascalCase (unchanged where GTM/Meta depends on it) | `DemoFormSubmitted` |
| PostHog | snake_case **only** — never mirror PascalCase | `demo_form_submitted` |

Same business action may exist in both layers under different names; PostHog must not receive both.

### Compact taxonomy

Prefer reusable events + properties over LP-specific event names. Paid LPs use `paid_landing_viewed` with `surface` / `lp_variant` / UTMs — not per-LP events. Proof Gap / Proof Sprint keep their canonical view events (`proof_gap_viewed`, `proof_sprint_viewed`); `paid_landing_viewed` is **not** dual-fired on those pages.

### PostHog governed Actions

| Action | Event |
|--------|-------|
| Marketing Lead | `proof_gap_email_submitted` |
| Trial CTA Click | `trial_cta_clicked` |
| Demo Completed | `demo_results_viewed` |
| Trial Started | `trial_started` |

### Marketing Acquisition dashboard

Pinned dashboard: [Marketing Acquisition](https://us.posthog.com/project/593169/dashboard/2141869) — traffic by surface, Proof Gap / Proof Sprint / Demo funnels, trial starts, conversion by experience.

---

## Document history

- Created for paid acquisition launch handoff (Proof Gap + Proof Sprint).
- 2026-09-27: Marketing-owned Stripe webhook is the authoritative `trial_started` / Meta `StartTrial` path (no app code required).
- 2026-09-27: Approach A — snake_case PostHog only; demo dual-emit; Marketing Acquisition dashboard + governed Actions.
- Update this file when Meta CAPI mappings or Stripe qualification rules change.

---

## Two-path pages (`/start/`, `/free-app/`, `/get-app/`, `/connect/`)

Added with the two-path funnels. These events are diagnostic. None is a primary conversion. Do not fire Meta Lead or StartTrial from these pages.

| Event | Meaning | Properties | Meta | Primary? |
|-------|---------|------------|------|----------|
| `paid_landing_viewed` (reuse) | New surfaces `start`, `free_app`, `connect`, and `free` (the `/free/` landing page, added Dec 21, 2026; its trial links use `source=free_landing`). Not fired on `/get-app/`. | `surface`, `device`, `platform`, `free_tier_live`, UTMs | none | No |
| `path_selected` | Visitor chose the app path or the integration path | `path`, `platform`, `surface`, `device`, `free_tier_live` | none | No |
| `app_store_clicked` | Store badge or button clicked | `store`, `surface`, `placement`, `device`, `free_tier_live` | optional `dataLayer` `AppStoreClick` (diagnostic only) | No |
| `app_redirect` | `/get-app/` sent the visitor to a store | `store`, `src`, `device`, `free_tier_live` | none | No |
| `integration_interest_clicked` | Action on `/connect/` | `platform`, `action` (`trial`, `booking`, `share`, `copy_link`), `device`, `free_tier_live` | none | No |

`trial_cta_clicked` on `/connect/` keeps its existing meaning. `source` is `two_path_connect`. It is still intent only.

Notes:

- A free-tier signup creates no Stripe trial, so it will never produce `trial_started` or Meta `StartTrial`. Once the app ships the free tier, app-side events (free account created, first Check-In published) are needed for ad optimization. That work is in the app, outside this theme.
- Store clicks are intent only. Installs come from App Store Connect and Google Play.
- `free_tier_live` is false until `JCP_FREE_APP_TIER_LIVE` is turned on.
- QA traffic (`jcp_qa=1`, `utm_source=qa`) is excluded the same way as the existing marketing capture helper.

