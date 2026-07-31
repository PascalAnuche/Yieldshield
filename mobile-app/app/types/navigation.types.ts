/**
 * Navigation route definitions. The bottom nav mirrors the product design: four labelled tabs
 * (Home, History, Ask AI, Settings) plus a raised centre Diagnose action (.agent/rules/component-rules.md).
 * Alerts open from the Home-header bell, Profile from the header avatar; both live on the stack.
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
  ALERTS = 'alerts',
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
