# API.md

AgriDiag — API Reference
Version: 1.0
Base URL: `https://api.agridag.com/api/v1`

---

## Overview

The AgriDiag API is a RESTful HTTP API. All requests and responses use JSON. All routes are versioned under `/api/v1`. Authentication uses short-lived JWT access tokens passed as Bearer tokens in the `Authorization` header.

Read `rules/security.md` and `skills/api-route-scaffolder/SKILL.md` before building against or extending this API.

---

## Base URL

| Environment | Base URL |
|-------------|----------|
| Development | `http://localhost:3000/api/v1` |
| Staging | `https://staging-api.agridag.com/api/v1` |
| Production | `https://api.agridag.com/api/v1` |

---

## Authentication

All authenticated routes require a Bearer token in the request header:

```
Authorization: Bearer <access_token>
```

Access tokens expire after **15 minutes**. Use the refresh token to obtain a new access token without requiring the user to log in again.

Refresh tokens expire after **7 days** and are rotated on every use.

### Guest Users

Guest users receive a limited-scope token on first app launch. Guest tokens allow up to 3 diagnoses before prompting account creation. Guest data is device-bound and cannot be recovered if the device is lost.

---

## Standard Response Envelope

Every response from the API uses this structure.

### Success
```json
{
  "success": true,
  "data": {}
}
```

### Success with Pagination
```json
{
  "success": true,
  "data": [],
  "meta": {
    "page": 1,
    "per_page": 20,
    "total": 143,
    "total_pages": 8
  }
}
```

