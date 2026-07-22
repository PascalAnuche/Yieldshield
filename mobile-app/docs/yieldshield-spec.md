# YieldShield — Mobile App Specification

Version: 1.0 (Draft)
Status: Phase 1 deliverable — product specification, no implementation
Platform: Standalone mobile app (iOS & Android) + supporting backend, admin panel, and web landing page

---

## About This Document

This is the working specification for **YieldShield**, an AI-powered agricultural diagnostics
platform for farmers, animal rearers, veterinary doctors, and plant and pet owners across
Nigeria and Sub-Saharan Africa.

It is intentionally **stack-agnostic**. It describes *what* the product does and *how it
behaves*, not *what technology builds it*. Engineering decisions (language, framework, database)
are governed separately by the rule files in [.agent/rules/](../.agent/rules/) and are applied
in later build phases — not here.

Where this document names a data field, error code, tier, or notification type, it uses the
**canonical definitions already established in the repository** so the specification and the
build stay in lockstep:

- Data fields → [data-migration-runner/SKILL.md](../.agent/skills/data-migration-runner/SKILL.md)
- Error codes & endpoints → [API.md](../API.md)
- Access tiers → [payment-integration/SKILL.md](../.agent/skills/payment-integration/SKILL.md)
- Visual language → [token/](../token/) and [docs/token-reference.md](./token-reference.md)
- Admin behavior → [ADMIN.md](../ADMIN.md)

---

## 1. Product Overview

### What YieldShield Is

YieldShield turns a phone camera into a field diagnostician. A user photographs a sick crop,
animal, fish, or pet; the app analyses the image with AI and returns a confidence-scored
diagnosis with plain-language, locally applicable treatment and prevention steps. A 24/7 AI
assistant answers follow-up questions on symptoms, feeding, vaccination, and farm management.
Every diagnosis is saved to a personal history the user can revisit and act on.

### Who It Is For

| User type | Primary need |
|-----------|--------------|
| Farmer (crop) | Identify crop disease early, get a treatment they can buy locally |
| Animal rearer | Diagnose livestock illness without waiting for a vet visit |
| Veterinary doctor | Fast triage and a second opinion in the field |
| Fish farmer | Diagnose fishery problems (water, disease, feeding) |
| Plant owner | Diagnose houseplant / garden plant problems |
| Pet owner | Spot pet health issues and know when to see a vet |

These map exactly to the `role` enum already defined in the system:
`farmer, animal_rearer, vet, plant_owner, pet_owner, fish_farmer`.

### Design Principles (from [README.md](../README.md))

1. **Trust through clarity** — users make money decisions on this output; ambiguity costs money.
2. **Built for the field** — sunlight-readable, large touch targets, works on low-end devices.
3. **Simple over clever** — icons paired with labels, no jargon, plain error messages.
4. **Warm, not cold** — the Harvest palette; no clinical blues or cool greys.
5. **Offline-first** — capture, symptom entry, and viewing saved diagnoses work without signal.

### What Success Looks Like

- A non-technical user can complete a diagnosis end to end without help.
- The app is usable on a mid-range Android phone on a 3G connection.
- Critical flows do not fail silently when connectivity drops — they queue and sync.

---

## 2. Core Features

### Free for everyone (adoption-critical — never gated)

- **Image-based diagnosis** — up to 10 per month on the free tier.
- **Confidence-scored results** with ranked alternatives.
- **Treatment & prevention recommendations** in plain language.
- **AI assistant chat** — up to 20 messages/day on free.
- **Recent diagnosis history** — last 30 days on free.
- **Offline image capture & symptom entry** with sync on reconnect.
- **Localised UI and results** in the user's chosen language.
- **Outbreak and seasonal alerts** relevant to the user's region.

### Premium / Institutional (gated — see §8)

