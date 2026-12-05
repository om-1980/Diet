import React, { useMemo, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getImageForChoice } from '../data/foodImages';
import { findRecipeForId, type DishRecipe } from '../data/recipes';
import { COLORS } from '../theme/colors';
import type { MealChoice } from '../types/diet';
import { Badge } from './Badge';

interface ChoiceCardProps {
  choice: MealChoice;
  isSelected: boolean;
  isEaten: boolean;
  isFavorite: boolean;
  wasEatenYesterday?: boolean;
  chosenAtBreakfastToday?: boolean;
  onSelect: (summaryText: string) => void;
  onMarkEaten: (summaryText: string) => void;
  onToggleFavorite: () => void;
  onToggleHide: () => void;
  onOpenRecipe?: (recipe: DishRecipe) => void;
}

export function ChoiceCard({
  choice,
  isSelected,
  isEaten,
  isFavorite,
  wasEatenYesterday,
  chosenAtBreakfastToday,
  onSelect,
  onMarkEaten,
  onToggleFavorite,
  onToggleHide,
  onOpenRecipe,
}: ChoiceCardProps) {
  const [selectedSubs, setSelectedSubs] = useState<Record<number, string>>(() => {
    const init: Record<number, string> = {};
    choice.subChoices?.forEach((group, idx) => {
      if (group.options[0]) init[idx] = group.options[0].id;
    });
    return init;
  });

  const resolvedSummary = useMemo(() => {
    if (!choice.subChoices || choice.subChoices.length === 0) {
      return choice.shortPreview;
    }
    const parts = choice.subChoices.map((group, idx) => {
      const picked =
        group.options.find((opt) => opt.id === selectedSubs[idx]) ?? group.options[0];
      return `${picked.quantity} ${picked.name}`;
    });
    return parts.join(' + ');
  }, [choice, selectedSubs]);

  const linkedRecipe = useMemo(() => {
    if (choice.id === 'bd-south-indian-idli-upma' && selectedSubs[0] === 'si-upma') {
      return findRecipeForId('recipe-upma');
    }
    return findRecipeForId(choice.id);
  }, [choice.id, selectedSubs]);

  const imageSource = useMemo(() => {
    if (choice.id === 'bd-south-indian-idli-upma' && selectedSubs[0] === 'si-upma') {
      return getImageForChoice('confirmed-unconfirmed-oil-free-dosa', 'breakfast');
    }
    return getImageForChoice(choice.id, choice.slots[0] ?? 'lunch');
  }, [choice.id, choice.slots, selectedSubs]);

  const sourceBadge =
    choice.source === 'chart'
      ? { label: 'Apollo Chart', tone: 'chart' as const }
      : choice.source === 'suggested'
      ? { label: 'Suggested Home-style', tone: 'suggested' as const }
      : { label: 'User Confirmed', tone: 'confirmed' as const };

  return (
    <View
      style={[
        styles.card,
        isSelected && styles.cardSelected,
        isEaten && styles.cardEaten,
      ]}
    >
      {/* Food Photo Banner */}
      <Pressable
        onPress={() => {
          if (linkedRecipe && onOpenRecipe) onOpenRecipe(linkedRecipe);
        }}
        style={styles.imageWrap}
      >
        <Image source={imageSource} style={styles.foodImage} resizeMode="cover" />
        <View style={styles.imageOverlayTop}>
          <Badge label={sourceBadge.label} tone={sourceBadge.tone} />
          <View style={styles.iconActions}>
            <Pressable
              onPress={onToggleFavorite}
              accessibilityLabel="Favourite toggle"
              style={styles.iconBtn}
            >
              <Ionicons
                name={isFavorite ? 'heart' : 'heart-outline'}
                size={20}
                color={isFavorite ? '#DC2626' : COLORS.text}
              />
            </Pressable>
            <Pressable
              onPress={onToggleHide}
              accessibilityLabel="Hide dish"
              style={styles.iconBtn}
            >
              <Ionicons name="eye-off-outline" size={18} color={COLORS.text} />
            </Pressable>
          </View>
        </View>
        {linkedRecipe ? (
          <View style={styles.prepBadge}>
            <Ionicons name="time-outline" size={13} color={COLORS.white} />
            <Text style={styles.prepText}>{linkedRecipe.prepMinutes} min · Recipe dekhein</Text>
          </View>
        ) : null}
      </Pressable>

      <View style={styles.contentWrap}>
        {/* Status & Grouping Badges */}
        <View style={styles.badgesWrap}>
          {choice.grouping === 'eat_together' && (
            <Badge label="Saath mein khaayein" tone="together" />
          )}
          {choice.grouping === 'choose_one' && (
            <Badge label="Ek chunein" tone="choose" />
          )}
          {choice.region === 'south_indian' && (
            <Badge label="South Indian" tone="south" />
          )}
          {isEaten && <Badge label="Kha liya ✓" tone="eaten" />}
          {isSelected && !isEaten && <Badge label="Aaj chuna hai" tone="selected" />}
        </View>

        <Text style={styles.title}>{choice.title}</Text>

        {wasEatenYesterday ? (
          <Text style={styles.hintBanner}>Kal ye khaya tha — isliye aaj naya option upar rakha hai.</Text>
        ) : null}
        {chosenAtBreakfastToday ? (
          <Text style={styles.hintBanner}>Aaj subah ye chuna tha — isliye dinner mein alag option upar hai.</Text>
        ) : null}

        {/* Standard items list */}
        {choice.items.length > 0 && (
          <View style={styles.itemsBox}>
            {choice.items.map((item, idx) => (
              <View key={item.id} style={styles.itemRow}>
                <Text style={styles.itemBullet}>
                  {choice.grouping === 'eat_together' && idx > 0 ? '+' : '•'}
                </Text>
                <View style={styles.itemTextWrap}>
                  <Text style={styles.itemQty}>{item.quantity}</Text>
                  <Text style={styles.itemName}>{item.name}</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Interactive sub-choices (Idli OR Upma + Sambar/Dal/Veg + Chutney) */}
        {choice.subChoices?.map((group, groupIdx) => (
          <View key={group.label} style={styles.subGroup}>
            <View style={styles.subGroupHeader}>
              <Text style={styles.subGroupLabel}>{group.label}</Text>
              <Badge label="Ek chunein" tone="choose" />
            </View>
            <View style={styles.subOptionsWrap}>
              {group.options.map((opt) => {
                const active = (selectedSubs[groupIdx] ?? group.options[0]?.id) === opt.id;
                return (
                  <Pressable
                    key={opt.id}
                    onPress={() =>
                      setSelectedSubs((prev) => ({ ...prev, [groupIdx]: opt.id }))
                    }
                    style={({ pressed }) => [
                      styles.subPill,
                      active && styles.subPillActive,
                      pressed && styles.pressedScale,
                    ]}
                  >
                    <Text style={[styles.subPillQty, active && styles.subPillTextActive]}>
                      {opt.quantity}
                    </Text>
                    <Text style={[styles.subPillName, active && styles.subPillTextActive]}>
                      {opt.name}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        ))}

        {choice.tip ? <Text style={styles.tipText}>{choice.tip}</Text> : null}

        {linkedRecipe && onOpenRecipe ? (
          <Pressable
            onPress={() => onOpenRecipe(linkedRecipe)}
            style={({ pressed }) => [styles.recipeBtn, pressed && styles.pressedScale]}
          >
            <Ionicons name="book-outline" size={17} color={COLORS.teal} />
            <Text style={styles.recipeBtnText}>Banane ka Tareeqa (Recipe Dekhein)</Text>
            <Ionicons name="chevron-forward" size={16} color={COLORS.teal} />
          </Pressable>
        ) : null}

        {/* Primary Action Buttons */}
        <View style={styles.actionsRow}>
          <Pressable
            onPress={() => onSelect(resolvedSummary)}
            style={({ pressed }) => [
              styles.selectBtn,
              isSelected && styles.selectBtnActive,
              pressed && styles.pressedScale,
            ]}
          >
            <Ionicons
              name={isSelected ? 'checkmark-circle' : 'restaurant-outline'}
              size={18}
              color={isSelected ? COLORS.white : COLORS.primaryDark}
            />
            <Text style={[styles.selectBtnText, isSelected && styles.selectBtnTextActive]}>
              {isSelected ? 'Chuna hua (Badlein)' : 'Aaj ye khaunga'}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => onMarkEaten(resolvedSummary)}
            style={({ pressed }) => [
              styles.eatenBtn,
              isEaten && styles.eatenBtnActive,
              pressed && styles.pressedScale,
            ]}
          >
            <Ionicons
              name={isEaten ? 'checkmark-done-circle' : 'checkmark-circle-outline'}
              size={18}
              color={COLORS.white}
            />
            <Text style={styles.eatenBtnText}>
              {isEaten ? 'Kha liya ✓' : 'Kha liya'}
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: COLORS.border,
  },
  cardSelected: {
    borderColor: COLORS.primary,
    backgroundColor: '#F3FAF6',
  },
  cardEaten: {
    borderColor: '#16A34A',
    backgroundColor: '#F0FDF4',
  },
  imageWrap: {
    position: 'relative',
    width: '100%',
    height: 156,
    backgroundColor: COLORS.surfaceMuted,
  },
  foodImage: {
    width: '100%',
    height: '100%',
  },
  imageOverlayTop: {
    position: 'absolute',
    top: 10,
    left: 10,
    right: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  prepBadge: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(19, 32, 24, 0.78)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  prepText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '700',
  },
  iconActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  contentWrap: {
    padding: 15,
    gap: 10,
  },
  badgesWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text,
    lineHeight: 26,
  },
  hintBanner: {
    fontSize: 13,
    color: COLORS.amber,
    backgroundColor: COLORS.amberSoft,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    fontWeight: '600',
  },
  itemsBox: {
    backgroundColor: COLORS.bg,
    borderRadius: 12,
    padding: 12,
    gap: 8,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  itemBullet: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.primary,
    lineHeight: 24,
  },
  itemTextWrap: {
    flex: 1,
  },
  itemQty: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  itemName: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
  },
  subGroup: {
    backgroundColor: COLORS.bg,
    borderRadius: 12,
    padding: 12,
    gap: 8,
  },
  subGroupHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  subGroupLabel: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.text,
  },
  subOptionsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  subPill: {
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: COLORS.surface,
  },
  subPillActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primarySoft,
  },
  subPillQty: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  subPillName: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  subPillTextActive: {
    color: COLORS.primaryDark,
  },
  tipText: {
    fontSize: 13,
    color: COLORS.textMuted,
    fontStyle: 'italic',
  },
  recipeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.tealSoft,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  recipeBtnText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.teal,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 2,
  },
  selectBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 13,
    paddingHorizontal: 10,
    borderRadius: 14,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
  },
  selectBtnActive: {
    backgroundColor: COLORS.primary,
  },
  selectBtnText: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  selectBtnTextActive: {
    color: COLORS.white,
  },
  eatenBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 13,
    paddingHorizontal: 10,
    borderRadius: 14,
    backgroundColor: '#15803D',
  },
  eatenBtnActive: {
    backgroundColor: '#166534',
  },
  eatenBtnText: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.white,
  },
  pressedScale: {
    opacity: 0.88,
    transform: [{ scale: 0.985 }],
  },
});
