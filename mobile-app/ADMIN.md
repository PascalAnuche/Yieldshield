# ADMIN.md

AgriDiag — Admin Panel Reference
Version: 1.0
Access: Internal staff only — Anthropic-style role-based access

---

## What This Document Is

ADMIN.md defines every admin capability in AgriDiag — who can access what, what actions are available, how admin routes are protected, and what is logged. No admin functionality is built without a corresponding entry in this document.

Agents building admin features must also read `rules/security.md` and `rules/architecture.md` before writing any code.

---

## Admin Access Model

Admin access is entirely separate from the user-facing tier system. An admin account is not a user account with elevated permissions — it is a distinct identity with its own authentication flow and role system.

### Admin Roles

| Role | Access Level | Who Has It |
|------|-------------|------------|
| `super_admin` | Full access to everything | Founders, CTO only |
| `ops_admin` | User management, subscriptions, support tools | Operations team |
| `content_admin` | Disease database, recommendation library | Agricultural content team |
| `finance_admin` | Payment records, subscription reports, refunds | Finance team |
| `readonly_admin` | Read-only access to all data — no mutations | Analysts, auditors |

### Role Permissions Matrix

| Action | `super_admin` | `ops_admin` | `content_admin` | `finance_admin` | `readonly_admin` |
|--------|:---:|:---:|:---:|:---:|:---:|
| View all users | ✅ | ✅ | ❌ | ❌ | ✅ |
| Edit user profile | ✅ | ✅ | ❌ | ❌ | ❌ |
| Suspend / reactivate user | ✅ | ✅ | ❌ | ❌ | ❌ |
| Delete user account | ✅ | ❌ | ❌ | ❌ | ❌ |
| Assign institutional tier | ✅ | ✅ | ❌ | ❌ | ❌ |
| View all diagnoses | ✅ | ✅ | ❌ | ❌ | ✅ |
| View diagnosis images | ✅ | ✅ | ❌ | ❌ | ❌ |
| View payment records | ✅ | ❌ | ❌ | ✅ | ✅ |
| Issue refunds | ✅ | ❌ | ❌ | ✅ | ❌ |
| Manage disease database | ✅ | ❌ | ✅ | ❌ | ❌ |
| Manage recommendation library | ✅ | ❌ | ✅ | ❌ | ❌ |
| Send broadcast notifications | ✅ | ✅ | ❌ | ❌ | ❌ |
| View analytics dashboard | ✅ | ✅ | ✅ | ✅ | ✅ |
| Manage admin accounts | ✅ | ❌ | ❌ | ❌ | ❌ |
| View audit log | ✅ | ✅ | ❌ | ✅ | ✅ |
| Manage feature flags | ✅ | ❌ | ❌ | ❌ | ❌ |

---

## Admin Authentication

Admin authentication is entirely separate from the user-facing auth flow.

- Admin accounts are created manually by a `super_admin` — there is no self-registration
- Login requires email + password + TOTP (time-based one-time password via authenticator app)
- Admin sessions expire after **8 hours** of inactivity — no refresh token extension
- Admin tokens are short-lived: **30 minutes** access token, **8 hours** session with re-authentication required after
- All admin logins are logged with: admin ID, IP address, user agent, timestamp, and success/failure status
- Three consecutive failed login attempts lock the admin account — unlocked by a `super_admin` only
- Admin accounts have no password reset via email — reset requires manual action from a `super_admin`

