import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AppState, Linking } from 'react-native';
import type {
  AppPreferences,
  ConfirmedPortion,
  MealSlotId,
} from '../types/diet';
import { getKolkataDateKey } from '../utils/kolkataTime';
import {
  expoNotificationsDriver,
  getExactAlarmStatusAsync,
  requestExactAlarmPermissionAsync,
} from '../services/expoNotificationsDriver';
import {
  type NotificationPermissionState,
  sendTestNotificationForSlot,
  syncAllMealReminders,
  syncSlotReminder,
} from '../services/notifications';
import {
  createDefaultPreferences,
  loadPreferences,
  savePreferences,
} from '../services/storage';

interface AppContextValue {
  ready: boolean;
  prefs: AppPreferences;
  todayKey: string;
  permission: NotificationPermissionState;
  exactAlarmStatus: 'granted' | 'denied';
  scheduledCount: number;
  refreshPermissionsAndSchedule: () => Promise<void>;
  requestNotificationPermission: () => Promise<NotificationPermissionState>;
  requestExactAlarmPermission: () => Promise<'granted' | 'denied'>;
  openDeviceNotificationSettings: () => Promise<void>;
  completeOnboarding: (enableReminders: boolean) => Promise<void>;
  selectMealChoice: (slotId: MealSlotId, choiceId: string, summaryText: string) => Promise<void>;
  markMealEaten: (slotId: MealSlotId, choiceId: string, summaryText: string) => Promise<void>;
  toggleFavorite: (id: string) => Promise<void>;
  toggleHiddenChoice: (id: string) => Promise<void>;
  toggleApprovedSuggestion: (id: string) => Promise<void>;
  saveConfirmedPortion: (portion: ConfirmedPortion) => Promise<void>;
  removeConfirmedPortion: (dishId: string) => Promise<void>;
  toggleLunchExtra: (extraId: string) => Promise<void>;
  updateReminderTime: (slotId: MealSlotId, hour: number, minute: number) => Promise<void>;
  toggleReminderEnabled: (slotId: MealSlotId, enabled: boolean) => Promise<void>;
  sendTestNotification: (
    slotId: MealSlotId
  ) => Promise<{ title: string; body: string; identifier: string }>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [prefs, setPrefs] = useState<AppPreferences>(createDefaultPreferences);
  const [todayKey, setTodayKey] = useState<string>(() => getKolkataDateKey());
  const [permission, setPermission] = useState<NotificationPermissionState>({
    status: 'undetermined',
    canAskAgain: true,
  });
  const [exactAlarmStatus, setExactAlarmStatus] = useState<'granted' | 'denied'>('granted');
  const [scheduledCount, setScheduledCount] = useState(0);

  const prefsRef = useRef<AppPreferences>(prefs);
  useEffect(() => {
    prefsRef.current = prefs;
  }, [prefs]);

  const persistAndSync = useCallback(
    async (
      nextPrefs: AppPreferences,
      options: { syncAll?: boolean; syncSlot?: MealSlotId } = {}
    ) => {
      prefsRef.current = nextPrefs;
      setPrefs(nextPrefs);
      await savePreferences(nextPrefs);

      const perm = await expoNotificationsDriver.getPermissionsAsync();
      setPermission(perm);

      if (perm.status !== 'granted') {
        setScheduledCount(0);
        return;
      }

      if (options.syncSlot) {
        const updatedReminder = await syncSlotReminder(
          options.syncSlot,
          nextPrefs,
          expoNotificationsDriver
        );
        const withNotificationId: AppPreferences = {
          ...nextPrefs,
          reminders: {
            ...nextPrefs.reminders,
            [options.syncSlot]: updatedReminder,
          },
        };
        prefsRef.current = withNotificationId;
        setPrefs(withNotificationId);
        await savePreferences(withNotificationId);

        const all = await expoNotificationsDriver.getAllScheduledNotificationsAsync();
        setScheduledCount(all.filter((n) => !n.content.data?.isTest).length);
      } else if (options.syncAll) {
        const result = await syncAllMealReminders(nextPrefs, expoNotificationsDriver);
        const withNotificationIds: AppPreferences = {
          ...nextPrefs,
          reminders: result.reminders,
        };
        prefsRef.current = withNotificationIds;
        setPrefs(withNotificationIds);
        await savePreferences(withNotificationIds);
        setScheduledCount(result.scheduledCount);
      }
    },
    []
  );

