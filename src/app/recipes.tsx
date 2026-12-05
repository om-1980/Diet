import React, { useMemo, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Badge } from '../components/Badge';
import { GreenTeaNoteCard } from '../components/GreenTeaNoteCard';
import { RecipeModal } from '../components/RecipeModal';
import { FOOD_IMAGES } from '../data/foodImages';
import { DISH_RECIPES, type DishRecipe } from '../data/recipes';
import { COLORS } from '../theme/colors';

type FilterTab = 'all' | 'north_indian' | 'south_indian' | 'lunch' | 'breakfast_dinner' | 'snacks' | 'confirm';

const FILTER_CHIPS: { key: FilterTab; label: string }[] = [
  { key: 'all', label: 'Sabhi' },
  { key: 'north_indian', label: 'North Indian' },
  { key: 'south_indian', label: 'South Indian' },
  { key: 'breakfast_dinner', label: 'Breakfast / Dinner' },
  { key: 'lunch', label: 'Lunch' },
  { key: 'snacks', label: 'Drinks & Snacks' },
  { key: 'confirm', label: 'Portion Confirm' },
];

export default function RecipesScreen() {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<FilterTab>('all');
  const [activeRecipe, setActiveRecipe] = useState<DishRecipe | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DISH_RECIPES.filter((r) => {
      if (filter === 'north_indian' && r.region !== 'north_indian') return false;
      if (filter === 'south_indian' && r.region !== 'south_indian') return false;
      if (filter === 'lunch' && !r.slots.includes('lunch')) return false;
      if (
        filter === 'breakfast_dinner' &&
        !r.slots.includes('breakfast') &&
        !r.slots.includes('dinner')
      ) {
        return false;
      }
      if (
        filter === 'snacks' &&
        !r.slots.includes('mid_morning') &&
        !r.slots.includes('evening_snack') &&
        !r.slots.includes('morning') &&
        !r.slots.includes('bedtime')
      ) {
        return false;
      }
      if (filter === 'confirm' && !r.requiresPortionConfirm) return false;

      if (!q) return true;
      const haystack = `${r.title} ${r.portionText} ${r.ingredients.join(' ')} ${r.steps.join(' ')}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [query, filter]);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.searchBox}>
        <Ionicons name="search" size={20} color={COLORS.textMuted} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search karein: dal, idli, poha, chana, soup..."
          placeholderTextColor="#8B9B91"
          style={styles.searchInput}
        />
        {query ? (
          <Pressable onPress={() => setQuery('')}>
            <Ionicons name="close-circle" size={20} color={COLORS.textMuted} />
          </Pressable>
        ) : null}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsScroll}
      >
        {FILTER_CHIPS.map((chip) => {
          const active = filter === chip.key;
          return (
            <Pressable
              key={chip.key}
              onPress={() => setFilter(chip.key)}
              style={[styles.filterChip, active && styles.filterChipActive]}
            >
              <Text style={[styles.filterText, active && styles.filterTextActive]}>
                {chip.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <GreenTeaNoteCard />

      <Text style={styles.countText}>{filtered.length} recipes &amp; foods mile</Text>

      <View style={styles.list}>
        {filtered.map((recipe) => {
          const badge =
            recipe.source === 'chart'
              ? { label: 'Apollo Chart', tone: 'chart' as const }
              : recipe.source === 'suggested'
              ? { label: 'Suggested Home-style', tone: 'suggested' as const }
              : { label: 'Portion Confirm Karein', tone: 'choose' as const };

          return (
            <Pressable
              key={recipe.id}
              onPress={() => setActiveRecipe(recipe)}
              style={({ pressed }) => [styles.recipeCard, pressed && styles.pressed]}
            >
              <Image
                source={FOOD_IMAGES[recipe.imageKey]}
                style={styles.thumb}
                resizeMode="cover"
              />
              <View style={styles.cardBody}>
                <View style={styles.cardBadges}>
                  <Badge label={badge.label} tone={badge.tone} />
                  <Badge label={`${recipe.prepMinutes} min`} tone="together" />
                </View>
                <Text style={styles.cardTitle}>{recipe.title}</Text>
                <Text style={styles.cardPortion}>{recipe.portionText}</Text>
                <Text style={styles.cardTip} numberOfLines={2}>
                  {recipe.oilTip}
                </Text>
                <View style={styles.openRow}>
                  <Text style={styles.openText}>Step-by-step recipe kholein</Text>
                  <Ionicons name="arrow-forward" size={16} color={COLORS.primary} />
                </View>
              </View>
            </Pressable>
          );
        })}
      </View>

      <RecipeModal
        visible={Boolean(activeRecipe)}
        recipe={activeRecipe}
        onClose={() => setActiveRecipe(null)}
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
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1.5,
    borderColor: COLORS.border,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: COLORS.text,
  },
  chipsScroll: {
    gap: 8,
    paddingVertical: 2,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  filterTextActive: {
    color: COLORS.white,
  },
  countText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  list: {
    gap: 12,
  },
  recipeCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: COLORS.border,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
  thumb: {
    width: '100%',
    height: 140,
    backgroundColor: COLORS.surfaceMuted,
  },
  cardBody: {
    padding: 14,
    gap: 6,
  },
  cardBadges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
  },
  cardPortion: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  cardTip: {
    fontSize: 13,
    color: COLORS.textMuted,
    lineHeight: 18,
  },
  openRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  openText: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.primary,
  },
});
