const assert = require('node:assert/strict');
const test = require('node:test');

const {
  CHART_MEASUREMENTS,
  MEAL_SLOTS,
  MEAL_SLOTS_ORDER,
  STARTER_MEAL_CHOICES,
  UNCONFIRMED_DISHES,
  createDefaultReminders,
} = require('../.test-build/data/dietChart.js');
const {
  formatTime12h,
  getKolkataDateKey,
  getNextMealSlot,
  getYesterdayKolkataDateKey,
  kolkataTimeToDeviceLocalTime,
} = require('../.test-build/utils/kolkataTime.js');
const {
  buildMealNotificationContent,
  getApprovedChoicesForSlot,
  getOrderedChoicesForSlot,
} = require('../.test-build/utils/mealPlanner.js');
const { DISH_RECIPES } = require('../.test-build/data/recipes.js');

function makePrefs(overrides = {}) {
  return {
    onboardingCompleted: true,
    favorites: [],
    hiddenChoices: [],
    approvedSuggestions: [
      'lunch-suggested-rice-rajma-tori',
      'lunch-suggested-phulka-chana-gobhi',
      'dal-rajma',
      'dal-kala-chana',
    ],
    confirmedPortions: {},
    reminders: createDefaultReminders(),
    historyByDate: {},
    lunchExtrasByDate: {},
    ...overrides,
  };
}

test('starter menu satisfies chart rules and excludes non-veg, tea, and coffee', () => {
  assert.equal(CHART_MEASUREMENTS.cupMl, 150);
  assert.equal(CHART_MEASUREMENTS.glassMl, 200);
  assert.equal(MEAL_SLOTS_ORDER.length, 7);

  assert.equal(formatTime12h(MEAL_SLOTS.morning.defaultHour, MEAL_SLOTS.morning.defaultMinute), '6:00 AM');
  assert.equal(formatTime12h(MEAL_SLOTS.breakfast.defaultHour, MEAL_SLOTS.breakfast.defaultMinute), '8:30 AM');
  assert.equal(formatTime12h(MEAL_SLOTS.mid_morning.defaultHour, MEAL_SLOTS.mid_morning.defaultMinute), '10:30 AM');
  assert.equal(formatTime12h(MEAL_SLOTS.lunch.defaultHour, MEAL_SLOTS.lunch.defaultMinute), '1:00 PM');
  assert.equal(formatTime12h(MEAL_SLOTS.evening_snack.defaultHour, MEAL_SLOTS.evening_snack.defaultMinute), '4:00 PM');
  assert.equal(formatTime12h(MEAL_SLOTS.dinner.defaultHour, MEAL_SLOTS.dinner.defaultMinute), '8:00 PM');
  assert.equal(formatTime12h(MEAL_SLOTS.bedtime.defaultHour, MEAL_SLOTS.bedtime.defaultMinute), '9:00 PM');

  const serialized = JSON.stringify(STARTER_MEAL_CHOICES).toLowerCase();
  for (const banned of ['egg', 'meat', 'chicken', 'mutton', 'fish', 'tea', 'chai', 'coffee']) {
    const pattern = new RegExp(`\\b${banned}s?\\b`, 'i');
    assert.equal(pattern.test(serialized), false, `Found banned word: ${banned}`);
  }

  // Morning & Bedtime must stay single-option plain
  const prefs = makePrefs();
  assert.equal(getApprovedChoicesForSlot('morning', prefs).length, 1);
  assert.equal(getApprovedChoicesForSlot('bedtime', prefs).length, 1);
  assert.equal(UNCONFIRMED_DISHES.length, 7);
});

test('unconfirmed dishes stay excluded until user confirms a portion', () => {
  const prefs = makePrefs();
  const before = getApprovedChoicesForSlot('breakfast', prefs);
  assert.equal(before.some((c) => c.id.startsWith('confirmed-')), false);

  const afterPrefs = makePrefs({
    confirmedPortions: {
      'unconfirmed-poha': {
        dishId: 'unconfirmed-poha',
        quantity: '1',
        unit: 'cup (150 ml)',
        sides: '1 tsp lemon',
        confirmedAt: '2026-12-05T08:00:00Z',
      },
    },
  });
  const afterBreakfast = getApprovedChoicesForSlot('breakfast', afterPrefs);
  const afterDinner = getApprovedChoicesForSlot('dinner', afterPrefs);
  assert.equal(afterBreakfast.some((c) => c.id === 'confirmed-unconfirmed-poha'), true);
  assert.equal(afterDinner.some((c) => c.id === 'confirmed-unconfirmed-poha'), true);
});

