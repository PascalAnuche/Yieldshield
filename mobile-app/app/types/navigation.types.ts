/**
 * Navigation route definitions. The bottom nav mirrors the product design: four labelled tabs
 * (Home, History, Ask AI, Settings) plus a raised centre Diagnose action (.agent/rules/component-rules.md).
 * Notifications open from the Home-header bell, Profile from the header avatar; both live on the
 * stack, as do reminders (reached from the notifications screen and the Home rail).
 */

export enum TabRoute {
  HOME = 'home',
  HISTORY = 'history',
  CHAT = 'chat',
  SETTINGS = 'settings',
}

export enum StackRoute {
  TABS = 'tabs',
  DIAGNOSE_FORM = 'diagnose_form',
  CAMERA = 'camera',
  ANALYSING = 'analysing',
  DIAGNOSIS_RESULT = 'diagnosis_result',
  NOTIFICATIONS = 'notifications',
  NOTIFICATION_DETAIL = 'notification_detail',
  REMINDERS = 'reminders',
  REMINDER_FORM = 'reminder_form',
  PROFILE = 'profile',
  CHAT_THREAD = 'chat_thread',
  ONBOARDING = 'onboarding',
  PAYWALL = 'paywall',
}

export interface NavigationState {
  readonly tab: TabRoute;
  readonly stack: StackRoute;
  /** Diagnosis id when viewing a result detail. */
  readonly diagnosisId: string | null;
}
