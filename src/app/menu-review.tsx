import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Badge } from '../components/Badge';
import { GreenTeaNoteCard } from '../components/GreenTeaNoteCard';
import { PortionModal } from '../components/PortionModal';
import { useApp } from '../context/AppContext';
import {
  LUNCH_DALS,
  STARTER_MEAL_CHOICES,
  UNCONFIRMED_DISHES,
} from '../data/dietChart';
import { COLORS } from '../theme/colors';
import type { UnconfirmedDish } from '../types/diet';

export default function MenuReviewScreen() {
  const {
    prefs,
    toggleFavorite,
    toggleHiddenChoice,
    toggleApprovedSuggestion,
    saveConfirmedPortion,
    removeConfirmedPortion,
  } = useApp();

  const [editingDish, setEditingDish] = useState<UnconfirmedDish | null>(null);

  const suggestedChoices = STARTER_MEAL_CHOICES.filter((c) => c.source === 'suggested');
  const suggestedDals = LUNCH_DALS.filter((d) => d.source === 'suggested');
  const chartChoices = STARTER_MEAL_CHOICES.filter((c) => c.source === 'chart');

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Measurements & Diet Rules */}
      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>Apollo Vegetarian Low-Fat Rules</Text>
        <Text style={styles.infoLine}>• 1 cup = 150 ml · 1 glass = 200 ml</Text>
        <Text style={styles.infoLine}>• Rice, dal, sabzi, oats, upma ke portions cooked hain</Text>
        <Text style={styles.infoLine}>• Strictly Vegetarian: eggs, meat, fish, tea, coffee excluded</Text>
        <View style={styles.badgesLegend}>
          <Badge label="Apollo Chart" tone="chart" />
          <Badge label="Suggested Home-style" tone="suggested" />
          <Badge label="User Confirmed" tone="confirmed" />
        </View>
      </View>

      <GreenTeaNoteCard />

      {/* Suggested North Indian Variations */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Suggested North Indian Variations</Text>
        <Text style={styles.sectionSub}>
          Ye chart ke alawa kam-tel wale ghar ke options hain. Jinhe rakhna chahein unhe ON rakhein:
        </Text>

        {suggestedDals.map((dal) => {
          const enabled = prefs.approvedSuggestions.includes(dal.id);
          return (
            <View key={dal.id} style={styles.rowItem}>
              <View style={{ flex: 1, gap: 4 }}>
                <Badge label="Suggested Home-style" tone="suggested" />
                <Text style={styles.itemTitle}>{dal.name}</Text>
                <Text style={styles.itemMeta}>{dal.quantity} (Lunch Dal option)</Text>
              </View>
              <Switch
                value={enabled}
                onValueChange={() => toggleApprovedSuggestion(dal.id)}
                trackColor={{ false: '#CBD5E1', true: '#C4B5FD' }}
                thumbColor={enabled ? COLORS.purple : '#64748B'}
              />
            </View>
          );
        })}

        {suggestedChoices.map((choice) => {
          const enabled = prefs.approvedSuggestions.includes(choice.id);
          return (
            <View key={choice.id} style={styles.rowItem}>
              <View style={{ flex: 1, gap: 4 }}>
                <Badge label="Suggested Home-style" tone="suggested" />
                <Text style={styles.itemTitle}>{choice.title}</Text>
                <Text style={styles.itemMeta}>{choice.shortPreview}</Text>
              </View>
              <Switch
                value={enabled}
                onValueChange={() => toggleApprovedSuggestion(choice.id)}
                trackColor={{ false: '#CBD5E1', true: '#C4B5FD' }}
                thumbColor={enabled ? COLORS.purple : '#64748B'}
              />
            </View>
          );
        })}
      </View>

      {/* Portion Confirm Karna Hai */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Portion confirm karna hai (Breakfast / Dinner)</Text>
        <Text style={styles.sectionSub}>
          In dishes ki serving size chart mein missing hai. Portion confirm karne par hi ye menu aur notifications mein aayenge:
        </Text>

        {UNCONFIRMED_DISHES.map((dish) => {
          const confirmed = prefs.confirmedPortions[dish.id];
          return (
            <View key={dish.id} style={styles.rowItem}>
              <View style={{ flex: 1, gap: 3 }}>
                <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
                  {confirmed ? (
                    <Badge label="User Confirmed" tone="confirmed" />
                  ) : (
                    <Badge label="Portion pending" tone="choose" />
                  )}
                  {dish.region === 'south_indian' ? (
                    <Badge label="South Indian" tone="south" />
                  ) : null}
                </View>
                <Text style={styles.itemTitle}>{dish.name}</Text>
                <Text style={styles.itemMeta}>
                  {confirmed
                    ? `Confirmed: ${confirmed.quantity} ${confirmed.unit}${confirmed.sides ? ` + ${confirmed.sides}` : ''}`
                    : dish.reason}
                </Text>
              </View>
              <View style={{ gap: 6, alignItems: 'flex-end' }}>
                <Pressable
                  onPress={() => setEditingDish(dish)}
                  style={styles.smallPrimaryBtn}
                >
                  <Text style={styles.smallPrimaryText}>
                    {confirmed ? 'Edit' : 'Portion set'}
                  </Text>
                </Pressable>
                {confirmed ? (
                  <Pressable onPress={() => removeConfirmedPortion(dish.id)}>
                    <Text style={styles.clearLink}>Remove</Text>
                  </Pressable>
                ) : null}
              </View>
            </View>
          );
        })}
      </View>

      {/* Apollo Chart Menu Favourite / Hide */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Apollo Chart Menu (Favourite / Hide)</Text>
        <Text style={styles.sectionSub}>
          Jo pasand ho use ♥ karein; jo nahi khana chahte use chhupa dein:
        </Text>

        {chartChoices.map((choice) => {
          const isFav = prefs.favorites.includes(choice.id);
          const isHidden = prefs.hiddenChoices.includes(choice.id);

          return (
            <View
              key={choice.id}
              style={[styles.rowItem, isHidden && styles.rowHidden]}
            >
              <View style={{ flex: 1, gap: 3 }}>
                <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
                  <Badge label="Apollo Chart" tone="chart" />
                  {choice.region === 'south_indian' ? (
                    <Badge label="South Indian" tone="south" />
                  ) : null}
                </View>
                <Text style={styles.itemTitle}>{choice.title}</Text>
                <Text style={styles.itemMeta}>{choice.shortPreview}</Text>
              </View>

              <View style={styles.rowIcons}>
                <Pressable
                  onPress={() => toggleFavorite(choice.id)}
                  style={styles.iconBtn}
                >
                  <Ionicons
                    name={isFav ? 'heart' : 'heart-outline'}
                    size={21}
                    color={isFav ? '#DC2626' : COLORS.textMuted}
                  />
                </Pressable>
                <Pressable
                  onPress={() => toggleHiddenChoice(choice.id)}
                  style={[styles.iconBtn, isHidden && styles.iconBtnHidden]}
                >
                  <Ionicons
                    name={isHidden ? 'eye-off' : 'eye-outline'}
                    size={21}
                    color={isHidden ? COLORS.danger : COLORS.textMuted}
                  />
                </Pressable>
              </View>
            </View>
          );
        })}
      </View>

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
  infoCard: {
    backgroundColor: COLORS.primarySoft,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    gap: 6,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: COLORS.primaryDark,
  },
  infoLine: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  badgesLegend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 6,
  },
  sectionCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    gap: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: COLORS.text,
  },
  sectionSub: {
    fontSize: 13,
    color: COLORS.textMuted,
    lineHeight: 19,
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
  rowHidden: {
    opacity: 0.55,
    backgroundColor: COLORS.dangerSoft,
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
  },
  itemMeta: {
    fontSize: 13,
    color: COLORS.textMuted,
    lineHeight: 18,
  },
  smallPrimaryBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  smallPrimaryText: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.white,
  },
  clearLink: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.danger,
    paddingTop: 2,
  },
  rowIcons: {
    flexDirection: 'row',
    gap: 6,
  },
  iconBtn: {
    padding: 8,
    borderRadius: 10,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  iconBtnHidden: {
    borderColor: COLORS.danger,
    backgroundColor: COLORS.dangerSoft,
  },
});