- Unlimited diagnoses and chat.
- Full diagnosis history (not just 30 days).
- Outcome tracking on past diagnoses.
- Export / share a diagnosis as a report.
- Full offline access to saved records.
- Institutional only: team dashboard, bulk diagnosis tools, API access.

Tier boundaries are taken verbatim from the established
[feature-access matrix](../.agent/skills/payment-integration/SKILL.md).

---

## 3. User Flows (screen by screen)

Screens map to the folders defined in
[architecture.md](../.agent/rules/architecture.md): `home/ diagnose/ chat/ history/ profile/`.
All flows obey the mobile rules in [platform-rules.md](../.agent/rules/platform-rules.md)
(4-column grid, 390px max content width, vertical scroll only, persistent bottom nav, safe-area
insets) and the accessibility rules in [accessibility.md](../.agent/rules/accessibility.md)
(every nav icon has a visible label; color is never the only signal).

### 3.1 First launch & onboarding

1. **Splash** → **Language picker** (icon-forward: flag/word per language). Default `en`.
2. **Value intro** — 3 large icon+caption cards: *Snap → Diagnose → Treat*.
3. **Guest or account** —
   - *Continue as guest* → limited-scope session, **3 diagnoses** before account creation
     prompt (per [API.md](../API.md) guest rules; guest data is device-bound, not recoverable).
   - *Create account* → name, phone/email, role, optional location, optional farm types.
4. **OTP verification** — code sent to phone/email; 6 digits; expires in 5 min; single-use.
5. **AI disclosure** — a clear, one-screen notice that images may be sent to an AI service,
   with the training opt-in toggle (default **off**), required by
   [security.md](../.agent/rules/security.md).
6. Land on **Home / Diagnose** tab.

### 3.2 Diagnose (the core flow)

1. **Category select** — Crop · Livestock · Fish · Pet · Plant (large icon tiles;
   `CategorySelector`).
2. **Capture or choose image** — camera or gallery; 1–5 images.
3. **On-device quality check** — blur/darkness assessment *before* upload.
   - Poor quality → "This photo is too blurry to read. Move closer and hold steady." + **Retake**.
4. **Add context (optional but encouraged)** — species/variety, age, symptoms text, location.
   Fields are optional; the app prompts for them when the result is uncertain (see §6).
5. **Submit**.
   - **Online** → compress, upload to isolated storage, request diagnosis.
   - **Offline** → save locally with a temporary ID, show a **pending** badge, queue for sync.
6. **Analysing** — skeleton/spinner with a calm "Analysing your photo…" message.
7. **Result** — `DiagnosisCard`:
   - Top diagnosis (h3) + plain-language explanation (body-md).
   - Confidence score as a percentage with a color-coded label (thresholds in §5).
   - Ranked alternatives, collapsed, expandable with one tap.
   - Treatment steps, then prevention steps.
   - "Ask AI" button always present at the bottom.
8. **Save** — result is stored in History automatically.
9. **Outcome follow-up** — a feedback prompt is scheduled for ~24h later (see §7, §11).

### 3.3 Low-confidence / expert path

If confidence is below the specialist threshold, the result screen leads with an
`ExpertReferral` card: "We're not sure enough to be safe. Here's what we think, and we
recommend confirming with a specialist." Plus the option to add more photos or symptom detail.

### 3.4 AI Assistant (Chat)

1. **Chat tab** → message list + input.
2. User asks a free-text question (max 1000 chars), optionally tied to a diagnosis for context.
3. AI responds in the user's language, with suggested follow-up questions.
4. Free tier: 20 messages/day; premium: unlimited. Full chat history is premium-only.
5. If the assistant cannot answer, it says so plainly and points to alternative resources
   (see §6).

### 3.5 History

1. **History tab** → reverse-chronological list of `HistoryItem` cards (square 1:1 thumbnails).
2. Filter by category and status.
3. Tap → full diagnosis detail (same shape as the result screen).
4. Add/edit an **outcome note** (premium) and mark whether the treatment worked.
5. **Export report** (premium) → shareable PDF.
6. Free tier shows the last 30 days; older records prompt an upgrade.

