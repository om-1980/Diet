import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Badge } from '../components/Badge';
import { TimePickerModal } from '../components/TimePickerModal';
import { useApp } from '../context/AppContext';
import { MEAL_SLOTS, MEAL_SLOTS_ORDER } from '../data/dietChart';
import { COLORS } from '../theme/colors';
import type { MealSlotId } from '../types/diet';
import { formatTime12h } from '../utils/kolkataTime';
import { buildMealNotificationContent } from '../utils/mealPlanner';

export default function RemindersScreen() {
  const {
    prefs,
    todayKey,
    permission,
    exactAlarmStatus,
    scheduledCount,
    requestNotificationPermission,
    requestExactAlarmPermission,
    openDeviceNotificationSettings,
    updateReminderTime,
    toggleReminderEnabled,
    sendTestNotification,
    refreshPermissionsAndSchedule,
  } = useApp();

  const [editingSlot, setEditingSlot] = useState<MealSlotId | null>(null);
  const [statusFeedback, setStatusFeedback] = useState<string | null>(null);

  const handleTest = async (slotId: MealSlotId) => {
    try {
      const sent = await sendTestNotification(slotId);
      setStatusFeedback(
        `Test notification bheja gaya (${MEAL_SLOTS[slotId].title}): "${sent.body}" — Tap karke check karein ki sahi meal khulta hai.`
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Notification nahi bhej paaye.';
      Alert.alert('Permission zaroori hai', msg);
    }
  };

  const handlePermissionPress = async () => {
    if (permission.status === 'denied' && !permission.canAskAgain) {
      await openDeviceNotificationSettings();
      return;
    }
    const res = await requestNotificationPermission();
    if (res.status === 'denied' && !res.canAskAgain) {
      Alert.alert(
        'Settings se permission allow karein',
        'Android ne permission block ki hai. Settings > Notifications mein jaakar "Aaj Kya Khaun?" ko allow karein.'
      );
    }
  };

  const enabledCount = MEAL_SLOTS_ORDER.filter((id) => prefs.reminders[id].enabled).length;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Permission Status Card */}
      <View
        style={[
          styles.permCard,
          permission.status === 'granted' ? styles.permCardOk : styles.permCardWarn,
        ]}
      >
        <View style={styles.permTop}>
          <Ionicons
            name={permission.status === 'granted' ? 'checkmark-circle' : 'notifications-off'}
            size={26}
            color={permission.status === 'granted' ? COLORS.primary : COLORS.amber}
          />
          <View style={{ flex: 1 }}>
            <Text style={styles.permTitle}>
              Permission Status:{' '}
              {permission.status === 'granted'
                ? 'Granted (Active)'
                : permission.status === 'denied'
                ? 'Denied (Band hai)'
                : 'Not Asked Yet'}
            </Text>
            <Text style={styles.permExplain}>
              Ye reminders 100% phone par local chalte hain — bina internet ke bhi time par aayenge. Timezone: Asia/Kolkata (IST).
            </Text>
          </View>
        </View>

        {permission.status !== 'granted' ? (
          <Pressable onPress={handlePermissionPress} style={styles.permBtn}>
            <Text style={styles.permBtnText}>
              {permission.status === 'denied' && !permission.canAskAgain
                ? 'Phone Settings Kholein'
                : 'Notifications Allow Karein'}
            </Text>
          </Pressable>
        ) : (
          <View style={styles.statsRow}>
            <Badge label={`${enabledCount}/7 enabled`} tone="chart" />
            <Badge label={`${scheduledCount} scheduled (0 duplicates)`} tone="together" />
            <Pressable onPress={refreshPermissionsAndSchedule} style={styles.syncLink}>
              <Text style={styles.syncLinkText}>Re-sync</Text>
            </Pressable>
          </View>
        )}

        {permission.status === 'granted' && exactAlarmStatus !== 'granted' ? (
          <Pressable onPress={requestExactAlarmPermission} style={styles.exactBtn}>
            <Text style={styles.exactBtnText}>
              Exact minute timing ke liye &ldquo;Alarms &amp; reminders&rdquo; allow karein
            </Text>
          </Pressable>
        ) : null}
      </View>

      {statusFeedback ? (
        <View style={styles.feedbackBox}>
          <Text style={styles.feedbackText}>{statusFeedback}</Text>
        </View>
      ) : null}

      <Text style={styles.sectionHeading}>7 Daily Reminders (Asia/Kolkata)</Text>

      {MEAL_SLOTS_ORDER.map((slotId) => {
        const meta = MEAL_SLOTS[slotId];
        const rem = prefs.reminders[slotId];
        const preview = buildMealNotificationContent(slotId, prefs, todayKey);

        return (
          <View key={slotId} style={styles.slotCard}>
            <View style={styles.slotTopRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.slotTitle}>{meta.title}</Text>
                <Text style={styles.slotSub}>{meta.hinglishLabel}</Text>
              </View>
              <Switch
                value={rem.enabled}
                onValueChange={(val) => toggleReminderEnabled(slotId, val)}
                trackColor={{ false: '#CBD5E1', true: '#86EFAC' }}
                thumbColor={rem.enabled ? COLORS.primary : '#64748B'}
              />
            </View>

            <View style={styles.controlsRow}>
              <Pressable
                onPress={() => setEditingSlot(slotId)}
                style={styles.timeBtn}
              >
                <Ionicons name="time-outline" size={18} color={COLORS.primaryDark} />
                <Text style={styles.timeBtnText}>
                  {formatTime12h(rem.hour, rem.minute)} IST · Badlein
                </Text>
              </Pressable>

              <Pressable
                onPress={() => handleTest(slotId)}
                style={styles.testBtn}
              >
                <Ionicons name="paper-plane-outline" size={16} color={COLORS.white} />
                <Text style={styles.testBtnText}>Test Bhejein</Text>
              </Pressable>
            </View>

            <View style={styles.previewBox}>
              <Text style={styles.previewLabel}>Notification Preview:</Text>
              <Text style={styles.previewTitle}>{preview.title}</Text>
              <Text style={styles.previewBody}>{preview.body}</Text>
            </View>
          </View>
        );
      })}

      <TimePickerModal
        visible={Boolean(editingSlot)}
        slotTitle={editingSlot ? MEAL_SLOTS[editingSlot].title : ''}
        initialHour={editingSlot ? prefs.reminders[editingSlot].hour : 8}
        initialMinute={editingSlot ? prefs.reminders[editingSlot].minute : 0}
        onClose={() => setEditingSlot(null)}
        onConfirm={async (hour, minute) => {
          if (editingSlot) {
            await updateReminderTime(editingSlot, hour, minute);
            setStatusFeedback(
              `${MEAL_SLOTS[editingSlot].title} ka time ${formatTime12h(hour, minute)} IST par update ho gaya (purana reminder hata diya gaya).`
            );
          }
          setEditingSlot(null);
        }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 40,
    gap: 12,
  },
  permCard: {
    borderRadius: 18,
    padding: 16,
    borderWidth: 1.5,
    gap: 12,
  },
  permCardOk: {
    backgroundColor: COLORS.primarySoft,
    borderColor: COLORS.primary,
  },
  permCardWarn: {
    backgroundColor: COLORS.amberSoft,
    borderColor: '#F59E0B',
  },
  permTop: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
  },
  permTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: COLORS.text,
  },
  permExplain: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 3,
    lineHeight: 19,
  },
  permBtn: {
    backgroundColor: COLORS.amber,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  permBtnText: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.white,
  },
  statsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
  },
  syncLink: {
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  syncLinkText: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.primaryDark,
    textDecorationLine: 'underline',
  },
  exactBtn: {
    backgroundColor: COLORS.surface,
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  exactBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primaryDark,
    textAlign: 'center',
  },
  feedbackBox: {
    backgroundColor: COLORS.tealSoft,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.teal,
  },
  feedbackText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.teal,
    lineHeight: 19,
  },
  sectionHeading: {
    fontSize: 19,
    fontWeight: '900',
    color: COLORS.text,
    marginTop: 4,
  },
  slotCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    gap: 10,
  },
  slotTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  slotTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
  },
  slotSub: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
  controlsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  timeBtn: {
    flex: 1.3,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.primarySoft,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  timeBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  testBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.teal,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 10,
  },
  testBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.white,
  },
  previewBox: {
    backgroundColor: COLORS.bg,
    borderRadius: 12,
    padding: 10,
    gap: 2,
  },
  previewLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  previewTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.text,
  },
  previewBody: {
    fontSize: 13,
    color: COLORS.textMuted,
    lineHeight: 18,
  },
});
