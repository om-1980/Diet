export type MealSlotId =
  | 'morning'
  | 'breakfast'
  | 'mid_morning'
  | 'lunch'
  | 'evening_snack'
  | 'dinner'
  | 'bedtime';

export type FoodSource = 'chart' | 'suggested' | 'user_confirmed';

export type RegionTag = 'north_indian' | 'south_indian' | 'neutral';

export type GroupingRule = 'eat_together' | 'choose_one' | 'single_item';

export interface MealComponentItem {
  id: string;
  name: string;
  quantity: string;
  note?: string;
}

export interface MealChoice {
  id: string;
  /** Slots where this choice belongs (e.g. breakfast & dinner share a pool) */
  slots: MealSlotId[];
  title: string;
  shortPreview: string;
  region: RegionTag;
  source: FoodSource;
  grouping: GroupingRule;
  items: MealComponentItem[];
  /** Optional "Choose one" sub-options within this complete meal card (e.g. Idli OR Upma + sides) */
  subChoices?: {
    label: string;
    rule: 'choose_one';
    options: MealComponentItem[];
  }[];
  /** Optional extra note shown on card */
  tip?: string;
}

export interface UnconfirmedDish {
  id: string;
  name: string;
  region: RegionTag;
  reason: string;
  defaultUnit: string;
  suggestedSidesPlaceholder: string;
}

export interface ConfirmedPortion {
  dishId: string;
  quantity: string;
  unit: string;
  sides?: string;
  confirmedAt: string;
}

export interface MidMorningOption {
  id: string;
  name: string;
  quantity: string;
  category: 'drink' | 'snack';
  source: FoodSource;
  region: RegionTag;
}

export interface LunchPartOption {
  id: string;
  name: string;
  quantity: string;
  category: 'grain' | 'dal' | 'sabzi' | 'extra';
  source: FoodSource;
  region: RegionTag;
  requiresReview?: boolean;
}

export interface MealSlotMeta {
  id: MealSlotId;
  title: string;
  hinglishLabel: string;
  defaultHour: number;
  defaultMinute: number;
  isSingleOptionOnly: boolean;
  helperText: string;
}

export interface ReminderConfig {
  slotId: MealSlotId;
  enabled: boolean;
  /** Always stored in Asia/Kolkata (IST) 24-hour clock */
  hour: number;
  minute: number;
  notificationId?: string;
}

export interface MealSelectionRecord {
  choiceId: string;
  summaryText: string;
  selectedAt: string;
  eaten: boolean;
  eatenAt?: string;
}

export type DailyMealsMap = Partial<Record<MealSlotId, MealSelectionRecord>>;

export interface AppPreferences {
  onboardingCompleted: boolean;
  favorites: string[];
  hiddenChoices: string[];
  approvedSuggestions: string[];
  confirmedPortions: Record<string, ConfirmedPortion>;
  reminders: Record<MealSlotId, ReminderConfig>;
  /** Keyed by YYYY-MM-DD in Asia/Kolkata */
  historyByDate: Record<string, DailyMealsMap>;
  /** Extra lunch sides ticked for a given YYYY-MM-DD */
  lunchExtrasByDate: Record<string, string[]>;
}