### 3.6 Profile & Settings

- View/edit name, location, farm types.
- Change language.
- Notification preferences (six toggles — see §7).
- Subscription status, upgrade, cancel.
- AI training opt-in/out.
- Log out; delete account (typed confirmation, irreversible).

### 3.7 Navigation

Bottom nav, 4 tabs max per [component-rules.md](../.agent/rules/component-rules.md):
**Diagnose · History · Chat · Profile**. Active tab `primary-600`; inactive `grey-400`; every
tab has a visible label.

---

## 4. Data Models and Schemas

These mirror the canonical schema in
[data-migration-runner/SKILL.md](../.agent/skills/data-migration-runner/SKILL.md). The
specification references them; it does not introduce new tables.

### users
`id, name, phone_or_email (unique), role, location, language (default en), farm_types[],
tier (free|premium|institutional), is_guest, created_at, updated_at`

### diagnoses
`id, user_id → users, category, species_or_variety, age, symptoms_text, location, ai_result
(jsonb), confidence_score (float), recommendations (jsonb), outcome_note, status
(pending|complete|failed|referred), created_at, updated_at`

### images
`id, diagnosis_id → diagnoses, file_url, file_format, quality_score, upload_status
(uploaded|queued|failed), uploaded_at`

### notifications
`id, user_id → users, type (outbreak_alert|vaccination_reminder|treatment_followup|
re_diagnosis|seasonal|system), message, is_read, created_at`

### feedback
`id, diagnosis_id → diagnoses, user_id (nullable, supports anonymous), accuracy_rating
(correct|incorrect|unsure), treatment_outcome (worked|did_not_work|in_progress), submitted_at`

### ai_result (shape inside `diagnoses.ai_result`)
```
{
  top_diagnosis: { name, local_name, confidence_score, confidence_label, description },
  alternatives: [ { name, confidence_score } ]
}
```

### Enumerations (single source of truth)
- **category:** `crop, livestock, fish, pet, plant`
- **role:** `farmer, animal_rearer, vet, plant_owner, pet_owner, fish_farmer`
- **diagnosis status:** `pending, complete, failed, referred`
- **tier:** `free, premium, institutional`
- **language:** `en, ha, yo, ig`

---

## 5. System Behavior

### 5.1 Image diagnosis pipeline (from [architecture.md](../.agent/rules/architecture.md))

```
Capture image
  → on-device quality assessment
    → [poor] prompt retake
    → [ok] compress + queue
      → [online] upload, call diagnosis  |  [offline] store locally, queue for sync
        → AI analyses image
          → result returned with confidence score
            → displayed + saved to history
              → feedback prompt scheduled (~24h later)
```

### 5.2 Confidence thresholds (from [component-rules.md](../.agent/rules/component-rules.md))

| Confidence | Label | Color token | Behavior |
|------------|-------|-------------|----------|
| ≥ 80% | "High Confidence" | `success-600` | Show result normally |
| 50–79% | "Moderate Confidence" | `warning-600` | Show result + suggest more photos/detail |
| < 50% | "Low Confidence — Seek Expert Advice" | `error-600` | Lead with `ExpertReferral` |

Color is always paired with a label and icon — never color alone.

### 5.3 Offline & sync (from [architecture.md](../.agent/rules/architecture.md))

- Capture and symptom entry work with no connectivity.
- Queued actions live in device-local persistent storage (not in global app state).
- A background process syncs when connectivity returns.
- Sync is **idempotent** — retrying a queued action never creates duplicates.
- The **server assigns all IDs**; the client uses a temporary local ID for optimistic UI only.
- An offline banner appears below the nav bar (`warning-100` bg, `warning-700` text, `WifiOff`
  icon); cached content is shown and marked "last updated [timestamp]" — never a blank screen.