  const refreshPermissionsAndSchedule = useCallback(async () => {
    setTodayKey(getKolkataDateKey());
    const perm = await expoNotificationsDriver.getPermissionsAsync();
    setPermission(perm);
    const exact = await getExactAlarmStatusAsync();
    setExactAlarmStatus(exact);

    if (perm.status === 'granted' && prefsRef.current.onboardingCompleted) {
      const result = await syncAllMealReminders(prefsRef.current, expoNotificationsDriver);
      const updated: AppPreferences = {
        ...prefsRef.current,
        reminders: result.reminders,
      };
      prefsRef.current = updated;
      setPrefs(updated);
      await savePreferences(updated);
      setScheduledCount(result.scheduledCount);
    } else if (perm.status === 'granted') {
      const all = await expoNotificationsDriver.getAllScheduledNotificationsAsync();
      setScheduledCount(all.filter((n) => !n.content.data?.isTest).length);
    } else {
      setScheduledCount(0);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const loaded = await loadPreferences();
      if (!mounted) return;
      prefsRef.current = loaded;
      setPrefs(loaded);
      setTodayKey(getKolkataDateKey());

      const perm = await expoNotificationsDriver.getPermissionsAsync();
      if (!mounted) return;
      setPermission(perm);

      const exact = await getExactAlarmStatusAsync();
      if (!mounted) return;
      setExactAlarmStatus(exact);

      if (perm.status === 'granted' && loaded.onboardingCompleted) {
        const result = await syncAllMealReminders(loaded, expoNotificationsDriver);
        if (!mounted) return;
        const synced: AppPreferences = {
          ...loaded,
          reminders: result.reminders,
        };
        prefsRef.current = synced;
        setPrefs(synced);
        await savePreferences(synced);
        setScheduledCount(result.scheduledCount);
      }

      setReady(true);
    })();

    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        void refreshPermissionsAndSchedule();
      }
    });

    return () => {
      mounted = false;
      sub.remove();
    };
  }, [refreshPermissionsAndSchedule]);

  const requestNotificationPermission = useCallback(async () => {
    const res = await expoNotificationsDriver.requestPermissionsAsync();
    setPermission(res);
    if (res.status === 'granted') {
      const result = await syncAllMealReminders(prefsRef.current, expoNotificationsDriver);
      const updated: AppPreferences = {
        ...prefsRef.current,
        reminders: result.reminders,
      };
      prefsRef.current = updated;
      setPrefs(updated);
      await savePreferences(updated);
      setScheduledCount(result.scheduledCount);
    }
    return res;
  }, []);

  const requestExactAlarmPermission = useCallback(async () => {
    const status = await requestExactAlarmPermissionAsync();
    setExactAlarmStatus(status);
    return status;
  }, []);

  const openDeviceNotificationSettings = useCallback(async () => {
    await Linking.openSettings();
  }, []);

  const completeOnboarding = useCallback(
    async (enableReminders: boolean) => {
      let currentPerm = await expoNotificationsDriver.getPermissionsAsync();
      if (enableReminders && currentPerm.status !== 'granted') {
        currentPerm = await expoNotificationsDriver.requestPermissionsAsync();
      }
      setPermission(currentPerm);

      const next: AppPreferences = {
        ...prefsRef.current,
        onboardingCompleted: true,
      };
      await persistAndSync(next, { syncAll: enableReminders && currentPerm.status === 'granted' });
    },
    [persistAndSync]
  );

  const selectMealChoice = useCallback(
    async (slotId: MealSlotId, choiceId: string, summaryText: string) => {
      const dateKey = getKolkataDateKey();
      setTodayKey(dateKey);
      const existingDay = prefsRef.current.historyByDate[dateKey] ?? {};
      const next: AppPreferences = {
        ...prefsRef.current,
        historyByDate: {
          ...prefsRef.current.historyByDate,
          [dateKey]: {
            ...existingDay,
            [slotId]: {
              choiceId,
              summaryText,
              selectedAt: new Date().toISOString(),
              eaten: false,
            },
          },
        },
      };
      // If breakfast was selected, refresh dinner notification preview so it avoids repeating today's breakfast
      await persistAndSync(next, {
        syncSlot: slotId === 'breakfast' ? 'dinner' : undefined,
      });
    },
    [persistAndSync]
  );

  const markMealEaten = useCallback(
    async (slotId: MealSlotId, choiceId: string, summaryText: string) => {
      const dateKey = getKolkataDateKey();
      setTodayKey(dateKey);
      const existingDay = prefsRef.current.historyByDate[dateKey] ?? {};
      const nowIso = new Date().toISOString();
      const next: AppPreferences = {
        ...prefsRef.current,
        historyByDate: {
          ...prefsRef.current.historyByDate,
          [dateKey]: {
            ...existingDay,
            [slotId]: {
              choiceId,
              summaryText,
              selectedAt: existingDay[slotId]?.selectedAt ?? nowIso,
              eaten: true,
              eatenAt: nowIso,
            },
          },
        },
      };
      await persistAndSync(next, {
        syncSlot: slotId === 'breakfast' ? 'dinner' : undefined,
      });
    },
    [persistAndSync]
  );

  const toggleFavorite = useCallback(
    async (id: string) => {
      const exists = prefsRef.current.favorites.includes(id);
      const favorites = exists
        ? prefsRef.current.favorites.filter((item) => item !== id)
        : [...prefsRef.current.favorites, id];
      await persistAndSync({ ...prefsRef.current, favorites }, { syncAll: true });
    },
    [persistAndSync]
  );

  const toggleHiddenChoice = useCallback(
    async (id: string) => {
      const exists = prefsRef.current.hiddenChoices.includes(id);
      const hiddenChoices = exists
        ? prefsRef.current.hiddenChoices.filter((item) => item !== id)
        : [...prefsRef.current.hiddenChoices, id];
      await persistAndSync({ ...prefsRef.current, hiddenChoices }, { syncAll: true });
    },
    [persistAndSync]
  );

  const toggleApprovedSuggestion = useCallback(
    async (id: string) => {
      const exists = prefsRef.current.approvedSuggestions.includes(id);
      const approvedSuggestions = exists
        ? prefsRef.current.approvedSuggestions.filter((item) => item !== id)
        : [...prefsRef.current.approvedSuggestions, id];
      await persistAndSync({ ...prefsRef.current, approvedSuggestions }, { syncSlot: 'lunch' });
    },
    [persistAndSync]
  );

  const saveConfirmedPortion = useCallback(
    async (portion: ConfirmedPortion) => {
      const next: AppPreferences = {
        ...prefsRef.current,
        confirmedPortions: {
          ...prefsRef.current.confirmedPortions,
          [portion.dishId]: portion,
        },
      };
      await persistAndSync(next, { syncAll: true });
    },
    [persistAndSync]
  );

  const removeConfirmedPortion = useCallback(
    async (dishId: string) => {
      const updated = { ...prefsRef.current.confirmedPortions };
      delete updated[dishId];
      await persistAndSync(
        {
          ...prefsRef.current,
          confirmedPortions: updated,
        },
        { syncAll: true }
      );
    },
    [persistAndSync]
  );

  const toggleLunchExtra = useCallback(
    async (extraId: string) => {
      const dateKey = getKolkataDateKey();
      const current = prefsRef.current.lunchExtrasByDate[dateKey] ?? [];
      const nextExtras = current.includes(extraId)
        ? current.filter((x) => x !== extraId)
        : [...current, extraId];
      const next: AppPreferences = {
        ...prefsRef.current,
        lunchExtrasByDate: {
          ...prefsRef.current.lunchExtrasByDate,
          [dateKey]: nextExtras,
        },
      };
      await persistAndSync(next);
    },
    [persistAndSync]
  );

  const updateReminderTime = useCallback(
    async (slotId: MealSlotId, hour: number, minute: number) => {
      const next: AppPreferences = {
        ...prefsRef.current,
        reminders: {
          ...prefsRef.current.reminders,
          [slotId]: {
            ...prefsRef.current.reminders[slotId],
            hour,
            minute,
          },
        },
      };
      await persistAndSync(next, { syncSlot: slotId });
    },
    [persistAndSync]
  );

  const toggleReminderEnabled = useCallback(
    async (slotId: MealSlotId, enabled: boolean) => {
      const next: AppPreferences = {
        ...prefsRef.current,
        reminders: {
          ...prefsRef.current.reminders,
          [slotId]: {
            ...prefsRef.current.reminders[slotId],
            enabled,
          },
        },
      };
      await persistAndSync(next, { syncSlot: slotId });
    },
    [persistAndSync]
  );

  const sendTestNotification = useCallback(async (slotId: MealSlotId) => {
    let perm = await expoNotificationsDriver.getPermissionsAsync();
    if (perm.status !== 'granted') {
      perm = await expoNotificationsDriver.requestPermissionsAsync();
      setPermission(perm);
    }
    if (perm.status !== 'granted') {
      throw new Error('Notification permission nahi mili hai. Pehle permission allow karein.');
    }
    return sendTestNotificationForSlot(slotId, prefsRef.current, expoNotificationsDriver);
  }, []);

  return (
    <AppContext.Provider
      value={{
        ready,
        prefs,
        todayKey,
        permission,
        exactAlarmStatus,
        scheduledCount,
        refreshPermissionsAndSchedule,
        requestNotificationPermission,
        requestExactAlarmPermission,
        openDeviceNotificationSettings,
        completeOnboarding,
        selectMealChoice,
        markMealEaten,
        toggleFavorite,
        toggleHiddenChoice,
        toggleApprovedSuggestion,
        saveConfirmedPortion,
        removeConfirmedPortion,
        toggleLunchExtra,
        updateReminderTime,
        toggleReminderEnabled,
        sendTestNotification,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