test('avoids repeating yesterday eaten choice and today breakfast choice at dinner', () => {
  const today = new Date('2026-12-05T10:00:00.000Z');
  const todayKey = getKolkataDateKey(today);
  const yesterdayKey = getYesterdayKolkataDateKey(today);

  const basePrefs = makePrefs();
  const baseline = getOrderedChoicesForSlot('breakfast', basePrefs, todayKey, today);
  const firstId = baseline.northAndStandard[0].id;
  const secondId = baseline.northAndStandard[1].id;
  assert.notEqual(firstId, secondId);

  const withYesterday = makePrefs({
    historyByDate: {
      [yesterdayKey]: {
        breakfast: {
          choiceId: firstId,
          summaryText: 'Yesterday meal',
          selectedAt: '2026-12-04T03:00:00Z',
          eaten: true,
        },
      },
    },
  });
  const afterYesterday = getOrderedChoicesForSlot('breakfast', withYesterday, todayKey, today);
  assert.notEqual(afterYesterday.northAndStandard[0].id, firstId);

  const withBreakfastToday = makePrefs({
    historyByDate: {
      [todayKey]: {
        breakfast: {
          choiceId: firstId,
          summaryText: 'Breakfast meal',
          selectedAt: '2026-12-05T03:00:00Z',
          eaten: true,
        },
      },
    },
  });
  const dinnerOrder = getOrderedChoicesForSlot('dinner', withBreakfastToday, todayKey, today);
  assert.notEqual(dinnerOrder.northAndStandard[0].id, firstId);
});

test('kolkata timezone conversion and next meal selection work deterministically', () => {
  const reminders = createDefaultReminders();
  const beforeLunch = new Date('2026-12-05T07:15:00.000Z'); // 12:45 PM IST
  const next = getNextMealSlot(reminders, {}, beforeLunch);
  assert.equal(next.slotId, 'lunch');
  assert.equal(next.isTomorrow, false);

  const converted = kolkataTimeToDeviceLocalTime(6, 0, beforeLunch);
  assert.ok(converted.hour >= 0 && converted.hour <= 23);
  assert.ok(converted.minute >= 0 && converted.minute <= 59);
});

test('notification body puts first complete option and quantities early', () => {
  const today = new Date('2026-12-05T06:00:00.000Z');
  const todayKey = getKolkataDateKey(today);
  const prefs = makePrefs();

  const lunchMsg = buildMealNotificationContent('lunch', prefs, todayKey, today);
  assert.equal(lunchMsg.title, 'Lunch · Aaj kya khaoge?');
  assert.ok(lunchMsg.body.includes('Sabzi aur saare options dekhein.'));
  assert.ok(/\d|cup|phulke|chawal/.test(lunchMsg.body.slice(0, 45)));

  const morningMsg = buildMealNotificationContent('morning', prefs, todayKey, today);
  assert.equal(morningMsg.title, 'Morning · Aaj kya khaoge?');
  assert.ok(morningMsg.body.startsWith('150 ml skimmed milk'));
});

test('all recipes include ingredients, steps, and no banned items', () => {
  assert.ok(DISH_RECIPES.length >= 12);
  for (const recipe of DISH_RECIPES) {
    assert.ok(recipe.ingredients.length > 0, `Missing ingredients: ${recipe.id}`);
    assert.ok(recipe.steps.length > 0, `Missing steps: ${recipe.id}`);
    const text = `${recipe.title} ${recipe.ingredients.join(' ')} ${recipe.steps.join(' ')}`.toLowerCase();
    for (const banned of ['egg', 'meat', 'chicken', 'mutton', 'fish', 'tea', 'chai', 'coffee']) {
      const pattern = new RegExp(`\\b${banned}s?\\b`, 'i');
      assert.equal(pattern.test(text), false, `Found banned word ${banned} in recipe ${recipe.id}`);
    }
  }
});
