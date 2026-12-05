import {
  MEAL_SLOTS,
  MID_MORNING_DRINKS,
  MID_MORNING_SNACKS,
  STARTER_MEAL_CHOICES,
  UNCONFIRMED_DISHES,
} from '../data/dietChart';
import type {
  AppPreferences,
  ConfirmedPortion,
  MealChoice,
  MealSlotId,
} from '../types/diet';
import { getKolkataDayNumber, getYesterdayKolkataDateKey } from './kolkataTime';

export interface NotificationContentPayload {
  title: string;
  body: string;
  slotId: MealSlotId;
  primaryChoiceId: string;
}

export function buildConfirmedDishChoice(
  dishId: string,
  portion: ConfirmedPortion
): MealChoice | null {
  const dish = UNCONFIRMED_DISHES.find((d) => d.id === dishId);
  if (!dish) return null;

  const qtyText = `${portion.quantity.trim()} ${portion.unit.trim()}`.trim();
  const sidesText = portion.sides?.trim();
  const items = [
    {
      id: `${dish.id}-main`,
      name: dish.name,
      quantity: qtyText,
    },
  ];
  if (sidesText) {
    items.push({
      id: `${dish.id}-sides`,
      name: 'Saath mein side',
      quantity: sidesText,
    });
  }

  const preview = sidesText
    ? `${qtyText} ${dish.name} + ${sidesText}`
    : `${qtyText} ${dish.name}`;

  return {
    id: `confirmed-${dish.id}`,
    slots: ['breakfast', 'dinner'],
    title: dish.name,
    shortPreview: preview,
    region: dish.region,
    source: 'user_confirmed',
    grouping: sidesText ? 'eat_together' : 'single_item',
    items,
  };
}

/**
 * Returns all approved (non-hidden) MealChoices for a given slot.
 * - Excludes unapproved suggested variations.
 * - Includes user-confirmed dishes for Breakfast & Dinner only after portion confirmation.
 * - Preserves North Indian / neutral options first, South Indian options separated or after.
 */
export function getApprovedChoicesForSlot(
  slotId: MealSlotId,
  prefs: Pick<
    AppPreferences,
    'hiddenChoices' | 'approvedSuggestions' | 'confirmedPortions' | 'favorites'
  >
): MealChoice[] {
  const hiddenSet = new Set(prefs.hiddenChoices);
  const approvedSet = new Set(prefs.approvedSuggestions);

  const base = STARTER_MEAL_CHOICES.filter((choice) => {
    if (!choice.slots.includes(slotId)) return false;
    if (hiddenSet.has(choice.id)) return false;
    if (choice.source === 'suggested' && !approvedSet.has(choice.id)) return false;
    return true;
  });

  const confirmed: MealChoice[] = [];
  if (slotId === 'breakfast' || slotId === 'dinner') {
    for (const dish of UNCONFIRMED_DISHES) {
      const portion = prefs.confirmedPortions[dish.id];
      if (!portion || !portion.quantity.trim()) continue;
      const choice = buildConfirmedDishChoice(dish.id, portion);
      if (choice && !hiddenSet.has(choice.id)) {
        confirmed.push(choice);
      }
    }
  }

  return [...base, ...confirmed];
}

function rotateArray<T>(arr: T[], offset: number): T[] {
  if (arr.length <= 1) return [...arr];
  const shift = ((offset % arr.length) + arr.length) % arr.length;
  return [...arr.slice(shift), ...arr.slice(0, shift)];
}

/**
 * Orders approved choices for a slot on a specific date:
 * 1. North Indian / neutral options appear before South Indian ("Aaj South Indian?") options.
 * 2. Rotates daily across approved options so previews vary across days.
 * 3. If user ate an option yesterday in the same slot, moves it down so a different option appears first today.
 * 4. For Dinner, if user chose or ate an option at Breakfast today, moves it down so Dinner suggests a different option first.
 * 5. Favorites get a gentle priority boost when not eaten yesterday / at breakfast today.
 */
export function getOrderedChoicesForSlot(
  slotId: MealSlotId,
  prefs: AppPreferences,
  dateKey: string,
  nowForYesterday: Date = new Date()
): { northAndStandard: MealChoice[]; southIndian: MealChoice[]; allOrdered: MealChoice[] } {
  const approved = getApprovedChoicesForSlot(slotId, prefs);
  const dayNumber = getKolkataDayNumber(dateKey);
  const yesterdayKey = getYesterdayKolkataDateKey(nowForYesterday);

  const yesterdayChoiceId = prefs.historyByDate[yesterdayKey]?.[slotId]?.choiceId;

  const todayBreakfastChoiceId =
    slotId === 'dinner' ? prefs.historyByDate[dateKey]?.breakfast?.choiceId : undefined;

  const favoriteSet = new Set(prefs.favorites);

  const northPool = approved.filter((c) => c.region !== 'south_indian');
  const southPool = approved.filter((c) => c.region === 'south_indian');

  const sortPool = (pool: MealChoice[]): MealChoice[] => {
    if (pool.length <= 1) return [...pool];
    const rotated = rotateArray(pool, dayNumber);
    return [...rotated].sort((a, b) => {
      const aAvoid =
        (yesterdayChoiceId && a.id === yesterdayChoiceId ? 2 : 0) +
        (todayBreakfastChoiceId && a.id === todayBreakfastChoiceId ? 2 : 0);
      const bAvoid =
        (yesterdayChoiceId && b.id === yesterdayChoiceId ? 2 : 0) +
        (todayBreakfastChoiceId && b.id === todayBreakfastChoiceId ? 2 : 0);
      if (aAvoid !== bAvoid) return aAvoid - bAvoid;

      const aFav = favoriteSet.has(a.id) ? 1 : 0;
      const bFav = favoriteSet.has(b.id) ? 1 : 0;
      return bFav - aFav;
    });
  };

  const orderedNorth = sortPool(northPool);
  const orderedSouth = sortPool(southPool);

  return {
    northAndStandard: orderedNorth,
    southIndian: orderedSouth,
    allOrdered: [...orderedNorth, ...orderedSouth],
  };
}

