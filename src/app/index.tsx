import React, { useMemo } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Badge } from '../components/Badge';
import { useApp } from '../context/AppContext';
import { MEAL_SLOTS, MEAL_SLOTS_ORDER } from '../data/dietChart';
import { getImageForChoice, getImageForSlot } from '../data/foodImages';
import { COLORS } from '../theme/colors';
import { formatTime12h, getNextMealSlot } from '../utils/kolkataTime';
import { buildMealNotificationContent } from '../utils/mealPlanner';

export default function HomeScreen() {
  const router = useRouter();
  const { prefs, todayKey, permission, scheduledCount } = useApp();

  const todayHistory = useMemo(
    () => prefs.historyByDate[todayKey] ?? {},
    [prefs.historyByDate, todayKey]
  );

  const nextMeal = useMemo(
    () => getNextMealSlot(prefs.reminders, todayHistory),
    [prefs.reminders, todayHistory]
  );

  const nextSlotMeta = MEAL_SLOTS[nextMeal.slotId];
  const nextPreview = useMemo(
    () => buildMealNotificationContent(nextMeal.slotId, prefs, todayKey),
    [nextMeal.slotId, prefs, todayKey]
  );
  const nextTodayRecord = todayHistory[nextMeal.slotId];

  const eatenCount = MEAL_SLOTS_ORDER.filter((id) => todayHistory[id]?.eaten).length;
  const progressPct = Math.round((eatenCount / MEAL_SLOTS_ORDER.length) * 100);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerTextWrap}>
            <Text style={styles.appName}>Aaj Kya Khaun?</Text>
            <Text style={styles.tagline}>Abhi kya kha sakta hoon, aur kitna?</Text>
          </View>
          <View style={styles.headerBtns}>
            <Pressable
              onPress={() => router.push('/recipes')}
              style={styles.iconActionBtn}
              accessibilityLabel="All foods and recipes"
            >
              <Ionicons name="book-outline" size={22} color={COLORS.teal} />
            </Pressable>
            <Pressable
              onPress={() => router.push('/reminders')}
              style={styles.iconActionBtn}
              accessibilityLabel="Reminders settings"
            >
              <Ionicons
                name={permission.status === 'granted' ? 'notifications' : 'notifications-off-outline'}
                size={22}
                color={permission.status === 'granted' ? COLORS.primary : COLORS.amber}
              />
            </Pressable>
          </View>
        </View>

        {/* Interactive Daily Progress Strip */}
        <View style={styles.progressCard}>
          <View style={styles.progressTop}>
            <Text style={styles.progressTitle}>Aaj ka Diet Progress</Text>
            <Text style={styles.progressCount}>{eatenCount}/7 meals eaten ({progressPct}%)</Text>
          </View>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${progressPct}%` }]} />
          </View>
          <Text style={styles.rulesSubText}>
            Apollo Veg Low-Fat · 1 cup = 150 ml · 1 glass = 200 ml · Cooked portions
          </Text>
        </View>

        {/* Notification Permission Alert if not granted */}
        {permission.status !== 'granted' && (
          <Pressable
            onPress={() => router.push('/reminders')}
            style={styles.permBanner}
          >
            <Ionicons name="alert-circle" size={22} color={COLORS.amber} />
            <View style={{ flex: 1 }}>
              <Text style={styles.permTitle}>Reminders abhi band hain ({permission.status})</Text>
              <Text style={styles.permBody}>
                Tap karein aur 7 daily meal reminders chalu karein (offline kaam karta hai).
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.amber} />
          </Pressable>
        )}

        {/* Next Meal Hero Card with Food Photo */}
        <View style={styles.heroCard}>
          <Image
            source={getImageForChoice(nextPreview.primaryChoiceId, nextMeal.slotId)}
            style={styles.heroImage}
            resizeMode="cover"
          />
          <View style={styles.heroBody}>
            <View style={styles.heroTopRow}>
              <Badge
                label={
                  nextMeal.isTomorrow
                    ? 'Kal ka pehla meal'
                    : nextMeal.isRightNowWindow
                    ? 'Abhi ka meal'
                    : 'Agla meal'
                }
                tone="selected"
              />
              <Text style={styles.heroTime}>
                {formatTime12h(nextMeal.hour, nextMeal.minute)} IST
              </Text>
            </View>

            <Text style={styles.heroTitle}>{nextSlotMeta.title}</Text>
            <Text style={styles.heroSubtitle}>{nextSlotMeta.hinglishLabel}</Text>

            <View style={styles.heroSuggestionBox}>
              <Text style={styles.heroSuggestionLabel}>
                {nextTodayRecord
                  ? nextTodayRecord.eaten
                    ? 'Aaj aapne ye khaya:'
                    : 'Aaj ke liye chuna hua:'
                  : 'Aaj ka top option:'}
              </Text>
              <Text style={styles.heroSuggestionText}>
                {nextTodayRecord?.summaryText ?? nextPreview.body}
              </Text>
            </View>

            <Pressable
              onPress={() => router.push(`/meal/${nextMeal.slotId}`)}
              style={({ pressed }) => [styles.heroCta, pressed && styles.pressed]}
            >
              <Text style={styles.heroCtaText}>Kya kha sakta hoon?</Text>
              <Ionicons name="arrow-forward-circle" size={24} color={COLORS.white} />
            </Pressable>
          </View>
        </View>

        {/* Quick 3-Tile Action Bar */}
        <View style={styles.quickRow}>
          <Pressable
            onPress={() => router.push('/recipes')}
            style={({ pressed }) => [styles.quickCard, pressed && styles.pressed]}
          >
            <Ionicons name="restaurant-outline" size={22} color={COLORS.teal} />
            <Text style={styles.quickTitle}>All Foods</Text>
            <Text style={styles.quickMeta}>&amp; Recipes</Text>
          </Pressable>

          <Pressable
            onPress={() => router.push('/reminders')}
            style={({ pressed }) => [styles.quickCard, pressed && styles.pressed]}
          >
            <Ionicons name="alarm-outline" size={22} color={COLORS.primary} />
            <Text style={styles.quickTitle}>Reminders</Text>
            <Text style={styles.quickMeta}>
              {permission.status === 'granted' ? `${scheduledCount} active` : 'Set karein'}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => router.push('/menu-review')}
            style={({ pressed }) => [styles.quickCard, pressed && styles.pressed]}
          >
            <Ionicons name="options-outline" size={22} color={COLORS.purple} />
            <Text style={styles.quickTitle}>Menu</Text>
            <Text style={styles.quickMeta}>Portions</Text>
          </Pressable>
        </View>

        {/* All 7 Meals Planner */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Aaj ke 7 Meals (Plan Ahead)</Text>
          <Text style={styles.sectionHint}>1 tap mein options</Text>
        </View>

        <View style={styles.mealsList}>
          {MEAL_SLOTS_ORDER.map((slotId) => {
            const meta = MEAL_SLOTS[slotId];
            const rem = prefs.reminders[slotId];
            const log = todayHistory[slotId];
            const preview = buildMealNotificationContent(slotId, prefs, todayKey);
            const isNext = slotId === nextMeal.slotId;

            return (
              <Pressable
                key={slotId}
                onPress={() => router.push(`/meal/${slotId}`)}
                style={({ pressed }) => [
                  styles.mealRow,
                  isNext && styles.mealRowNext,
                  pressed && styles.pressed,
                ]}
              >
                <Image
                  source={getImageForSlot(slotId)}
                  style={styles.mealThumb}
                  resizeMode="cover"
                />

                <View style={styles.mealBody}>
                  <View style={styles.mealTitleRow}>
                    <Text style={styles.mealTitle}>{meta.title}</Text>
                    <Text style={styles.mealTime}>{formatTime12h(rem.hour, rem.minute)}</Text>
                  </View>
                  <View style={styles.mealBadgesRow}>
                    {log?.eaten ? (
                      <Badge label="Kha liya ✓" tone="eaten" />
                    ) : log ? (
                      <Badge label="Chuna hua" tone="chart" />
                    ) : isNext ? (
                      <Badge label="Next" tone="choose" />
                    ) : null}
                    <View style={styles.bellRow}>
                      <Ionicons
                        name={rem.enabled ? 'notifications' : 'notifications-off'}
                        size={12}
                        color={rem.enabled ? COLORS.primary : COLORS.textMuted}
                      />
                      <Text style={styles.bellText}>{rem.enabled ? 'On' : 'Off'}</Text>
                    </View>
                  </View>
                  <Text style={styles.mealPreview} numberOfLines={2}>
                    {log?.summaryText ?? preview.body}
                  </Text>
                </View>

                <Ionicons name="chevron-forward" size={20} color={COLORS.textMuted} />
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  container: {
    padding: 16,
    paddingBottom: 36,
    gap: 14,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  headerTextWrap: {
    flex: 1,
  },
  appName: {
    fontSize: 26,
    fontWeight: '900',
    color: COLORS.text,
  },
  tagline: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.primary,
    marginTop: 2,
  },
  headerBtns: {
    flexDirection: 'row',
    gap: 8,
  },
  iconActionBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressCard: {
    backgroundColor: COLORS.primarySoft,
    borderRadius: 16,
    padding: 14,
    gap: 8,
  },
  progressTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  progressCount: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.primary,
  },
  progressTrack: {
    height: 8,
    borderRadius: 999,
    backgroundColor: '#CDE4D6',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: COLORS.primary,
  },
  rulesSubText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primaryDark,
  },
  permBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.amberSoft,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#FCD34D',
  },
  permTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.amber,
  },
  permBody: {
    fontSize: 13,
    color: COLORS.text,
  },
  heroCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 22,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  heroImage: {
    width: '100%',
    height: 165,
    backgroundColor: COLORS.surfaceMuted,
  },
  heroBody: {
    padding: 16,
    gap: 8,
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heroTime: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  heroTitle: {
    fontSize: 27,
    fontWeight: '900',
    color: COLORS.text,
  },
  heroSubtitle: {
    fontSize: 15,
    color: COLORS.textMuted,
    marginTop: -6,
  },
  heroSuggestionBox: {
    backgroundColor: COLORS.bg,
    borderRadius: 14,
    padding: 12,
    gap: 4,
  },
  heroSuggestionLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  heroSuggestionText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    lineHeight: 22,
  },
  heroCta: {
    backgroundColor: COLORS.primary,
    borderRadius: 16,
    paddingVertical: 15,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginTop: 4,
  },
  heroCtaText: {
    fontSize: 19,
    fontWeight: '900',
    color: COLORS.white,
  },
  quickRow: {
    flexDirection: 'row',
    gap: 8,
  },
  quickCard: {
    flex: 1,
    alignItems: 'center',
    gap: 3,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  quickTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.text,
    marginTop: 2,
  },
  quickMeta: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: '900',
    color: COLORS.text,
  },
  sectionHint: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
  mealsList: {
    gap: 10,
  },
  mealRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 12,
    borderWidth: 1.5,
    borderColor: COLORS.border,
  },
  mealRowNext: {
    borderColor: COLORS.primary,
    backgroundColor: '#F4FAF6',
  },
  mealThumb: {
    width: 62,
    height: 62,
    borderRadius: 14,
    backgroundColor: COLORS.surfaceMuted,
  },
  mealBody: {
    flex: 1,
    gap: 4,
  },
  mealTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  mealTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.text,
  },
  mealTime: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  mealBadgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bellRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  bellText: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  mealPreview: {
    fontSize: 13,
    color: COLORS.textMuted,
    lineHeight: 18,
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.985 }],
  },
});
