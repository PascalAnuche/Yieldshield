---
name: payment-integration
description: Load this skill before building, modifying, or debugging any payment, subscription, billing, or access-control flow in AgriDiag. Covers the access tier model, payment processor integration pattern, webhook handling, subscription lifecycle, and all security requirements for payment code. Read rules/security.md alongside this skill — every rule there applies doubly to payment flows.
license: AgriDiag Design System v1.0
---

# Payment Integration Skill

Before writing any payment-related code, read:

1. `rules/security.md` — payment security rules apply without exception
2. `rules/architecture.md` — payment logic lives in `api/services/`, never in routes or UI
3. `rules/code-style.md` — all payment code follows the same conventions

---

## Access Tiers

AgriDiag has three access tiers. The tier is stored on the `users` table as the `tier` column.

| Tier | Value | How Acquired |
|------|-------|-------------|
| Free | `free` | Default on signup |
| Premium | `premium` | Individual monthly or annual subscription |
| Institutional | `institutional` | Direct sales — manually assigned or via org invite |

### Feature Access by Tier

| Feature | Free | Premium | Institutional |
|---------|------|---------|---------------|
| Diagnoses per month | 10 | Unlimited | Unlimited |
| AI Chat queries per day | 20 | Unlimited | Unlimited |
| Diagnosis history | Last 30 days | Full history | Full history |
| Outcome tracking | ❌ | ✅ | ✅ |
| Offline access | ❌ | ✅ | ✅ |
| Export / share diagnosis | ❌ | ✅ | ✅ |
| Team dashboard | ❌ | ❌ | ✅ |
| Bulk diagnosis tools | ❌ | ❌ | ✅ |
| API access | ❌ | ❌ | ✅ |

**Critical rule:** Tier checks are always performed server-side. The client may display the tier, but access decisions are never made client-side.

---

## Payment Processor

AgriDiag uses **Paystack** as the primary payment processor for the Nigerian and Sub-Saharan African market, with **Stripe** as the secondary processor for international users.

Both processors follow the same integration pattern — only the SDK and webhook signature method differ.

### Why Two Processors

- Paystack supports local Nigerian cards, bank transfers, and USSD — critical for the target market
- Stripe handles international cards and non-Nigerian users
- The processor is selected based on the user's country at subscription initiation

---

## Integration Pattern

### What AgriDiag Servers Never Touch

- Raw card numbers
- CVV / security codes
- Bank account credentials

All sensitive payment data goes directly from the client to the payment processor. AgriDiag only receives tokenized payment references.

### Payment Flow — Subscription Initiation

```
User taps "Upgrade to Premium"
    ↓
Client calls POST /api/v1/payments/initiate
    ↓
Server creates a payment session with the processor (Paystack or Stripe)
Server returns a payment URL or client secret — never the raw session object
    ↓
Client opens the processor's hosted payment page or SDK sheet
User enters card details directly with the processor — never with AgriDiag
    ↓
Processor redirects to AgriDiag callback URL on success or failure
    ↓
Server verifies the transaction reference with the processor API
Server updates user tier to `premium` only after verification
    ↓
Client receives updated user session — tier is now `premium`
```

### Webhook Flow — Subscription Events

```
Processor fires webhook to POST /api/v1/webhooks/payment
    ↓
Server verifies webhook signature before processing
    ↓
[If signature invalid] → return 400, log the attempt, do not process
    ↓
[If valid] → parse event type and route to handler
    ↓
Event types handled:
  - subscription.created → set tier to premium, log
  - subscription.renewed → extend subscription, log
  - subscription.cancelled → schedule tier downgrade at period end
  - subscription.expired → downgrade tier to free, log
  - payment.failed → notify user, log
  - charge.dispute → flag account, notify team, log
    ↓
Return 200 immediately after processing — processor will retry on non-200
```

---

## API Routes

### POST /api/v1/payments/initiate

Initiates a payment session with the processor.

Request body:
```typescript
{
  plan: 'premium_monthly' | 'premium_annual';
  processor: 'paystack' | 'stripe';
}
```

Response:
```typescript
{
  success: true;
  data: {
    payment_url: string;       // Paystack: authorization_url
    reference: string;          // Store client-side for verification
  }
}
```

### POST /api/v1/payments/verify

Verifies a payment reference after the processor redirect.

Request body:
```typescript
{
  reference: string;
}
```

Response:
```typescript
{
  success: true;
  data: {
    tier: 'premium';
    subscription_end: string;   // ISO 8601
  }
}
```

### GET /api/v1/payments/subscription

Returns the current user's subscription status.

Response:
```typescript
{
  success: true;
  data: {
    tier: 'free' | 'premium' | 'institutional';
    subscription_end: string | null;
    cancel_at_period_end: boolean;
  }
}
```

