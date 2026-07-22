/**
 * Auth routes. Thin handlers: parse, call service, respond. Auth routes are unauthenticated by
 * design (except logout/account) and rate-limited to 5/min/IP (.agent/rules/security.md).
 */

import { Router } from 'express';

import {
  deleteAccountSchema,
  emailLoginSchema,
  emailRegisterSchema,
  otpRequestSchema,
  otpVerifySchema,
  passwordResetRequestSchema,
  refreshSchema,
  registerSchema,
  socialSignInSchema,
} from '@shared/validation/auth.validation';

import { requireAuth } from '../../middleware/auth';
import { authLimiter } from '../../middleware/rateLimiter';
import { validate } from '../../middleware/validate';
import { authService } from '../../services/auth.service';
import { asyncHandler } from '../../utils/asyncHandler';
import { currentUser } from '../../utils/currentUser';
import { sendSuccess } from '../../utils/response';

const router = Router();

/**
 * POST /api/v1/auth/email/register — Create an email/password account and sign in. Auth: none.
 * Body: { name, email, phone?, password } → 201 { access_token, refresh_token, expires_in, user, is_new_user }
 */
router.post(
  '/email/register',
  authLimiter,
  validate(emailRegisterSchema),
  asyncHandler(async (req, res) => {
    const { tokens, user, isNewUser } = await authService.registerWithEmail(req.body);
    return sendSuccess(res, { ...tokens, user, is_new_user: isNewUser }, 201);
  })
);

/**
 * POST /api/v1/auth/email/login — Sign in with email/password. Auth: none.
 * Body: { email, password } → 200 { access_token, refresh_token, expires_in, user, is_new_user }
 */
router.post(
  '/email/login',
  authLimiter,
  validate(emailLoginSchema),
  asyncHandler(async (req, res) => {
    const { tokens, user, isNewUser } = await authService.loginWithEmail(req.body);
    return sendSuccess(res, { ...tokens, user, is_new_user: isNewUser });
  })
);

/**
 * POST /api/v1/auth/social — Google/Apple sign-in (creates the account on first use). Auth: none.
 * Body: { provider, id_token? } → 200 { access_token, refresh_token, expires_in, user, is_new_user }
 */
router.post(
  '/social',
  authLimiter,
  validate(socialSignInSchema),
  asyncHandler(async (req, res) => {
    const { tokens, user, isNewUser } = await authService.socialSignIn(req.body);
    return sendSuccess(res, { ...tokens, user, is_new_user: isNewUser });
  })
);

/**
 * POST /api/v1/auth/password/reset — Request a password-reset link. Auth: none.
 * Body: { email } → 200 { message } (never reveals whether the account exists)
 */
router.post(
  '/password/reset',
  authLimiter,
  validate(passwordResetRequestSchema),
  asyncHandler(async (req, res) => {
    await authService.requestPasswordReset(req.body.email);
    return sendSuccess(res, { message: 'If that email is registered, a reset link is on its way.' });
  })
);

/**
 * POST /api/v1/auth/register — Register a new user. Auth: none.
 * Body: { name, phone_or_email, role, location?, language?, farm_types? } → 201 { user_id }
 */
router.post(
  '/register',
  authLimiter,
  validate(registerSchema),
  asyncHandler(async (req, res) => {
    const result = await authService.register(req.body);
    return sendSuccess(res, { user_id: result.userId, message: 'OTP sent to your phone or email.' }, 201);
  })
);

/**
 * POST /api/v1/auth/otp/request — Request a login OTP. Auth: none.
 * Body: { phone_or_email } → 200 { message, expires_in }
 */
router.post(
  '/otp/request',
  authLimiter,
  validate(otpRequestSchema),
  asyncHandler(async (req, res) => {
    const { expiresIn } = await authService.requestOtp(req.body.phone_or_email);
    return sendSuccess(res, { message: 'OTP sent.', expires_in: expiresIn });
  })
);

/**
 * POST /api/v1/auth/otp/verify — Verify OTP, receive tokens. Auth: none.
 * Body: { phone_or_email, otp } → 200 { access_token, refresh_token, expires_in, user }
 */
router.post(
  '/otp/verify',
  authLimiter,
  validate(otpVerifySchema),
  asyncHandler(async (req, res) => {
    const { tokens, user } = await authService.verifyOtp(req.body.phone_or_email, req.body.otp);
    return sendSuccess(res, { ...tokens, user });
  })
);

/**
 * POST /api/v1/auth/guest — Create a limited-scope guest session. Auth: none.
 * → 200 { access_token, refresh_token, expires_in, user }
 */
router.post(
  '/guest',
  authLimiter,
  asyncHandler(async (_req, res) => {
    const { tokens, user } = await authService.createGuest();
    return sendSuccess(res, { ...tokens, user });
  })
);

/**
 * POST /api/v1/auth/refresh — Rotate refresh token, get new access token. Auth: refresh token in body.
 * Body: { refresh_token } → 200 { access_token, refresh_token, expires_in }
 */
router.post(
  '/refresh',
  validate(refreshSchema),
  asyncHandler(async (req, res) => {
    const tokens = await authService.refresh(req.body.refresh_token);
    return sendSuccess(res, tokens);
  })
);

/**
 * POST /api/v1/auth/logout — Invalidate session server-side. Auth: required. → 204
 */
router.post(
  '/logout',
  requireAuth,
  asyncHandler(async (req, res) => {
    await authService.logout(currentUser(req).id);
    return res.status(204).send();
  })
);

/**
 * DELETE /api/v1/auth/account — Permanently delete account and data. Auth: required.
 * Body: { confirmation: "DELETE MY ACCOUNT" } → 204
 */
router.delete(
  '/account',
  requireAuth,
  validate(deleteAccountSchema),
  asyncHandler(async (req, res) => {
    await authService.deleteAccount(currentUser(req).id);
    return res.status(204).send();
  })
);

export default router;