### 5.4 Input validation

Every input is validated before processing (prompt §5; [security.md](../.agent/rules/security.md)).
Client-side validation is UX only; the server is the authority. Files are validated by MIME type
+ header signature + size (max 10MB), accepting `image/jpeg, image/png, image/webp` only.

---

## 6. Edge Cases & Fallback Handling

Each scenario from the prompt (§7) maps to a defined error code from [API.md](../API.md) and a
user-facing behavior. Messages always say what went wrong **and** what to do next, in one or two
plain sentences.

| Scenario | Code | App behavior |
|----------|------|--------------|
| Blurry / poor image | `IMAGE_QUALITY_LOW` | Reject before upload; prompt **Retake** with a tip |
| Low-confidence result | — | Ranked possibilities; request more images / symptom detail |
| Image analysis failure | `AI_UNAVAILABLE`/`INTERNAL_ERROR` | Offer to switch to manual symptom description via chat |
| No disease detected | — | Reassure + show preventive care guidance |
| Confidence below specialist threshold | — | Recommend consulting a specialist (`ExpertReferral`) |
| AI service unavailable | `AI_UNAVAILABLE` | Friendly message + **Retry**; queue if appropriate |
| Lost connectivity during upload | — | Save progress, mark **pending**, auto-retry on reconnect |
| Report generation failure | `INTERNAL_ERROR` | Notify + **Regenerate** option |
| Missing required data | `VALIDATION_ERROR` | Prompt for category/species/age/symptoms/location |
| Multiple matching diseases | — | Ranked list with confidence levels |
| No treatment available | — | Preventive guidance + direct to expert support |
| Unsupported file format | `INVALID_FILE_FORMAT` | Show accepted formats (jpg/png/webp), request valid file |
| Duplicate image submission | `DUPLICATE` | Notify; let user proceed or replace |
| File too large | `FILE_TOO_LARGE` | State the 10MB limit, ask for a smaller image |
| System error | `INTERNAL_ERROR` | Log internally; friendly message; **Retry** without data loss |
| AI chat can't answer | — | Acknowledge the limit; guide to alternative resources |
| Diagnosis limit reached (free) | `DIAGNOSIS_LIMIT_REACHED` | Explain the limit; offer upgrade |
| Rate limited | `RATE_LIMITED` | Ask the user to slow down; respect `Retry-After` |

Per [accessibility.md](../.agent/rules/accessibility.md): the app **never fails silently** —
every failed action shows a visible error and a retry path.

---

## 7. Notification Logic

Notification types are the schema enum:
`outbreak_alert, vaccination_reminder, treatment_followup, re_diagnosis, seasonal, system`.

| Type | Trigger | Default |
|------|---------|---------|
| `outbreak_alert` | Regional disease outbreak matching user's location/farm type | On |
| `vaccination_reminder` | Schedule based on species/age in a diagnosis or profile | On |
| `treatment_followup` | ~24h after a diagnosis — "Did the treatment work?" → feeds `feedback` | On |
| `re_diagnosis` | Suggest re-checking a previously diagnosed case | Off |
| `seasonal` | Season-relevant advisory for the user's crops/region | On |
| `system` | Account, subscription, and product notices | On |

- Users control these per-type via notification preferences (Profile → Settings).
- Broadcasts to user segments are sent by staff via the admin panel
  ([ADMIN.md](../ADMIN.md)); they must be scheduled ≥ 30 min ahead — no immediate sends.
- Notifications are listed in-app, individually or all marked read.

---

## 8. Monetisation and Access Model

Three tiers, stored on `users.tier`, enforced **server-side only**
([payment-integration/SKILL.md](../.agent/skills/payment-integration/SKILL.md)):

| Tier | How acquired | Price |
|------|--------------|-------|
| Free | Default on signup | ₦0 |
| Premium | Monthly or annual subscription | ₦2,500/mo · ₦24,000/yr ($2/mo · $19/yr) |
| Institutional | Direct sales / admin assignment | Custom |

