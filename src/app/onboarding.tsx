import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Badge } from '../components/Badge';
import { PortionModal } from '../components/PortionModal';
import { useApp } from '../context/AppContext';
import {
  LUNCH_DALS,
  MEAL_SLOTS,
  MEAL_SLOTS_ORDER,
  STARTER_MEAL_CHOICES,
  UNCONFIRMED_DISHES,
} from '../data/dietChart';
import { COLORS } from '../theme/colors';
import type { UnconfirmedDish } from '../types/diet';
import { formatTime12h } from '../utils/kolkataTime';

export default function OnboardingScreen() {
  const router = useRouter();
  const {
    prefs,
    toggleHiddenChoice,
    toggleApprovedSuggestion,
    saveConfirmedPortion,
    completeOnboarding,
  } = useApp();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [editingDish, setEditingDish] = useState<UnconfirmedDish | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const suggestedChoices = STARTER_MEAL_CHOICES.filter((c) => c.source === 'suggested');
  const suggestedDals = LUNCH_DALS.filter((d) => d.source === 'suggested');
  const reviewChoices = STARTER_MEAL_CHOICES.filter((c) => c.source === 'chart');

  const handleFinish = async (enableReminders: boolean) => {
    setSubmitting(true);
    try {
      await completeOnboarding(enableReminders);
      router.replace('/');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Stepper Header */}
      <View style={styles.stepBar}>
        {[1, 2, 3].map((n) => (
          <View
            key={n}
            style={[styles.stepPill, step >= n && styles.stepPillActive]}
          >
            <Text style={[styles.stepPillText, step >= n && styles.stepPillTextActive]}>
              Step {n}/3
            </Text>
          </View>
        ))}
      </View>

      {step === 1 ? (
        <View style={styles.card}>
          <Text style={styles.heroTitle}>Aaj Kya Khaun?</Text>
          <Text style={styles.heroSubtitle}>
            &ldquo;Abhi kya kha sakta hoon, aur kitna?&rdquo; — Aapka Apollo Vegetarian Low-Fat Guide
          </Text>

          <View style={styles.rulesList}>
            <Text style={styles.ruleItem}>✓ 100% Vegetarian: Eggs, meat, fish, tea & coffee excluded.</Text>
            <Text style={styles.ruleItem}>✓ Chart Measurements: 1 cup = 150 ml, 1 glass = 200 ml.</Text>
            <Text style={styles.ruleItem}>✓ Cooked portions for rice, dal, sabzi, oats, and upma.</Text>
            <Text style={styles.ruleItem}>✓ 100% Offline: Koi login ya internet nahi chahiye.</Text>
          </View>

          <Pressable onPress={() => setStep(2)} style={styles.primaryBtn}>
            <Text style={styles.primaryBtnText}>Starter Menu Review Karein</Text>
            <Ionicons name="arrow-forward" size={20} color={COLORS.white} />
          </Pressable>
        </View>
      ) : null}

      {step === 2 ? (
        <View style={{ gap: 14 }}>
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>1. Suggested Home-Style Options</Text>
            <Text style={styles.sectionSub}>
              Low-oil rajma aur kala chana North Indian variations hain. Jinhe rakhna hai ON rakhein:
            </Text>

            {suggestedDals.map((dal) => {
              const on = prefs.approvedSuggestions.includes(dal.id);
              return (
                <View key={dal.id} style={styles.rowItem}>
                  <View style={{ flex: 1, gap: 3 }}>
                    <Badge label="Suggested Home-style" tone="suggested" />
                    <Text style={styles.itemTitle}>{dal.name}</Text>
                    <Text style={styles.itemMeta}>{dal.quantity}</Text>
                  </View>
                  <Switch
                    value={on}
                    onValueChange={() => toggleApprovedSuggestion(dal.id)}
                    trackColor={{ false: '#CBD5E1', true: '#C4B5FD' }}
                    thumbColor={on ? COLORS.purple : '#64748B'}
                  />
                </View>
              );
            })}

            {suggestedChoices.map((c) => {
              const on = prefs.approvedSuggestions.includes(c.id);
              return (
                <View key={c.id} style={styles.rowItem}>
                  <View style={{ flex: 1, gap: 3 }}>
                    <Badge label="Suggested Home-style" tone="suggested" />
                    <Text style={styles.itemTitle}>{c.title}</Text>
                    <Text style={styles.itemMeta}>{c.shortPreview}</Text>
                  </View>
                  <Switch
                    value={on}
                    onValueChange={() => toggleApprovedSuggestion(c.id)}
                    trackColor={{ false: '#CBD5E1', true: '#C4B5FD' }}
                    thumbColor={on ? COLORS.purple : '#64748B'}
                  />
                </View>
              );
            })}
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>2. Jo pasand na ho, chhupa dein</Text>
            <Text style={styles.sectionSub}>
              Apollo Chart options mein se kisi dish ko hide kar sakte hain (baad mein wapas la sakte hain):
            </Text>

            {reviewChoices.map((c) => {
              const hidden = prefs.hiddenChoices.includes(c.id);
              return (
                <View key={c.id} style={[styles.rowItem, hidden && { opacity: 0.55 }]}>
                  <View style={{ flex: 1, gap: 3 }}>
                    <Badge label="Apollo Chart" tone="chart" />
                    <Text style={styles.itemTitle}>{c.title}</Text>
                    <Text style={styles.itemMeta}>{c.shortPreview}</Text>
                  </View>
                  <Pressable
                    onPress={() => toggleHiddenChoice(c.id)}
                    style={[styles.hideBtn, hidden && styles.hideBtnActive]}
                  >
                    <Text style={[styles.hideBtnText, hidden && styles.hideBtnTextActive]}>
                      {hidden ? 'Hidden' : 'Hide'}
                    </Text>
                  </Pressable>
                </View>
              );
            })}
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>3. Portion confirm karna hai (Optional)</Text>
            <Text style={styles.sectionSub}>
              Poha, besan chilla, moong chilla, daliya, dosa aadi ke portions abhi ya baad mein set karein:
            </Text>
            {UNCONFIRMED_DISHES.map((dish) => {
              const confirmed = prefs.confirmedPortions[dish.id];
              return (
                <View key={dish.id} style={styles.rowItem}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.itemTitle}>{dish.name}</Text>
                    <Text style={styles.itemMeta}>
                      {confirmed
                        ? `Confirmed: ${confirmed.quantity} ${confirmed.unit}`
                        : 'Portion missing — suggestion mein nahi dikhega'}
                    </Text>
                  </View>
                  <Pressable
                    onPress={() => setEditingDish(dish)}
                    style={styles.smallBtn}
                  >
                    <Text style={styles.smallBtnText}>
                      {confirmed ? 'Edit' : 'Set'}
                    </Text>
                  </Pressable>
                </View>
              );
            })}
          </View>

          <View style={styles.navBtns}>
            <Pressable onPress={() => setStep(1)} style={styles.backBtn}>
              <Text style={styles.backBtnText}>Peeche</Text>
            </Pressable>
            <Pressable onPress={() => setStep(3)} style={[styles.primaryBtn, { flex: 2 }]}>
              <Text style={styles.primaryBtnText}>Reminders Setup Karein</Text>
            </Pressable>
          </View>
        </View>
      ) : null}

      {step === 3 ? (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>7 Daily Reminders (Asia/Kolkata)</Text>
          <Text style={styles.sectionSub}>
            Har meal se pehle aapke phone par khane aur exact quantity ka notification aayega (offline bhi kaam karega). Aap kisi bhi reminder ka time baad mein badal sakte hain:
          </Text>

          <View style={styles.timesBox}>
            {MEAL_SLOTS_ORDER.map((slotId) => {
              const meta = MEAL_SLOTS[slotId];
              const rem = prefs.reminders[slotId];
              return (
                <View key={slotId} style={styles.timeRow}>
                  <Text style={styles.timeMeal}>{meta.title}</Text>
                  <Text style={styles.timeVal}>
                    {formatTime12h(rem.hour, rem.minute)} IST
                  </Text>
                </View>
              );
            })}
          </View>

          <Pressable
            disabled={submitting}
            onPress={() => handleFinish(true)}
            style={styles.primaryBtn}
          >
            <Ionicons name="notifications" size={20} color={COLORS.white} />
            <Text style={styles.primaryBtnText}>
              {submitting ? 'Setting up...' : 'Reminders Enable Karein & Shuru Karein'}
            </Text>
          </Pressable>

          <Pressable
            disabled={submitting}
            onPress={() => handleFinish(false)}
            style={styles.skipBtn}
          >
            <Text style={styles.skipBtnText}>Abhi skip karein (baad mein on karunga)</Text>
          </Pressable>
        </View>
      ) : null}

      <PortionModal
        visible={Boolean(editingDish)}
        dish={editingDish}
        existing={editingDish ? prefs.confirmedPortions[editingDish.id] : undefined}
        onClose={() => setEditingDish(null)}
        onSave={saveConfirmedPortion}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 40,
    gap: 14,
  },
  stepBar: {
    flexDirection: 'row',
    gap: 8,
  },
  stepPill: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: COLORS.surfaceMuted,
    alignItems: 'center',
  },
  stepPillActive: {
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  stepPillText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  stepPillTextActive: {
    color: COLORS.primaryDark,
    fontWeight: '800',
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    gap: 12,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: COLORS.text,
  },
  heroSubtitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.primary,
    lineHeight: 22,
  },
  rulesList: {
    backgroundColor: COLORS.bg,
    borderRadius: 14,
    padding: 14,
    gap: 8,
  },
  ruleItem: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
    lineHeight: 21,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: '900',
    color: COLORS.text,
  },
  sectionSub: {
    fontSize: 14,
    color: COLORS.textMuted,
    lineHeight: 20,
  },
  rowItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.bg,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  itemTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.text,
  },
  itemMeta: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
  hideBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: COLORS.surfaceMuted,
  },
  hideBtnActive: {
    backgroundColor: COLORS.dangerSoft,
  },
  hideBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.textMuted,
  },
  hideBtnTextActive: {
    color: COLORS.danger,
  },
  smallBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: COLORS.primarySoft,
  },
  smallBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  navBtns: {
    flexDirection: 'row',
    gap: 10,
  },
  backBtn: {
    flex: 1,
    paddingVertical: 15,
    borderRadius: 14,
    backgroundColor: COLORS.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backBtnText: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textMuted,
  },
  primaryBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingVertical: 15,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryBtnText: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.white,
    textAlign: 'center',
  },
  timesBox: {
    backgroundColor: COLORS.bg,
    borderRadius: 14,
    padding: 12,
    gap: 8,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timeMeal: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  timeVal: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  skipBtn: {
    paddingVertical: 10,
    alignItems: 'center',
  },
  skipBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textMuted,
    textDecorationLine: 'underline',
  },
});
