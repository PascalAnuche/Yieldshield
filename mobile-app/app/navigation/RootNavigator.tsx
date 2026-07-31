import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AccessTier, DiagnosisCategory } from '@shared/constants/ENUMS';
import { ApiErrorCode } from '@shared/constants/ERROR_CODES';
import { colors } from '@shared/tokens';
import type { ApiErrorBody } from '@shared/types/api.types';
import type { Reminder } from '@shared/types/reminder.types';

import { AnalysingView } from '../components/features/AnalysingView/AnalysingView';
import { OfflineBanner } from '../components/features/OfflineBanner/OfflineBanner';
import type { LocalImage } from '../components/features/ImageUploader/ImageUploader';
import { Screen } from '../components/ui/Screen/Screen';
import { useDiagnoses } from '../hooks/useDiagnoses';
import { useNotifications } from '../hooks/useNotifications';
import { forgetUser, identify } from '../services/purchases.service';
import AuthFlow from '../screens/auth/AuthFlow';
import ChatHistoryScreen from '../screens/chat/ChatHistoryScreen';
import ChatScreen from '../screens/chat/ChatScreen';
import CameraScreen from '../screens/diagnose/CameraScreen';
import DiagnoseFormScreen from '../screens/diagnose/DiagnoseFormScreen';
import DiagnosisResultScreen from '../screens/diagnose/DiagnosisResultScreen';
import HistoryScreen from '../screens/history/HistoryScreen';
import HomeScreen from '../screens/home/HomeScreen';
import NotificationDetailScreen from '../screens/notifications/NotificationDetailScreen';
import NotificationsScreen from '../screens/notifications/NotificationsScreen';
import PaywallScreen from '../screens/paywall/PaywallScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';
import ReminderFormScreen from '../screens/reminders/ReminderFormScreen';
import RemindersScreen from '../screens/reminders/RemindersScreen';
import SettingsScreen from '../screens/settings/SettingsScreen';
import SetupFlow from '../screens/setup/SetupFlow';
import { useAppContext } from '../store/AppContext';
import type { Conversation } from '../store/ChatStore';
import { StackRoute, TabRoute } from '../types/navigation.types';
import { CATEGORY_META } from '../utils/categoryMeta';
import { translate } from '../utils/i18n';
import { BottomNav } from './BottomNav';

/**
 * Lightweight navigator. Holds tab + stack state and routes to screens. (A production build would
 * swap in React Navigation; the route contracts in types/navigation.types.ts stay the same.)
 */
