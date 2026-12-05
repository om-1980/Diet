import { MEAL_SLOTS_ORDER } from '../data/dietChart';
import type { AppPreferences, MealSlotId, ReminderConfig } from '../types/diet';
import {
  formatTime12h,
  getKolkataDateKey,
  kolkataTimeToDeviceLocalTime,
} from '../utils/kolkataTime';
import { buildMealNotificationContent } from '../utils/mealPlanner';

export const MEAL_CHANNEL_ID = 'meal-reminders';

export type PermissionStatusValue = 'granted' | 'denied' | 'undetermined';

export interface NotificationPermissionState {
  status: PermissionStatusValue;
  canAskAgain: boolean;
}

export interface ScheduledRequestRecord {
  identifier: string;
  content: {
    title?: string | null;
    body?: string | null;
    data?: Record<string, unknown>;
  };
}

export interface NotificationsDriver {
  getPermissionsAsync(): Promise<NotificationPermissionState>;
  requestPermissionsAsync(): Promise<NotificationPermissionState>;
  ensureAndroidChannelAsync(): Promise<void>;
  getAllScheduledNotificationsAsync(): Promise<ScheduledRequestRecord[]>;
  cancelScheduledNotificationAsync(identifier: string): Promise<void>;
  scheduleDailyNotificationAsync(params: {
    identifier: string;
    title: string;
    body: string;
    data: Record<string, unknown>;
    hour: number;
    minute: number;
    channelId: string;
  }): Promise<string>;
  scheduleImmediateNotificationAsync(params: {
    identifier: string;
    title: string;
    body: string;
    data: Record<string, unknown>;
    channelId: string;
  }): Promise<string>;
}

export function getSlotNotificationIdentifier(slotId: MealSlotId): string {
  return `meal-slot-${slotId}`;
}

export function isValidMealSlotId(value: unknown): value is MealSlotId {
  return typeof value === 'string' && (MEAL_SLOTS_ORDER as string[]).includes(value);
}

/**
 * Extracts target meal slot from any notification response (foreground tap, background tap,
 * cold-start getLastNotificationResponseAsync, or tapping an older notification later).
 */
export function extractSlotIdFromNotificationData(
  data: Record<string, unknown> | undefined | null
): MealSlotId | null {
  if (!data) return null;
  if (isValidMealSlotId(data.slotId)) {
    return data.slotId;
  }
  if (typeof data.url === 'string') {
    const match = data.url.match(/^\/?meal\/([a-z_]+)$/);
    if (match && isValidMealSlotId(match[1])) {
      return match[1];
    }
  }
  return null;
}

async function cancelExistingForSlot(
  slotId: MealSlotId,
  existingNotificationId: string | undefined,
  driver: NotificationsDriver
): Promise<void> {
  const canonicalId = getSlotNotificationIdentifier(slotId);
  const idsToCancel = new Set<string>([canonicalId]);
  if (existingNotificationId) {
    idsToCancel.add(existingNotificationId);
  }

  const scheduled = await driver.getAllScheduledNotificationsAsync();
  for (const item of scheduled) {
    const itemSlot = item.content?.data?.slotId;
    const isTest = Boolean(item.content?.data?.isTest);
    if (!isTest && (item.identifier === canonicalId || itemSlot === slotId)) {
      idsToCancel.add(item.identifier);
    }
  }

  for (const id of idsToCancel) {
    try {
      await driver.cancelScheduledNotificationAsync(id);
    } catch {
      // Safe no-op if already cancelled or expired
    }
  }
}

/**
 * Replaces the scheduled notification for a single meal slot without leaving duplicates.
 * Always converts the slot's Asia/Kolkata time into device local hour/minute.
 */
export async function syncSlotReminder(
  slotId: MealSlotId,
  prefs: AppPreferences,
  driver: NotificationsDriver,
  now: Date = new Date()
): Promise<ReminderConfig> {
  const current = prefs.reminders[slotId];
  await cancelExistingForSlot(slotId, current.notificationId, driver);

  if (!current.enabled) {
    return {
      ...current,
      notificationId: undefined,
    };
  }

  await driver.ensureAndroidChannelAsync();

  const dateKey = getKolkataDateKey(now);
  const payload = buildMealNotificationContent(slotId, prefs, dateKey, now);
  const localTime = kolkataTimeToDeviceLocalTime(current.hour, current.minute, now);
  const identifier = getSlotNotificationIdentifier(slotId);

  const scheduledId = await driver.scheduleDailyNotificationAsync({
    identifier,
    title: payload.title,
    body: payload.body,
    data: {
      slotId,
      url: `/meal/${slotId}`,
      primaryChoiceId: payload.primaryChoiceId,
      istTime: formatTime12h(current.hour, current.minute),
    },
    hour: localTime.hour,
    minute: localTime.minute,
    channelId: MEAL_CHANNEL_ID,
  });

  return {
    ...current,
    notificationId: scheduledId,
  };
}

/**
 * Syncs all 7 daily notifications in Asia/Kolkata without duplicates.
 * Also removes any orphaned scheduled notifications from unknown/legacy IDs.
 */
export async function syncAllMealReminders(
  prefs: AppPreferences,
  driver: NotificationsDriver,
  now: Date = new Date()
): Promise<{
  reminders: Record<MealSlotId, ReminderConfig>;
  scheduledCount: number;
}> {
  const permission = await driver.getPermissionsAsync();
  if (permission.status !== 'granted') {
    return {
      reminders: prefs.reminders,
      scheduledCount: 0,
    };
  }

  await driver.ensureAndroidChannelAsync();

  const updatedReminders = { ...prefs.reminders };
  for (const slotId of MEAL_SLOTS_ORDER) {
    updatedReminders[slotId] = await syncSlotReminder(slotId, prefs, driver, now);
  }

  const allScheduled = await driver.getAllScheduledNotificationsAsync();
  const activeSlotScheduledCount = allScheduled.filter(
    (entry) => !entry.content?.data?.isTest && isValidMealSlotId(entry.content?.data?.slotId)
  ).length;

  return {
    reminders: updatedReminders,
    scheduledCount: activeSlotScheduledCount,
  };
}

/**
 * Sends an immediate local test notification for a specific meal slot containing
 * actual food + portion and deep-link payload so tapping opens that exact meal.
 */
export async function sendTestNotificationForSlot(
  slotId: MealSlotId,
  prefs: AppPreferences,
  driver: NotificationsDriver,
  now: Date = new Date()
): Promise<{ title: string; body: string; identifier: string }> {
  await driver.ensureAndroidChannelAsync();
  const dateKey = getKolkataDateKey(now);
  const payload = buildMealNotificationContent(slotId, prefs, dateKey, now);
  const identifier = `test-${slotId}-${Date.now()}`;

  await driver.scheduleImmediateNotificationAsync({
    identifier,
    title: payload.title,
    body: payload.body,
    data: {
      slotId,
      url: `/meal/${slotId}`,
      primaryChoiceId: payload.primaryChoiceId,
      isTest: true,
    },
    channelId: MEAL_CHANNEL_ID,
  });

  return {
    title: payload.title,
    body: payload.body,
    identifier,
  };
}
