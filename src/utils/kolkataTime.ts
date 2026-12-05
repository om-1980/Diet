import { MEAL_SLOTS, MEAL_SLOTS_ORDER } from '../data/dietChart';
import type { DailyMealsMap, MealSlotId, ReminderConfig } from '../types/diet';

/** Asia/Kolkata is fixed at UTC+05:30 with no daylight saving changes. */
export const IST_OFFSET_MINUTES = 330;

export interface KolkataTimeParts {
  year: number;
  month: number; // 1-12
  day: number; // 1-31
  hour: number; // 0-23
  minute: number; // 0-59
  dateKey: string; // YYYY-MM-DD
  minutesSinceMidnight: number;
}

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

export function getKolkataTimeParts(now: Date = new Date()): KolkataTimeParts {
  const istMillis = now.getTime() + IST_OFFSET_MINUTES * 60_000;
  const istDate = new Date(istMillis);
  const year = istDate.getUTCFullYear();
  const month = istDate.getUTCMonth() + 1;
  const day = istDate.getUTCDate();
  const hour = istDate.getUTCHours();
  const minute = istDate.getUTCMinutes();

  return {
    year,
    month,
    day,
    hour,
    minute,
    dateKey: `${year}-${pad2(month)}-${pad2(day)}`,
    minutesSinceMidnight: hour * 60 + minute,
  };
}

export function getKolkataDateKey(now: Date = new Date()): string {
  return getKolkataTimeParts(now).dateKey;
}

export function getYesterdayKolkataDateKey(now: Date = new Date()): string {
  const yesterday = new Date(now.getTime() - 24 * 60 * 60_000);
  return getKolkataDateKey(yesterday);
}

/** Deterministic integer day number in Asia/Kolkata for daily rotation. */
export function getKolkataDayNumber(dateKey: string): number {
  const [y, m, d] = dateKey.split('-').map(Number);
  if (!y || !m || !d) return 0;
  return Math.floor(Date.UTC(y, m - 1, d) / 86_400_000);
}

export function formatTime12h(hour: number, minute: number): string {
  const normalizedHour = ((hour % 24) + 24) % 24;
  const period = normalizedHour >= 12 ? 'PM' : 'AM';
  const hour12 = normalizedHour % 12 === 0 ? 12 : normalizedHour % 12;
  return `${hour12}:${pad2(minute)} ${period}`;
}

/**
 * Converts a wall-clock time in Asia/Kolkata (IST) to the device's local hour & minute
 * so local daily notification triggers fire at the intended IST time even if device TZ differs.
 */
export function kolkataTimeToDeviceLocalTime(
  istHour: number,
  istMinute: number,
  referenceDate: Date = new Date()
): { hour: number; minute: number } {
  const deviceOffsetMinutes = -referenceDate.getTimezoneOffset();
  const diffMinutes = deviceOffsetMinutes - IST_OFFSET_MINUTES;
  const totalLocalMinutes = (((istHour * 60 + istMinute + diffMinutes) % 1440) + 1440) % 1440;
  return {
    hour: Math.floor(totalLocalMinutes / 60),
    minute: totalLocalMinutes % 60,
  };
}

export interface NextMealResult {
  slotId: MealSlotId;
  hour: number;
  minute: number;
  isTomorrow: boolean;
  isRightNowWindow: boolean;
}

/**
 * Determines the next upcoming meal slot in Asia/Kolkata time.
 * Includes a 20-minute grace window after a slot's scheduled time if not yet eaten.
 */
export function getNextMealSlot(
  reminders: Record<MealSlotId, ReminderConfig>,
  todayHistory: DailyMealsMap = {},
  now: Date = new Date()
): NextMealResult {
  const { minutesSinceMidnight } = getKolkataTimeParts(now);

  const sortedSlots = [...MEAL_SLOTS_ORDER]
    .map((slotId) => {
      const cfg = reminders[slotId];
      const hour = cfg?.hour ?? MEAL_SLOTS[slotId].defaultHour;
      const minute = cfg?.minute ?? MEAL_SLOTS[slotId].defaultMinute;
      return {
        slotId,
        hour,
        minute,
        minutes: hour * 60 + minute,
      };
    })
    .sort((a, b) => a.minutes - b.minutes);

  for (const slot of sortedSlots) {
    const eaten = Boolean(todayHistory[slot.slotId]?.eaten);
    if (!eaten && slot.minutes >= minutesSinceMidnight - 20) {
      return {
        slotId: slot.slotId,
        hour: slot.hour,
        minute: slot.minute,
        isTomorrow: false,
        isRightNowWindow: slot.minutes <= minutesSinceMidnight + 30,
      };
    }
  }

  const first = sortedSlots[0];
  return {
    slotId: first.slotId,
    hour: first.hour,
    minute: first.minute,
    isTomorrow: true,
    isRightNowWindow: false,
  };
}
