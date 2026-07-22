# security.md

AgriDiag — Security Rules
Version: 1.0

These rules are non-negotiable. Any code that handles user data, authentication, payments, file uploads, or external API calls must comply with every applicable rule in this file. No exceptions. No shortcuts.

---

## Authentication and Session Management

- All authenticated routes require a valid session token on every request — no client-side trust
- Tokens are short-lived (access token: 15 minutes, refresh token: 7 days)
- Refresh tokens are rotated on every use — a reused refresh token invalidates the entire session
- Tokens are stored in secure, httpOnly cookies on web — never in localStorage or sessionStorage
- On mobile, tokens are stored in the platform secure keychain (iOS Keychain, Android Keystore) — never in AsyncStorage
- Sessions are invalidated server-side on logout — deleting a cookie client-side is not sufficient
- Phone OTP verification: codes expire in 5 minutes, are single-use, and are rate-limited to 3 requests per phone number per 10 minutes
- Email verification links expire in 15mins and are single-use

---

## Input Validation

- Every API endpoint that accepts a body, query parameter, or path parameter validates all inputs against a strict schema before any processing occurs
- Validation happens on the server — client-side validation is UX only, never a security boundary
- Validation schemas are defined in `shared/validation/` and shared between client and server
- Reject unknown fields — do not pass unvalidated extra fields through to services or models
- String inputs are trimmed before validation
- File uploads are validated for: MIME type (not just extension), file size, and basic file header signature
- Accepted image formats: `image/jpeg`, `image/png`, `image/webp` only
- Maximum image upload size: 10MB per image

---

## Image and File Uploads

- Uploaded files are never executed or served from the same origin as the API
- Files are stored in isolated cloud storage, not on the API server filesystem
- File names are replaced with a generated UUID on upload — original file names are never used in storage paths
- Virus/malware scanning is applied to all uploads before they are accessible
- Stored images are only accessible via signed, time-limited URLs (maximum 1 hour validity)
- Direct public URLs to stored images are never exposed to clients

---

## Data Protection

- All data is encrypted in transit using TLS 1.2 minimum (TLS 1.3 preferred)
- All sensitive data is encrypted at rest in the database
- Personally identifiable information (PII) includes: name, phone number, email, location, uploaded images
- PII is never logged — log IDs and event types, not names, numbers, or content
- Diagnosis data is pseudonymised before use in AI model training — no image is used without the user's explicit opt-in
- Users can request full deletion of their account and all associated data — deletion is permanent and processed within 30 days

---

## API Security

- All API routes are authenticated by default — unauthenticated access requires an explicit exception documented in the route file
- Rate limiting is applied to all routes:
  - Authentication routes: 5 requests per minute per IP
  - Diagnosis submission: 20 requests per minute per user
  - AI chat: 30 messages per minute per user
  - General routes: 100 requests per minute per user
- CORS is configured with an explicit allowlist — wildcard origins (`*`) are never used in production
- All API responses include security headers: `X-Content-Type-Options`, `X-Frame-Options`, `Strict-Transport-Security`
- Error responses never expose stack traces, internal IDs, or system details to the client
- HTTP methods are strictly enforced — a `GET` route rejects `POST` requests

---

## Payment Security

- No raw card data ever touches AgriDiag servers — payment details go directly to the payment processor
- Payment processor webhooks are verified using the processor's signature mechanism before processing
- Webhook endpoints are rate-limited and logged
- Subscription status is always verified server-side before granting premium access — never trust client-side state
- Refund and cancellation flows require server-side confirmation from the payment processor, not just a client request
- All payment events are logged with: user ID, event type, amount, currency, timestamp, and processor reference ID

---

## AI and External API Calls

- All calls to external AI services use server-side API keys — keys are never exposed to the client
- AI API keys are stored as environment secrets, never in source code or configuration files
- Responses from the AI service are validated before being returned to the client — malformed or unexpected responses are handled gracefully
- User-uploaded images are never sent to external services without the user's knowledge — this must be disclosed in the privacy policy and onboarding
- AI chat inputs are sanitised before being forwarded to the AI service — no raw user input is forwarded without validation

---

## Sensitive Data Handling in Code

- No secrets, API keys, database connection strings, or tokens in source code — use environment variables
- No PII in log output — mask or omit names, phone numbers, emails, and images in all logs
- No PII in error messages returned to the client — use generic user-friendly messages
- No PII in analytics events — use anonymous IDs
- No debug logging in production — logging level is configurable per environment

---

## Dependency Security

- All third-party dependencies are reviewed before being added
- Dependency versions are pinned — no floating `latest` versions in `package.json`
- Automated vulnerability scanning runs on every dependency update
- Known vulnerabilities with a CVSS score of 7.0 or above are patched within 7 days of disclosure
- No dependencies with known critical vulnerabilities in production

---

## Security Testing

- Authentication and authorisation paths are covered by automated tests
- All input validation schemas are tested with both valid and invalid inputs
- Signed URL generation and expiry are tested
- Rate limiting is tested under load
- Payment webhook signature verification is tested with both valid and tampered payloads

---

## Incident Response

- All authentication failures, rate limit hits, and unusual access patterns are logged with: timestamp, IP, user agent, and route
- Logs are immutable — they cannot be modified or deleted via application code
- A security incident is defined as: unauthorized data access, payment fraud, credential compromise, or mass data exposure
- On confirmed incident: revoke all affected sessions immediately, notify affected users within 72 hours, document the incident and remediation

---

## Rules Summary

- Never trust client-provided data without server-side validation
- Never store secrets in code, environment files committed to source control, or client-accessible storage
- Never expose raw error details to the client
- Never serve uploaded files from the API origin
- Never log PII
- Never use wildcard CORS in production
- Never grant premium access based on client-side state alone
- Never forward raw user input to an external AI service without validation