### POST /api/v1/payments/cancel

Cancels the subscription at the end of the current period.

Response:
```typescript
{
  success: true;
  data: {
    tier: 'premium';                      // Still premium until period ends
    subscription_end: string;
    cancel_at_period_end: true;
  }
}
```

### POST /api/v1/webhooks/payment

Receives and processes processor webhook events. No auth middleware — signature verification is the auth mechanism.

---

## Webhook Signature Verification

### Paystack
```typescript
import crypto from 'crypto';

function verifyPaystackWebhook(
  payload: Buffer,
  signature: string,
  secret: string
): boolean {
  const hash = crypto
    .createHmac('sha512', secret)
    .update(payload)
    .digest('hex');

  return hash === signature;
}
```

### Stripe
```typescript
import Stripe from 'stripe';

function verifyStripeWebhook(
  payload: Buffer,
  signature: string,
  secret: string
): Stripe.Event {
  // Throws if invalid — catch and return 400
  return stripe.webhooks.constructEvent(payload, signature, secret);
}
```

Both verification functions must be called with the **raw request body buffer**, not the parsed JSON. The raw body must be preserved in the webhook route middleware.

---

## Subscription Plans

| Plan ID | Processor Plan Key | Billing | Price (NGN) | Price (USD) |
|---------|--------------------|---------|-------------|-------------|
| `premium_monthly` | `agridag-premium-monthly` | Monthly | ₦2,500 | $2 |
| `premium_annual` | `agridag-premium-annual` | Annual | ₦24,000 | $19 |

Plan IDs are defined as constants in `api/constants/PAYMENT_PLANS.ts`. Never hardcode plan strings in service or route files.

---

## Tier Enforcement — Middleware

Every route that is behind a tier check uses the `requireTier` middleware:

```typescript
// Usage in route file
router.get('/diagnoses/export', requireAuth, requireTier('premium'), exportHandler);

// Middleware
function requireTier(minimumTier: 'premium' | 'institutional') {
  return (req, res, next) => {
    const userTier = req.user.tier;

    const tierRank = { free: 0, premium: 1, institutional: 2 };
    const userRank = tierRank[userTier] ?? 0;
    const requiredRank = tierRank[minimumTier];

    if (userRank >= requiredRank) return next();

    return res.status(403).json({
      success: false,
      error: {
        code: 'TIER_REQUIRED',
        message: 'This feature requires a Premium subscription.',
      },
    });
  };
}
```

---

## Subscription State Machine

```
[free]
  ↓ user subscribes + payment verified
[premium] ─── subscription.renewed ──→ [premium]
  │
  ├── subscription.cancelled → [premium, cancel_at_period_end: true]
  │       ↓ period ends
  │   [free]
  │
  └── subscription.expired → [free]

[free or premium]
  ↓ institutional license assigned by admin
[institutional]
  ↓ license removed by admin
[free]
```

---

## Logging Requirements

Every payment event must be logged with:

| Field | Required |
|-------|---------|
| `event_type` | ✅ |
| `user_id` | ✅ |
| `processor` | ✅ (`paystack` or `stripe`) |
| `processor_reference` | ✅ |
| `amount` | ✅ |
| `currency` | ✅ |
| `plan` | ✅ |
| `timestamp` | ✅ |
| `status` | ✅ (`success`, `failed`, `disputed`) |

Never log: card numbers, bank account details, CVV, or full webhook payloads (they may contain raw card metadata from the processor).

---

## Testing Payment Flows

- Use processor test mode keys in `development` and `staging` environments
- Never use live keys outside `production`
- Test the following scenarios before any payment release:
  - [ ] Successful subscription initiation and verification
  - [ ] Failed payment — card declined
  - [ ] Webhook received for `subscription.created`
  - [ ] Webhook received for `subscription.cancelled`
  - [ ] Webhook received for `subscription.expired`
  - [ ] Invalid webhook signature rejected
  - [ ] Tier enforcement returns 403 for free user on premium route
  - [ ] Tier enforcement passes for premium user on premium route
  - [ ] Subscription cancels at period end, not immediately
  - [ ] Duplicate webhook event is idempotent — processed once only

---

## Rules

- Raw card data never touches AgriDiag servers — ever
- Tier access is always verified server-side — never from client state
- Webhook signatures are verified before processing — an unverified webhook is always rejected
- Webhook endpoints never use session auth — signature is the only auth mechanism
- Payment logs always include the processor reference — never log card or account data
- Plan IDs are constants — never hardcoded strings in service or route files
- Processor keys are environment secrets — never in source code
- Duplicate webhook events must be idempotent — check if the event has already been processed before acting
