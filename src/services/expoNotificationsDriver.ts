import {
  AndroidImportance,
  AndroidNotificationPriority,
  SchedulableTriggerInputTypes,
  cancelScheduledNotificationAsync,
  getAllScheduledNotificationsAsync,
  getExactAlarmPermissionsAsync,
  getPermissionsAsync,
  requestExactAlarmPermissionsAsync,
  requestPermissionsAsync,
  scheduleNotificationAsync,
  setNotificationChannelAsync,
  setNotificationHandler,
  type PermissionStatus,
} from 'expo-notifications';
import { Platform } from 'react-native';
import {
  MEAL_CHANNEL_ID,
  type NotificationPermissionState,
  type NotificationsDriver,
  type PermissionStatusValue,
  type ScheduledRequestRecord,
} from './notifications';

function mapStatus(rawStatus: PermissionStatus): PermissionStatusValue {
  if (rawStatus === 'granted') return 'granted';
  if (rawStatus === 'denied') return 'denied';
  return 'undetermined';
}

export function configureForegroundNotificationHandler(): void {
  setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
      priority: AndroidNotificationPriority.HIGH,
    }),
  });
}

export const expoNotificationsDriver: NotificationsDriver = {
  async getPermissionsAsync(): Promise<NotificationPermissionState> {
    const res = await getPermissionsAsync();
    return {
      status: mapStatus(res.status),
      canAskAgain: res.canAskAgain,
    };
  },

  async requestPermissionsAsync(): Promise<NotificationPermissionState> {
    const res = await requestPermissionsAsync();
    return {
      status: mapStatus(res.status),
      canAskAgain: res.canAskAgain,
    };
  },

  async ensureAndroidChannelAsync(): Promise<void> {
    if (Platform.OS !== 'android') return;
    await setNotificationChannelAsync(MEAL_CHANNEL_ID, {
      name: 'Meal Reminders (Aaj Kya Khaun?)',
      description: 'Daily vegetarian low-fat diet meal reminders with portions',
      importance: AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 200, 250],
      lightColor: '#1B6B46',
      sound: 'default',
      enableLights: true,
      enableVibrate: true,
    });
  },

  async getAllScheduledNotificationsAsync(): Promise<ScheduledRequestRecord[]> {
    const list = await getAllScheduledNotificationsAsync();
    return list.map((item) => ({
      identifier: item.identifier,
      content: {
        title: item.content.title,
        body: item.content.body,
        data: item.content.data as Record<string, unknown> | undefined,
      },
    }));
  },

  async cancelScheduledNotificationAsync(identifier: string): Promise<void> {
    await cancelScheduledNotificationAsync(identifier);
  },

  async scheduleDailyNotificationAsync({
    identifier,
    title,
    body,
    data,
    hour,
    minute,
    channelId,
  }): Promise<string> {
    return scheduleNotificationAsync({
      identifier,
      content: {
        title,
        body,
        sound: 'default',
        priority: AndroidNotificationPriority.HIGH,
        data,
      },
      trigger: {
        type: SchedulableTriggerInputTypes.DAILY,
        channelId,
        hour,
        minute,
        delivery: 'bestEffort',
      },
    });
  },

  async scheduleImmediateNotificationAsync({
    identifier,
    title,
    body,
    data,
    channelId,
  }): Promise<string> {
    return scheduleNotificationAsync({
      identifier,
      content: {
        title,
        body,
        sound: 'default',
        priority: AndroidNotificationPriority.HIGH,
        data,
      },
      trigger: Platform.OS === 'android' ? { channelId } : null,
    });
  },
};

export async function getExactAlarmStatusAsync(): Promise<'granted' | 'denied'> {
  if (Platform.OS !== 'android') return 'granted';
  try {
    const res = await getExactAlarmPermissionsAsync();
    return res.granted ? 'granted' : 'denied';
  } catch {
    return 'granted';
  }
}

export async function requestExactAlarmPermissionAsync(): Promise<'granted' | 'denied'> {
  if (Platform.OS !== 'android') return 'granted';
  try {
    const res = await requestExactAlarmPermissionsAsync();
    return res.granted ? 'granted' : 'denied';
  } catch {
    return 'denied';
  }
}