export function RootNavigator() {
  const { user, isAuthenticated, needsProfileSetup, isOffline, language, setNotificationCount, setTier } =
    useAppContext();
  const { unreadCount, refresh: refreshNotifications } = useNotifications();
  const { submit } = useDiagnoses();

  const [tab, setTab] = useState<TabRoute>(TabRoute.HOME);
  const [stack, setStack] = useState<StackRoute>(StackRoute.TABS);
  const [diagnosisId, setDiagnosisId] = useState<string | null>(null);
  const [notificationId, setNotificationId] = useState<string | null>(null);
  // The reminder being edited; null means the form opens blank for a new one.
  const [editingReminder, setEditingReminder] = useState<Reminder | null>(null);
  // The chat conversation being viewed (its own id; a diagnosis thread uses the diagnosis id).
  const [chatConversation, setChatConversation] = useState<{ id: string; diagnosisId: string | null } | null>(null);

  // Diagnosis draft — lives here so it survives the trip between the form and the scanner.
  const [formCategory, setFormCategory] = useState<DiagnosisCategory | null>(null);
  const [draftSpecies, setDraftSpecies] = useState('');
  const [draftSymptoms, setDraftSymptoms] = useState('');
  const [diagnosisError, setDiagnosisError] = useState<ApiErrorBody | null>(null);
  // The snapped photo, shown on the analysing screen while the AI works.
  const [analysingUri, setAnalysingUri] = useState<string | null>(null);

  // Load the unread count once the session is active so the Home-header bell reflects it.
  useEffect(() => {
    if (isAuthenticated && !needsProfileSetup) void refreshNotifications();
  }, [isAuthenticated, needsProfileSetup, refreshNotifications]);

  // Tell the store SDK who this is, so purchase events carry our user id as `app_user_id` — that
  // is what lets the webhook find the account. Keyed on the id so every sign-in path is covered,
  // including a restored session. No-ops where in-app purchase is unavailable.
  const userId = user?.id ?? null;
  useEffect(() => {
    if (userId) void identify(userId);
    else void forgetUser();
  }, [userId]);

  useEffect(() => {
    setNotificationCount(unreadCount);
  }, [unreadCount, setNotificationCount]);

  // Reset navigation when the session ends so the next sign-in starts at the home tab.
  useEffect(() => {
    if (!isAuthenticated) {
      setTab(TabRoute.HOME);
      setStack(StackRoute.TABS);
      setDiagnosisId(null);
      setChatConversation(null);
      setFormCategory(null);
    }
  }, [isAuthenticated]);

  const startDiagnosis = useCallback((category?: DiagnosisCategory) => {
    setFormCategory(category ?? null);
    setDraftSpecies('');
    setDraftSymptoms('');
    setDiagnosisError(null);
    setStack(StackRoute.DIAGNOSE_FORM);
  }, []);

  const openResult = useCallback((id: string) => {
    setDiagnosisId(id);
    setStack(StackRoute.DIAGNOSIS_RESULT);
  }, []);

  /** Scanner handoff: a captured or picked photo runs the diagnosis immediately. The analysing
   *  screen is held for a minimum duration so the scan reads as real work, never an instant cut. */
  const scanAndDiagnose = useCallback(
    async (image: LocalImage) => {
      if (!formCategory) {
        setStack(StackRoute.DIAGNOSE_FORM);
        return;
      }
      setDiagnosisError(null);
      setAnalysingUri(image.uri);
      setStack(StackRoute.ANALYSING);
      const MIN_ANALYSIS_MS = 6000;
      const [result] = await Promise.all([
        submit(
          {
            category: formCategory,
            species_or_variety: draftSpecies || undefined,
            symptoms_text: draftSymptoms || undefined,
          },
          [image]
        ),
        new Promise((resolve) => setTimeout(resolve, MIN_ANALYSIS_MS)),
      ]);

      if (result.data) {
        openResult(result.data.id);
        return;
      }

      // A spent allowance is not a failure to explain on the form — it is exactly the moment to
      // offer the upgrade, so it goes straight to the paywall.
      if (result.error?.code === ApiErrorCode.DIAGNOSIS_LIMIT_REACHED) {
        setStack(StackRoute.PAYWALL);
        return;
      }

      setDiagnosisError(result.error ?? { code: ApiErrorCode.AI_UNAVAILABLE, message: 'Diagnosis failed.' });
      setStack(StackRoute.DIAGNOSE_FORM);
    },
    [formCategory, draftSpecies, draftSymptoms, submit, openResult]
  );

  const openNotifications = useCallback(() => setStack(StackRoute.NOTIFICATIONS), []);
  const openProfile = useCallback(() => setStack(StackRoute.PROFILE), []);
  const openPaywall = useCallback(() => setStack(StackRoute.PAYWALL), []);
  const openReminders = useCallback(() => setStack(StackRoute.REMINDERS), []);

  const openNotificationDetail = useCallback((id: string) => {
    setNotificationId(id);
    setStack(StackRoute.NOTIFICATION_DETAIL);
  }, []);

  /** Null opens the form blank for a new reminder; a reminder opens it for editing. */
  const openReminderForm = useCallback((reminder: Reminder | null) => {
    setEditingReminder(reminder);
    setStack(StackRoute.REMINDER_FORM);
  }, []);
  const backToTabs = useCallback(() => setStack(StackRoute.TABS), []);

  const goToTab = useCallback((next: TabRoute) => {
    setStack(StackRoute.TABS);
    setTab(next);
  }, []);

  const startNewChat = useCallback(() => {
    setChatConversation({ id: `chat-${Date.now()}`, diagnosisId: null });
    setStack(StackRoute.CHAT_THREAD);
    setTab(TabRoute.CHAT);
  }, []);

  const openConversation = useCallback((conversation: Conversation) => {
    setChatConversation({ id: conversation.id, diagnosisId: conversation.diagnosisId });
    setStack(StackRoute.CHAT_THREAD);
    setTab(TabRoute.CHAT);
  }, []);

  /** Open the chat thread about a specific diagnosis (keyed by the diagnosis id). */
  const openChatFor = useCallback((id: string) => {
    setChatConversation({ id, diagnosisId: id });
    setStack(StackRoute.CHAT_THREAD);
    setTab(TabRoute.CHAT);
  }, []);

  /** Back from a chat thread returns to the Ask-AI list. */
  const chatBack = useCallback(() => {
    setStack(StackRoute.TABS);
    setTab(TabRoute.CHAT);
  }, []);

  if (!isAuthenticated) {
    return <AuthFlow />;
  }

  if (needsProfileSetup) {
    return <SetupFlow />;
  }

  const renderTab = (): React.ReactNode => {
    switch (tab) {
      case TabRoute.HOME:
        return (
          <HomeScreen
            onStartDiagnosis={startDiagnosis}
            onOpenProfile={openProfile}
            onOpenNotifications={openNotifications}
            onOpenChat={() => goToTab(TabRoute.CHAT)}
            onSeeAllHistory={() => goToTab(TabRoute.HISTORY)}
            onOpenRecent={openResult}
            onUpgrade={openPaywall}
            onOpenReminders={openReminders}
          />
        );
      case TabRoute.HISTORY:
        return <HistoryScreen onOpen={openResult} onStartDiagnosis={() => startDiagnosis()} />;
      case TabRoute.CHAT:
        return <ChatHistoryScreen onOpen={openConversation} onNewChat={startNewChat} />;
      case TabRoute.SETTINGS:
        return (
          <SettingsScreen
            onOpenProfile={openProfile}
            onOpenNotifications={openNotifications}
            onOpenReminders={openReminders}
          />
        );
    }
  };

  const renderBody = (): React.ReactNode => {
    if (stack === StackRoute.DIAGNOSE_FORM) {
      return (
        <DiagnoseFormScreen
          category={formCategory}
          onCategoryChange={setFormCategory}
          species={draftSpecies}
          onSpeciesChange={setDraftSpecies}
          symptoms={draftSymptoms}
          onSymptomsChange={setDraftSymptoms}
          onScan={() => setStack(StackRoute.CAMERA)}
          onPhotoReady={scanAndDiagnose}
          diagnosisError={diagnosisError}
          onBack={backToTabs}
        />
      );
    }
    if (stack === StackRoute.CAMERA) {
      return (
        <CameraScreen
          categoryLabel={formCategory ? translate(language, CATEGORY_META[formCategory].labelKey) : undefined}
          onScan={scanAndDiagnose}
          onClose={() => setStack(StackRoute.DIAGNOSE_FORM)}
        />
      );
    }
    if (stack === StackRoute.ANALYSING) {
      return (
        <Screen scroll={false}>
          <AnalysingView language={language} imageUri={analysingUri ?? undefined} />
        </Screen>
      );
    }
    if (stack === StackRoute.DIAGNOSIS_RESULT && diagnosisId !== null) {
      return <DiagnosisResultScreen diagnosisId={diagnosisId} onAskAi={openChatFor} onBack={backToTabs} />;
    }
    if (stack === StackRoute.NOTIFICATIONS) {
      return (
        <NotificationsScreen
          onBack={backToTabs}
          onOpen={openNotificationDetail}
          onOpenReminders={openReminders}
        />
      );
    }
    if (stack === StackRoute.NOTIFICATION_DETAIL && notificationId !== null) {
      return (
        <NotificationDetailScreen
          notificationId={notificationId}
          onBack={openNotifications}
          onOpenDiagnosis={openResult}
          // Reading clears the badge, so pull the count again rather than guessing at it.
          onRead={() => void refreshNotifications()}
        />
      );
    }
    if (stack === StackRoute.REMINDERS) {
      return (
        <RemindersScreen
          onBack={backToTabs}
          onCreate={() => openReminderForm(null)}
          onEdit={openReminderForm}
        />
      );
    }
    if (stack === StackRoute.REMINDER_FORM) {
      return (
        <ReminderFormScreen
          reminder={editingReminder}
          onBack={openReminders}
          onSaved={openReminders}
        />
      );
    }
    if (stack === StackRoute.PROFILE) {
      return <ProfileScreen onUpgrade={() => setStack(StackRoute.PAYWALL)} onBack={backToTabs} />;
    }
    if (stack === StackRoute.PAYWALL) {
      return (
        <PaywallScreen
          onBack={backToTabs}
          onUpgraded={() => {
            // The server has already granted the tier; mirror it so gated UI unlocks immediately.
            setTier(AccessTier.PREMIUM);
            backToTabs();
          }}
        />
      );
    }
    if (stack === StackRoute.CHAT_THREAD && chatConversation !== null) {
      return (
        <ChatScreen
          conversationId={chatConversation.id}
          diagnosisId={chatConversation.diagnosisId ?? undefined}
          onUpgrade={openPaywall}
          onBack={chatBack}
        />
      );
    }
    return renderTab();
  };

  const immersive = stack === StackRoute.CAMERA || stack === StackRoute.ANALYSING;

  return (
    <View style={styles.root}>
      {isOffline ? <OfflineBanner language={language} /> : null}
      <View style={styles.body}>{renderBody()}</View>
      {/* Scanner and analysing are immersive — no tab bar. On other stack pages no tab is active. */}
      {!immersive ? (
        <BottomNav
          active={stack === StackRoute.TABS ? tab : null}
          diagnoseActive={stack === StackRoute.DIAGNOSE_FORM}
          onChange={goToTab}
          onDiagnose={() => startDiagnosis()}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface.backgroundApp },
  body: { flex: 1 },
});
