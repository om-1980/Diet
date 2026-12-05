const assert = require('node:assert/strict');
const test = require('node:test');

const { MEAL_SLOTS_ORDER, createDefaultReminders } = require('../.test-build/data/dietChart.js');
const {
  extractSlotIdFromNotificationData,
  getSlotNotificationIdentifier,
  sendTestNotificationForSlot,
  syncAllMealReminders,
  syncSlotReminder,
} = require('../.test-build/services/notifications.js');

class MockNotificationsDriver {
  constructor() {
    this.scheduled = new Map();
    this.immediateSent = [];
    this.permission = { status: 'granted', canAskAgain: true };
  }

  async getPermissionsAsync() {
    return this.permission;
  }
  async requestPermissionsAsync() {
    return this.permission;
  }
  async ensureAndroidChannelAsync() {}

  async getAllScheduledNotificationsAsync() {
    return Array.from(this.scheduled.values());
  }

  async cancelScheduledNotificationAsync(identifier) {
    this.scheduled.delete(identifier);
  }

  async scheduleDailyNotificationAsync(params) {
    this.scheduled.set(params.identifier, {
      identifier: params.identifier,
      content: {
        title: params.title,
        body: params.body,
        data: params.data,
      },
      hour: params.hour,
      minute: params.minute,
    });
    return params.identifier;
  }

  async scheduleImmediateNotificationAsync(params) {
    const record = {
      identifier: params.identifier,
      content: {
        title: params.title,
        body: params.body,
        data: params.data,
      },
    };
    this.immediateSent.push(record);
    return params.identifier;
  }
}

function makePrefs() {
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
  };
}

test('schedules all 7 daily notifications and replaces time without duplicates', async () => {
  const driver = new MockNotificationsDriver();
  const prefs = makePrefs();

  const initial = await syncAllMealReminders(prefs, driver);
  assert.equal(initial.scheduledCount, 7);
  assert.equal(driver.scheduled.size, 7);

  // Simulate an orphaned legacy notification for lunch to verify cleanup
  driver.scheduled.set('legacy-lunch-id', {
    identifier: 'legacy-lunch-id',
    content: { title: 'Old Lunch', body: 'Old', data: { slotId: 'lunch' } },
  });

  // Change lunch time from 1:00 PM to 1:45 PM
  prefs.reminders.lunch = {
    ...prefs.reminders.lunch,
    hour: 13,
    minute: 45,
    notificationId: 'legacy-lunch-id',
  };
  await syncSlotReminder('lunch', prefs, driver);

  const all = await driver.getAllScheduledNotificationsAsync();
  const lunchEntries = all.filter((entry) => entry.content.data?.slotId === 'lunch');
  assert.equal(lunchEntries.length, 1, 'Lunch must have exactly 1 scheduled notification');
  assert.equal(lunchEntries[0].identifier, getSlotNotificationIdentifier('lunch'));
  assert.equal(all.length, 7, 'Total scheduled reminders must remain 7');

  // Turning off bedtime removes it without leaving duplicates
  prefs.reminders.bedtime = { ...prefs.reminders.bedtime, enabled: false };
  await syncSlotReminder('bedtime', prefs, driver);
  const afterDisable = await driver.getAllScheduledNotificationsAsync();
  assert.equal(afterDisable.length, 6);
  assert.equal(afterDisable.some((e) => e.content.data?.slotId === 'bedtime'), false);
});

test('test notification shows food + quantity and deep-links to exact meal slot', async () => {
  const driver = new MockNotificationsDriver();
  const prefs = makePrefs();

  for (const slotId of MEAL_SLOTS_ORDER) {
    const sent = await sendTestNotificationForSlot(slotId, prefs, driver);
    assert.ok(sent.title.length > 0);
    assert.ok(/\d|cup|ml|phulke|idlis|sandwich|toast/i.test(sent.body), `Missing portion in ${slotId}: ${sent.body}`);

    const lastSent = driver.immediateSent[driver.immediateSent.length - 1];
    const resolvedSlot = extractSlotIdFromNotificationData(lastSent.content.data);
    assert.equal(resolvedSlot, slotId);
  }
});