### Error
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Image format is not supported.",
    "fields": {
      "image": "Must be jpg, png, or webp."
    }
  }
}
```

---

## Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| `VALIDATION_ERROR` | 400 | One or more fields failed validation |
| `INVALID_FILE_FORMAT` | 400 | Uploaded file is not an accepted format |
| `FILE_TOO_LARGE` | 400 | Uploaded file exceeds the 10MB limit |
| `IMAGE_QUALITY_LOW` | 400 | Image is too blurry or dark to analyse |
| `UNAUTHENTICATED` | 401 | No valid session token provided |
| `UNAUTHORIZED` | 403 | Authenticated but insufficient permissions |
| `TIER_REQUIRED` | 403 | Feature requires a higher access tier |
| `NOT_FOUND` | 404 | Requested resource does not exist |
| `DUPLICATE` | 409 | Resource already exists |
| `DIAGNOSIS_LIMIT_REACHED` | 429 | Free tier monthly diagnosis limit reached |
| `RATE_LIMITED` | 429 | Too many requests — slow down |
| `AI_UNAVAILABLE` | 503 | AI service temporarily unreachable |
| `INTERNAL_ERROR` | 500 | Unexpected server error |

---

## Rate Limits

| Route Group | Limit | Window |
|-------------|-------|--------|
| Auth routes | 5 requests | per minute per IP |
| Diagnosis submission | 20 requests | per minute per user |
| AI chat | 30 messages | per minute per user |
| All other routes | 100 requests | per minute per user |

Rate limit headers are returned on every response:

```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 87
X-RateLimit-Reset: 1717689600
```

When a limit is exceeded, the API returns `429 RATE_LIMITED` with a `Retry-After` header indicating when the window resets.

---

## Authentication Routes

### POST /auth/register

Register a new user account.

**Auth:** None

**Request Body:**
```json
{
  "name": "Emeka Okafor",
  "phone_or_email": "+2348012345678",
  "role": "farmer",
  "location": "Kano State",
  "language": "en",
  "farm_types": ["crop", "livestock"]
}
```

**Field Rules:**
| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `name` | string | ✅ | Max 255 chars |
| `phone_or_email` | string | ✅ | Valid phone (+E.164) or email |
| `role` | enum | ✅ | `farmer`, `animal_rearer`, `vet`, `plant_owner`, `pet_owner`, `fish_farmer` |
| `location` | string | ❌ | Max 255 chars |
| `language` | string | ❌ | Default `en`. Accepts `en`, `ha`, `yo`, `ig` |
| `farm_types` | array | ❌ | Default `[]`. Values: `crop`, `livestock`, `fish`, `pet`, `plant` |

**Response 201:**
```json
{
  "success": true,
  "data": {
    "user_id": "a1b2c3d4-...",
    "message": "OTP sent to your phone or email."
  }
}
```

---

### POST /auth/otp/request

Request a one-time password for phone or email login.

**Auth:** None
**Rate limit:** 3 OTP requests per phone/email per 10 minutes

**Request Body:**
```json
{
  "phone_or_email": "+2348012345678"
}
```

**Response 200:**
```json
{
  "success": true,
  "data": {
    "message": "OTP sent.",
    "expires_in": 300
  }
}
```

---

### POST /auth/otp/verify

Verify an OTP and receive access and refresh tokens.

**Auth:** None

**Request Body:**
```json
{
  "phone_or_email": "+2348012345678",
  "otp": "482916"
}
```

**Response 200:**
```json
{
  "success": true,
  "data": {
    "access_token": "eyJ...",
    "refresh_token": "eyJ...",
    "expires_in": 900,
    "user": {
      "id": "a1b2c3d4-...",
      "name": "Emeka Okafor",
      "role": "farmer",
      "tier": "free",
      "language": "en"
    }
  }
}
```

---

### POST /auth/refresh

Exchange a refresh token for a new access token. Refresh token is rotated on each use.

**Auth:** Refresh token in body

**Request Body:**
```json
{
  "refresh_token": "eyJ..."
}
```

**Response 200:**
```json
{
  "success": true,
  "data": {
    "access_token": "eyJ...",
    "refresh_token": "eyJ...",
    "expires_in": 900
  }
}
```

---

### POST /auth/logout

Invalidate the current session server-side.

**Auth:** Required

**Response 204:** No body

---

### DELETE /auth/account

Permanently delete the user's account and all associated data. Irreversible.

**Auth:** Required

**Request Body:**
```json
{
  "confirmation": "DELETE MY ACCOUNT"
}
```

**Response 204:** No body

---

## User Routes

### GET /users/me

Get the authenticated user's profile.

**Auth:** Required

**Response 200:**
```json
{
  "success": true,
  "data": {
    "id": "a1b2c3d4-...",
    "name": "Emeka Okafor",
    "phone_or_email": "+2348012345678",
    "role": "farmer",
    "location": "Kano State",
    "language": "en",
    "farm_types": ["crop", "livestock"],
    "tier": "free",
    "created_at": "2026-01-15T10:00:00Z"
  }
}
```

---

### PATCH /users/me

Update profile fields. Only provided fields are updated.

**Auth:** Required

**Request Body (all fields optional):**
```json
{
  "name": "Emeka Okafor Jr.",
  "location": "Kaduna State",
  "language": "ha",
  "farm_types": ["crop", "livestock", "fish"]
}
```

**Response 200:**
```json
{
  "success": true,
  "data": { ...updated user object }
}
```

---

## Diagnosis Routes

### POST /diagnoses

Submit a new diagnosis. Accepts multipart form data with one or more images.

**Auth:** Required
**Tier:** Free (10 per month), Premium (unlimited)
**Content-Type:** `multipart/form-data`

**Form Fields:**
| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `category` | enum | ✅ | `crop`, `livestock`, `fish`, `pet`, `plant` |
| `species_or_variety` | string | ❌ | e.g. "Maize", "Goat", "Catfish" |
| `age` | string | ❌ | e.g. "3 weeks", "2 years" |
| `symptoms_text` | string | ❌ | Max 2000 chars |
| `location` | string | ❌ | Max 255 chars |
| `images` | file[] | ✅ | 1–5 images, jpg/png/webp, max 10MB each |

**Response 201:**
```json
{
  "success": true,
  "data": {
    "id": "d1e2f3...",
    "status": "pending",
    "category": "crop",
    "species_or_variety": "Maize",
    "ai_result": {
      "top_diagnosis": {
        "name": "Northern Corn Leaf Blight",
        "local_name": "Isan Oka Blight",
        "confidence_score": 0.87,
        "confidence_label": "High Confidence",
        "description": "A fungal disease caused by Exserohilum turcicum that affects maize leaves."
      },
      "alternatives": [
        {
          "name": "Gray Leaf Spot",
          "confidence_score": 0.09
        }
      ]
    },
    "recommendations": [
      {
        "type": "treatment",
        "step": 1,
        "description": "Remove and destroy affected leaves immediately."
      },
      {
        "type": "treatment",
        "step": 2,
        "description": "Apply a locally available fungicide such as mancozeb at the recommended rate."
      },
      {
        "type": "prevention",
        "step": 1,
        "description": "Plant resistant maize varieties in the next season."
      }
    ],
    "images": ["https://cdn.agridag.com/signed/..."],
    "created_at": "2026-06-16T08:30:00Z"
  }
}
```

---

### GET /diagnoses

List the authenticated user's diagnoses.

**Auth:** Required
**Tier:** Free (last 30 days only), Premium (full history)

**Query Parameters:**
| Param | Type | Default | Notes |
|-------|------|---------|-------|
| `page` | integer | `1` | Page number |
| `per_page` | integer | `20` | Max 50 |
| `category` | enum | — | Filter by category |
| `status` | enum | — | `pending`, `complete`, `failed`, `referred` |
| `from` | ISO 8601 | — | Start date filter |
| `to` | ISO 8601 | — | End date filter |

**Response 200:**
```json
{
  "success": true,
  "data": [
    {
      "id": "d1e2f3...",
      "category": "crop",
      "species_or_variety": "Maize",
      "top_diagnosis": "Northern Corn Leaf Blight",
      "confidence_score": 0.87,
      "status": "complete",
      "thumbnail": "https://cdn.agridag.com/signed/...",
      "created_at": "2026-06-16T08:30:00Z"
    }
  ],
  "meta": {
    "page": 1,
    "per_page": 20,
    "total": 47,
    "total_pages": 3
  }
}
```

---

### GET /diagnoses/:id

Get a single diagnosis by ID.

**Auth:** Required — user may only access their own diagnoses

**Response 200:** Full diagnosis object (same shape as POST /diagnoses response data)

**Response 404:** `NOT_FOUND`

---

### PATCH /diagnoses/:id/outcome

Add or update an outcome note on a diagnosis.

**Auth:** Required

**Request Body:**
```json
{
  "outcome_note": "Applied mancozeb. Leaves improved significantly after 5 days.",
  "treatment_outcome": "worked"
}
```

**Response 200:**
```json
{
  "success": true,
  "data": {
    "id": "d1e2f3...",
    "outcome_note": "Applied mancozeb. Leaves improved significantly after 5 days.",
    "treatment_outcome": "worked",
    "updated_at": "2026-06-21T14:00:00Z"
  }
}
```

---

### GET /diagnoses/:id/export

Export a diagnosis as a shareable PDF report.

**Auth:** Required
**Tier:** Premium only

**Response 200:**
```json
{
  "success": true,
  "data": {
    "report_url": "https://cdn.agridag.com/reports/signed/...",
    "expires_at": "2026-06-16T09:30:00Z"
  }
}
```

---

## Chat Routes

### POST /chat/message

Send a message to the AI assistant.

**Auth:** Required
**Tier:** Free (20 messages per day), Premium (unlimited)

**Request Body:**
```json
{
  "message": "What is the best way to prevent cassava mosaic disease?",
  "diagnosis_id": "d1e2f3..."
}
```

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `message` | string | ✅ | Max 1000 chars |
| `diagnosis_id` | string | ❌ | Provides diagnosis context to the AI |

**Response 200:**
```json
{
  "success": true,
  "data": {
    "message_id": "m1n2o3...",
    "response": "Cassava mosaic disease is spread primarily by whiteflies. The most effective prevention methods include...",
    "sources_consulted": ["diagnosis_context", "general_knowledge"],
    "follow_up_suggestions": [
      "What whitefly control methods are available locally?",
      "How do I identify early signs of cassava mosaic?"
    ]
  }
}
```

---

### GET /chat/history

Get the authenticated user's full chat history.

**Auth:** Required
**Tier:** Premium only

**Query Parameters:**
| Param | Type | Default |
|-------|------|---------|
| `page` | integer | `1` |
| `per_page` | integer | `20` |

**Response 200:**
```json
{
  "success": true,
  "data": [
    {
      "id": "m1n2o3...",
      "role": "user",
      "message": "What is the best way to prevent cassava mosaic disease?",
      "created_at": "2026-06-16T08:35:00Z"
    },
    {
      "id": "m4n5o6...",
      "role": "assistant",
      "message": "Cassava mosaic disease is spread primarily by whiteflies...",
      "created_at": "2026-06-16T08:35:02Z"
    }
  ],
  "meta": {
    "page": 1,
    "per_page": 20,
    "total": 84,
    "total_pages": 5
  }
}
```

---

## Notification Routes

### GET /notifications

List the authenticated user's notifications.

**Auth:** Required

**Query Parameters:**
| Param | Type | Default |
|-------|------|---------|
| `page` | integer | `1` |
| `per_page` | integer | `20` |
| `is_read` | boolean | — |

**Response 200:**
```json
{
  "success": true,
  "data": [
    {
      "id": "n1o2p3...",
      "type": "outbreak_alert",
      "message": "Tomato leaf curl virus outbreak detected in Kano State. Check your crops.",
      "is_read": false,
      "created_at": "2026-06-15T06:00:00Z"
    }
  ],
  "meta": { "page": 1, "per_page": 20, "total": 5, "total_pages": 1 }
}
```

---

### PATCH /notifications/:id/read

Mark a single notification as read.

**Auth:** Required

**Response 200:**
```json
{
  "success": true,
  "data": { "id": "n1o2p3...", "is_read": true }
}
```

---

### PATCH /notifications/read-all

Mark all notifications as read.

**Auth:** Required

**Response 200:**
```json
{
  "success": true,
  "data": { "updated": 5 }
}
```

---

### PATCH /notifications/preferences

Update which notification types the user receives.

**Auth:** Required

**Request Body:**
```json
{
  "outbreak_alert": true,
  "vaccination_reminder": true,
  "treatment_followup": true,
  "re_diagnosis": false,
  "seasonal": true,
  "system": true
}
```

**Response 200:**
```json
{
  "success": true,
  "data": { ...updated preferences }
}
```

---

## Payment Routes

### POST /payments/initiate

Initiate a subscription payment session.

**Auth:** Required

**Request Body:**
```json
{
  "plan": "premium_monthly",
  "processor": "paystack"
}
```

| Field | Type | Required | Values |
|-------|------|----------|--------|
| `plan` | enum | ✅ | `premium_monthly`, `premium_annual` |
| `processor` | enum | ✅ | `paystack`, `stripe` |

**Response 200:**
```json
{
  "success": true,
  "data": {
    "payment_url": "https://checkout.paystack.com/...",
    "reference": "AGD-REF-20260616-XXXXX"
  }
}
```

---

### POST /payments/verify

Verify a payment after the processor redirects back to the app.

**Auth:** Required

**Request Body:**
```json
{
  "reference": "AGD-REF-20260616-XXXXX"
}
```

**Response 200:**
```json
{
  "success": true,
  "data": {
    "tier": "premium",
    "plan": "premium_monthly",
    "subscription_end": "2026-07-16T00:00:00Z"
  }
}
```

---

### GET /payments/subscription

Get the current user's subscription status.

**Auth:** Required

**Response 200:**
```json
{
  "success": true,
  "data": {
    "tier": "premium",
    "plan": "premium_monthly",
    "subscription_end": "2026-07-16T00:00:00Z",
    "cancel_at_period_end": false
  }
}
```

---

### POST /payments/cancel

Cancel the subscription at the end of the current billing period.

**Auth:** Required

**Response 200:**
```json
{
  "success": true,
  "data": {
    "tier": "premium",
    "subscription_end": "2026-07-16T00:00:00Z",
    "cancel_at_period_end": true,
    "message": "Your Premium access continues until July 16, 2026."
  }
}
```

---

## Webhook Routes

### POST /webhooks/payment

Receives payment lifecycle events from Paystack or Stripe. Not authenticated via session — signature verification is the auth mechanism.

**Auth:** Webhook signature (see `skills/payment-integration/SKILL.md`)
**Content-Type:** `application/json` (raw body must be preserved for signature verification)

Handled event types:

| Event | Action |
|-------|--------|
| `subscription.created` | Set user tier to `premium`, log |
| `subscription.renewed` | Extend subscription end date, log |
| `subscription.cancelled` | Set `cancel_at_period_end: true`, log |
| `subscription.expired` | Downgrade tier to `free`, log |
| `payment.failed` | Notify user, log |
| `charge.dispute` | Flag account, alert admin, log |

**Response 200:** Always return 200 after processing — the processor retries on non-200 responses.

---

## Changelog

| Version | Date | Notes |
|---------|------|-------|
| 1.0 | 2026 | Initial API — all core routes |
