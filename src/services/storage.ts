import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createDefaultReminders,
  DEFAULT_APPROVED_SUGGESTIONS,
  MEAL_SLOTS_ORDER,
} from '../data/dietChart';
import type { AppPreferences, MealSlotId, ReminderConfig } from '../types/diet';

const STORAGE_KEY = '@aaj_kya_khaun/preferences_v1';

export function createDefaultPreferences(): AppPreferences {
  return {
    onboardingCompleted: false,
    favorites: [],
    hiddenChoices: [],
    approvedSuggestions: [...DEFAULT_APPROVED_SUGGESTIONS],
    confirmedPortions: {},
    reminders: createDefaultReminders(),
    historyByDate: {},
    lunchExtrasByDate: {},
  };
}

function mergeReminders(
  saved?: Partial<Record<MealSlotId, ReminderConfig>>
): Record<MealSlotId, ReminderConfig> {
  const defaults = createDefaultReminders();
  if (!saved) return defaults;

  const merged = { ...defaults };
  for (const slotId of MEAL_SLOTS_ORDER) {
    const entry = saved[slotId];
    if (entry && typeof entry.hour === 'number' && typeof entry.minute === 'number') {
      merged[slotId] = {
        slotId,
        enabled: typeof entry.enabled === 'boolean' ? entry.enabled : defaults[slotId].enabled,
        hour: entry.hour,
        minute: entry.minute,
        notificationId: entry.notificationId,
      };
    }
  }
  return merged;
}

export async function loadPreferences(): Promise<AppPreferences> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultPreferences();

    const parsed = JSON.parse(raw) as Partial<AppPreferences>;
    const defaults = createDefaultPreferences();

    return {
      onboardingCompleted: Boolean(parsed.onboardingCompleted),
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : defaults.favorites,
      hiddenChoices: Array.isArray(parsed.hiddenChoices) ? parsed.hiddenChoices : defaults.hiddenChoices,
      approvedSuggestions: Array.isArray(parsed.approvedSuggestions)
        ? parsed.approvedSuggestions
        : defaults.approvedSuggestions,
      confirmedPortions:
        parsed.confirmedPortions && typeof parsed.confirmedPortions === 'object'
          ? parsed.confirmedPortions
          : defaults.confirmedPortions,
      reminders: mergeReminders(parsed.reminders),
      historyByDate:
        parsed.historyByDate && typeof parsed.historyByDate === 'object'
          ? parsed.historyByDate
          : defaults.historyByDate,
      lunchExtrasByDate:
        parsed.lunchExtrasByDate && typeof parsed.lunchExtrasByDate === 'object'
          ? parsed.lunchExtrasByDate
          : defaults.lunchExtrasByDate,
    };
  } catch {
    return createDefaultPreferences();
  }
}

export async function savePreferences(prefs: AppPreferences): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
}