/**
 * Generates rotated Mid-morning drink+snack pairs, respecting hidden items and yesterday's selection.
 */
export function getOrderedMidMorningCombos(
  prefs: AppPreferences,
  dateKey: string,
  nowForYesterday: Date = new Date()
): { id: string; shortPreview: string; drinkId: string; snackId: string }[] {
  const hiddenSet = new Set(prefs.hiddenChoices);
  const drinks = MID_MORNING_DRINKS.filter((d) => !hiddenSet.has(d.id));
  const snacks = MID_MORNING_SNACKS.filter((s) => !hiddenSet.has(s.id));

  const effectiveDrinks = drinks.length > 0 ? drinks : MID_MORNING_DRINKS;
  const effectiveSnacks = snacks.length > 0 ? snacks : MID_MORNING_SNACKS;

  const combos: { id: string; shortPreview: string; drinkId: string; snackId: string }[] = [];
  for (const drink of effectiveDrinks) {
    for (const snack of effectiveSnacks) {
      combos.push({
        id: `mm-combo:${drink.id}+${snack.id}`,
        shortPreview: `${drink.quantity.split(' ')[0]} ${drink.quantity.split(' ')[1]} ${drink.name.toLowerCase()} + ${snack.quantity.replace(' (150 ml)', '')} ${snack.name.toLowerCase()}`,
        drinkId: drink.id,
        snackId: snack.id,
      });
    }
  }

  const dayNumber = getKolkataDayNumber(dateKey);
  const rotated = rotateArray(combos, dayNumber);
  const yesterdayKey = getYesterdayKolkataDateKey(nowForYesterday);
  const yesterdayId = prefs.historyByDate[yesterdayKey]?.mid_morning?.choiceId;

  if (!yesterdayId) return rotated;
  return [...rotated].sort((a, b) => (a.id === yesterdayId ? 1 : 0) - (b.id === yesterdayId ? 1 : 0));
}

function conciseLunchPreview(choice: MealChoice): string {
  if (choice.id === 'lunch-preset-phulka-moong-bhindi') {
    return '2 phulke + 1 cup moong dal';
  }
  if (choice.id === 'lunch-preset-rice-arhar-lauki') {
    return '1 cup chawal + 1 cup arhar dal';
  }
  if (choice.id === 'lunch-preset-combo-masoor-beans') {
    return '1 phulka + ½ cup chawal + 1 cup masoor dal';
  }
  if (choice.id === 'lunch-suggested-rice-rajma-tori') {
    return '1 cup chawal + 1 cup rajma';
  }
  if (choice.id === 'lunch-suggested-phulka-chana-gobhi') {
    return '2 phulke + 1 cup kala chana';
  }
  return choice.shortPreview;
}

/**
 * Builds the notification title & body for a meal slot.
 * Always places the first complete option + exact quantities right at the start of the body
 * so truncated Android notification previews remain immediately useful.
 */
export function buildMealNotificationContent(
  slotId: MealSlotId,
  prefs: AppPreferences,
  dateKey: string,
  nowForYesterday: Date = new Date()
): NotificationContentPayload {
  const slotMeta = MEAL_SLOTS[slotId];
  const title = `${slotMeta.title} · Aaj kya khaoge?`;

  if (slotId === 'mid_morning') {
    const combos = getOrderedMidMorningCombos(prefs, dateKey, nowForYesterday);
    const first = combos[0];
    const second = combos[1];
    const body = second
      ? `${first.shortPreview}, ya ${second.shortPreview}. Mix-and-match options dekhein.`
      : `${first.shortPreview}. Mix-and-match options dekhein.`;
    return {
      title,
      body,
      slotId,
      primaryChoiceId: first.id,
    };
  }

  const { allOrdered } = getOrderedChoicesForSlot(slotId, prefs, dateKey, nowForYesterday);
  const fallbackList = STARTER_MEAL_CHOICES.filter((c) => c.slots.includes(slotId));
  const choices = allOrdered.length > 0 ? allOrdered : fallbackList;

  const first = choices[0];
  const second = choices[1];

  if (slotMeta.isSingleOptionOnly || choices.length === 1) {
    return {
      title,
      body: `${first.shortPreview}. Aaj ka plan dekhein.`,
      slotId,
      primaryChoiceId: first.id,
    };
  }

  if (slotId === 'lunch') {
    const firstText = conciseLunchPreview(first);
    const secondText = second ? conciseLunchPreview(second) : '';
    const body = secondText
      ? `${firstText}, ya ${secondText}. Sabzi aur saare options dekhein.`
      : `${first.shortPreview}. Sabzi aur saare options dekhein.`;
    return {
      title,
      body,
      slotId,
      primaryChoiceId: first.id,
    };
  }

  const body = second
    ? `${first.shortPreview}, ya ${second.shortPreview}. Saare options dekhein.`
    : `${first.shortPreview}. Saare options dekhein.`;

  return {
    title,
    body,
    slotId,
    primaryChoiceId: first.id,
  };
}