### Kept free to protect adoption among low-income farmers
Image diagnosis (10/mo), confidence-scored results, treatment & prevention guidance, AI chat
(20/day), 30-day history, offline capture, localisation, outbreak/seasonal alerts.

### Premium gates
Unlimited diagnoses & chat · full history · outcome tracking · export/share · full offline
access. **Institutional** adds team dashboard, bulk tools, and API access.

### Payment
Paystack (primary — local cards, transfer, USSD) and Stripe (international). No raw card data
ever touches YieldShield servers; tier is granted only after server-side verification; webhook
events drive subscription lifecycle and are signature-verified.

---

## 9. Localisation and Language Support

- Supported at launch: **English (`en`), Hausa (`ha`), Yoruba (`yo`), Igbo (`ig`)** — matching
  the `language` field and the disease `local_names` object `{ en, ha, yo, ig }`.
- UI strings, diagnosis results, recommendations, and chat responses all render in the user's
  chosen language.
- Disease entries carry **local crop names, livestock breeds, and regional disease terms**
  alongside the standard/scientific name (e.g. "Northern Corn Leaf Blight" / "Isan Oka Blight").
- Language is chosen at first launch and changeable anytime in Profile.
- Translation coverage is managed by the content team via the admin panel.

---

## 10. Security and Compliance Considerations

Distilled from [security.md](../.agent/rules/security.md) — every applicable rule there governs
the build:

- **Auth:** short-lived access tokens (15 min) + rotating refresh tokens (7 days); phone OTP
  expires in 5 min, single-use, rate-limited. Tokens stored in the platform secure keychain on
  mobile — never in plain device storage.
- **Input:** server-side validation against strict schemas on every request; unknown fields
  rejected; strings trimmed.
- **Images/files:** MIME + header + size validation; stored in isolated cloud storage; renamed
  to UUIDs; malware-scanned; served only via signed, time-limited URLs (≤ 1h). No public URLs.
- **PII** (name, phone, email, location, images): encrypted at rest, never logged, never in
  analytics or error messages.
- **AI training:** images are used only with explicit user opt-in; data is pseudonymised first.
- **Account deletion:** users can request full, permanent deletion (processed within 30 days).
- **API:** authenticated by default; rate-limited; security headers; explicit CORS allowlist;
  no stack traces or internal detail in client errors.
- **Payments:** no raw card data on our servers; webhooks signature-verified; access never
  granted on client-side state.

---

## 11. Analytics and Feedback Loop

- **Anonymous usage data** only — keyed by anonymous IDs, never PII
  ([security.md](../.agent/rules/security.md)).
- **Diagnosis accuracy feedback** captured via the `feedback` table
  (`accuracy_rating: correct|incorrect|unsure`), prompted gently after results.
- **Treatment outcomes** (`treatment_outcome: worked|did_not_work|in_progress`) collected
  voluntarily via the 24h follow-up and outcome notes.
- This loop feeds two goals: improving AI model accuracy over time, and helping the product team
  see which features and categories deliver the most value.
- Aggregated, non-PII metrics (volume, confidence distribution, accuracy rate, low-confidence
  rate) surface in the admin analytics dashboard ([ADMIN.md](../ADMIN.md)).

---

## Open Items Carried Into Build Phases

- **Rebrand:** all existing artifacts say "AgriDiag." Renaming to YieldShield (token filenames,
  CSS variables, API base URLs, CDN hosts, plan keys, doc references) is tracked as **Phase 7**
  of the implementation plan.
- **Stack:** intentionally absent here per prompt §5. It is defined by
  [.agent/rules/](../.agent/rules/) and applied from Phase 2 onward.

---

*End of Phase 1 specification. Awaiting approval before Phase 2 (foundations & scaffolding).*