### Admin Auth Routes

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/admin/auth/login` | Email + password + TOTP |
| `POST` | `/admin/auth/logout` | Invalidate session |
| `POST` | `/admin/auth/totp/setup` | Set up TOTP for new admin |
| `POST` | `/admin/auth/totp/verify` | Verify TOTP during login |

---

## Admin API Routes

All admin routes are prefixed `/admin/` and require a valid admin session token with the appropriate role.

### User Management — `/admin/users`

| Method | Path | Role | Description |
|--------|------|------|-------------|
| `GET` | `/admin/users` | `ops_admin` | List all users with filters |
| `GET` | `/admin/users/:id` | `ops_admin` | Get full user profile |
| `PATCH` | `/admin/users/:id` | `ops_admin` | Edit user profile fields |
| `POST` | `/admin/users/:id/suspend` | `ops_admin` | Suspend a user account |
| `POST` | `/admin/users/:id/reactivate` | `ops_admin` | Reactivate a suspended account |
| `DELETE` | `/admin/users/:id` | `super_admin` | Permanently delete a user |
| `PATCH` | `/admin/users/:id/tier` | `ops_admin` | Manually assign or change tier |
| `GET` | `/admin/users/:id/diagnoses` | `ops_admin` | View a user's diagnosis history |
| `GET` | `/admin/users/:id/payments` | `finance_admin` | View a user's payment history |

#### User List Query Parameters

| Param | Type | Notes |
|-------|------|-------|
| `page` | integer | Default 1 |
| `per_page` | integer | Default 50, max 100 |
| `role` | enum | Filter by user role |
| `tier` | enum | Filter by tier |
| `status` | enum | `active`, `suspended` |
| `search` | string | Name or phone/email partial match |
| `from` | ISO 8601 | Registered after |
| `to` | ISO 8601 | Registered before |
| `location` | string | State or region filter |

---

### Diagnosis Management — `/admin/diagnoses`

| Method | Path | Role | Description |
|--------|------|------|-------------|
| `GET` | `/admin/diagnoses` | `ops_admin` | List all diagnoses with filters |
| `GET` | `/admin/diagnoses/:id` | `ops_admin` | Get full diagnosis record |
| `GET` | `/admin/diagnoses/stats` | `ops_admin` | Aggregate diagnosis statistics |

#### Diagnosis List Query Parameters

| Param | Type | Notes |
|-------|------|-------|
| `page` | integer | Default 1 |
| `per_page` | integer | Default 50 |
| `category` | enum | `crop`, `livestock`, `fish`, `pet`, `plant` |
| `status` | enum | `pending`, `complete`, `failed`, `referred` |
| `confidence_below` | float | Filter low-confidence results |
| `from` | ISO 8601 | Created after |
| `to` | ISO 8601 | Created before |
| `location` | string | Diagnosed in location |

---

### Payment and Subscription Management — `/admin/payments`

| Method | Path | Role | Description |
|--------|------|------|-------------|
| `GET` | `/admin/payments` | `finance_admin` | List all payment transactions |
| `GET` | `/admin/payments/:reference` | `finance_admin` | Get a single payment record |
| `POST` | `/admin/payments/:reference/refund` | `finance_admin` | Issue a refund via processor |
| `GET` | `/admin/subscriptions` | `finance_admin` | List all active subscriptions |
| `GET` | `/admin/subscriptions/stats` | `finance_admin` | MRR, churn, conversion metrics |
| `PATCH` | `/admin/users/:id/tier` | `ops_admin` | Manually override user tier |

#### Refund Rules

- Refunds are processed via the payment processor — AgriDiag does not hold payment funds
- A refund reason is required and logged on every refund action
- Refunds are available only within 30 days of the original transaction
- Partial refunds are not supported in v1.0 — refunds are full only
- Every refund is logged with: admin ID, user ID, processor reference, amount, reason, and timestamp

---

### Disease and Content Database — `/admin/content`

| Method | Path | Role | Description |
|--------|------|------|-------------|
| `GET` | `/admin/content/diseases` | `content_admin` | List all diseases in the database |
| `POST` | `/admin/content/diseases` | `content_admin` | Add a new disease entry |
| `PATCH` | `/admin/content/diseases/:id` | `content_admin` | Update a disease entry |
| `DELETE` | `/admin/content/diseases/:id` | `super_admin` | Remove a disease entry |
| `GET` | `/admin/content/recommendations` | `content_admin` | List treatment recommendation templates |
| `POST` | `/admin/content/recommendations` | `content_admin` | Add a recommendation template |
| `PATCH` | `/admin/content/recommendations/:id` | `content_admin` | Update a recommendation template |
| `GET` | `/admin/content/translations` | `content_admin` | View translation coverage by language |
| `PATCH` | `/admin/content/translations/:id` | `content_admin` | Update a content translation |

#### Disease Entry Schema

| Field | Type | Notes |
|-------|------|-------|
| `id` | uuid | Auto-generated |
| `name` | string | Scientific or standard name |
| `local_names` | object | `{ en, ha, yo, ig }` |
| `category` | enum | `crop`, `livestock`, `fish`, `pet`, `plant` |
| `species` | array | Affected species or crop varieties |
| `symptoms` | array | Textual symptom descriptions |
| `visual_indicators` | array | What to look for in images |
| `treatments` | array | Treatment step objects |
| `prevention` | array | Prevention step objects |
| `severity` | enum | `low`, `moderate`, `high`, `critical` |
| `is_active` | boolean | Whether this entry is live in the AI model |
| `created_by` | uuid | Admin ID |
| `updated_at` | timestamptz | Last edited |

---

### Notifications — `/admin/notifications`

| Method | Path | Role | Description |
|--------|------|------|-------------|
| `POST` | `/admin/notifications/broadcast` | `ops_admin` | Send a notification to a user segment |
| `GET` | `/admin/notifications/broadcasts` | `ops_admin` | List past broadcast notifications |
| `GET` | `/admin/notifications/broadcasts/:id` | `ops_admin` | Get broadcast details and delivery stats |

#### Broadcast Notification — Request Body

```json
{
  "title": "Seasonal Advisory — Maize Farmers",
  "message": "The rainy season is approaching. Check your crops for early signs of blight.",
  "segment": {
    "role": "farmer",
    "farm_types": ["crop"],
    "location": "Kano State",
    "tier": "free"
  },
  "scheduled_at": "2026-07-01T08:00:00Z"
}
```

Segment filters are all optional — omitting all filters sends to all users. Broadcasts must be scheduled at least 30 minutes in the future. Immediate sends are not allowed.

---

### Analytics Dashboard — `/admin/analytics`

| Method | Path | Role | Description |
|--------|------|------|-------------|
| `GET` | `/admin/analytics/overview` | All admin roles | Key metrics summary |
| `GET` | `/admin/analytics/users` | `ops_admin` | User growth, retention, role distribution |
| `GET` | `/admin/analytics/diagnoses` | `ops_admin` | Diagnosis volume, categories, confidence distribution |
| `GET` | `/admin/analytics/revenue` | `finance_admin` | MRR, ARR, conversion, churn |
| `GET` | `/admin/analytics/ai` | `ops_admin` | AI model accuracy, feedback ratings, low-confidence rate |
| `GET` | `/admin/analytics/geography` | `ops_admin` | User and diagnosis distribution by region |

#### Overview Response Shape

```json
{
  "success": true,
  "data": {
    "total_users": 14820,
    "active_users_30d": 8340,
    "total_diagnoses": 92410,
    "diagnoses_today": 1204,
    "premium_subscribers": 1830,
    "mrr_ngn": 4575000,
    "ai_accuracy_rate": 0.84,
    "avg_confidence_score": 0.76,
    "low_confidence_rate": 0.12
  }
}
```

---

### Feature Flags — `/admin/flags`

| Method | Path | Role | Description |
|--------|------|------|-------------|
| `GET` | `/admin/flags` | `super_admin` | List all feature flags and their state |
| `PATCH` | `/admin/flags/:key` | `super_admin` | Enable or disable a feature flag |

#### Active Feature Flags

| Flag Key | Default | Description |
|----------|---------|-------------|
| `offline_diagnosis` | `true` | Offline image capture and queue |
| `voice_chat_input` | `false` | Voice input in AI chat (beta) |
| `institutional_dashboard` | `false` | Multi-user dashboard for institutional tier |
| `fish_diagnosis` | `true` | Fisheries diagnosis category |
| `export_report` | `true` | PDF export for premium users |
| `broadcast_notifications` | `true` | Broadcast notification sending |
| `ai_follow_up_suggestions` | `true` | Suggested follow-up questions in chat |

---

### Admin Account Management — `/admin/accounts`

| Method | Path | Role | Description |
|--------|------|------|-------------|
| `GET` | `/admin/accounts` | `super_admin` | List all admin accounts |
| `POST` | `/admin/accounts` | `super_admin` | Create a new admin account |
| `PATCH` | `/admin/accounts/:id/role` | `super_admin` | Change an admin's role |
| `POST` | `/admin/accounts/:id/deactivate` | `super_admin` | Deactivate an admin account |
| `POST` | `/admin/accounts/:id/unlock` | `super_admin` | Unlock a locked admin account |

---

### Audit Log — `/admin/audit`

| Method | Path | Role | Description |
|--------|------|------|-------------|
| `GET` | `/admin/audit` | `super_admin`, `ops_admin`, `finance_admin` | Query the audit log |

#### Audit Log Entry

Every mutation performed via the admin panel creates an audit log entry automatically.

| Field | Type | Description |
|-------|------|-------------|
| `id` | uuid | Entry ID |
| `admin_id` | uuid | Who performed the action |
| `admin_email` | string | Masked to first 3 chars + domain |
| `action` | string | e.g. `user.suspend`, `payment.refund`, `content.disease.update` |
| `target_type` | string | `user`, `diagnosis`, `payment`, `content`, `admin` |
| `target_id` | uuid | ID of the affected resource |
| `before` | jsonb | State before the change (sensitive fields redacted) |
| `after` | jsonb | State after the change (sensitive fields redacted) |
| `ip_address` | string | Admin's IP at time of action |
| `created_at` | timestamptz | Timestamp |

#### Audit Log Rules

- The audit log is append-only — entries cannot be modified or deleted via any route, including super admin
- Every admin mutation is logged automatically by middleware — no manual logging required in route handlers
- Sensitive fields (`phone_or_email`, `payment_method`) are redacted in `before` and `after` snapshots
- Audit log entries are retained for a minimum of 2 years

---

## Admin Security Rules

In addition to all rules in `rules/security.md`, the following apply specifically to admin:

- Admin routes are on a separate router and mount path — never mixed with user-facing routes
- Admin tokens are not interchangeable with user tokens — separate signing keys
- TOTP is mandatory for all admin accounts — accounts without TOTP cannot log in
- Every admin action that mutates data is logged in the audit log — no exceptions
- The audit log cannot be cleared or modified by any role including `super_admin` — deletion requires a direct database operation with a separate approval process
- Admin accounts are reviewed quarterly — inactive accounts are deactivated
- Admin sessions are single-device — logging in from a new device invalidates all other sessions
- The `/admin/` path is IP-allowlisted in production — only accessible from known office IPs or via VPN
