import React, { useState } from 'react';
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { FOOD_IMAGES } from '../data/foodImages';
import type { DishRecipe } from '../data/recipes';
import { COLORS } from '../theme/colors';
import { Badge } from './Badge';

interface RecipeModalProps {
  visible: boolean;
  recipe: DishRecipe | null;
  onClose: () => void;
}

function RecipeContent({
  recipe,
  onClose,
}: {
  recipe: DishRecipe;
  onClose: () => void;
}) {
  const [doneSteps, setDoneSteps] = useState<number[]>([]);

  const toggleStep = (idx: number) => {
    setDoneSteps((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const sourceBadge =
    recipe.source === 'chart'
      ? { label: 'Apollo Chart', tone: 'chart' as const }
      : recipe.source === 'suggested'
      ? { label: 'Suggested Home-style', tone: 'suggested' as const }
      : { label: 'Portion Confirm Karein', tone: 'choose' as const };

  return (
    <View style={styles.sheet}>
      <View style={styles.handle} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollBody}>
        <Image source={FOOD_IMAGES[recipe.imageKey]} style={styles.heroImage} resizeMode="cover" />

        <View style={styles.badgesRow}>
          <Badge label={sourceBadge.label} tone={sourceBadge.tone} />
          <Badge label={`${recipe.prepMinutes} min`} tone="together" />
          {recipe.region === 'south_indian' ? (
            <Badge label="South Indian" tone="south" />
          ) : null}
        </View>

        <Text style={styles.title}>{recipe.title}</Text>
        <Text style={styles.portion}>Portion: {recipe.portionText}</Text>

        <View style={styles.tipBox}>
          <Ionicons name="sparkles-outline" size={18} color={COLORS.primaryDark} />
          <Text style={styles.tipText}>{recipe.oilTip}</Text>
        </View>

        <Text style={styles.sectionTitle}>Saamaan (Ingredients)</Text>
        <View style={styles.listBox}>
          {recipe.ingredients.map((ing) => (
            <View key={ing} style={styles.ingRow}>
              <Text style={styles.bullet}>•</Text>
              <Text style={styles.ingText}>{ing}</Text>
            </View>
          ))}
        </View>

        <View style={styles.stepsHeader}>
          <Text style={styles.sectionTitle}>Banane ka Tareeqa (Procedure)</Text>
          <Text style={styles.stepsProgress}>
            {doneSteps.length}/{recipe.steps.length} done
          </Text>
        </View>

        <View style={styles.stepsList}>
          {recipe.steps.map((stepText, idx) => {
            const done = doneSteps.includes(idx);
            return (
              <Pressable
                key={stepText}
                onPress={() => toggleStep(idx)}
                style={[styles.stepRow, done && styles.stepRowDone]}
              >
                <View style={[styles.stepNum, done && styles.stepNumDone]}>
                  {done ? (
                    <Ionicons name="checkmark" size={16} color={COLORS.white} />
                  ) : (
                    <Text style={styles.stepNumText}>{idx + 1}</Text>
                  )}
                </View>
                <Text style={[styles.stepText, done && styles.stepTextDone]}>
                  {stepText}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      <Pressable onPress={onClose} style={styles.closeBtn}>
        <Text style={styles.closeBtnText}>Band Karein</Text>
      </Pressable>
    </View>
  );
}

export function RecipeModal({ visible, recipe, onClose }: RecipeModalProps) {
  if (!visible || !recipe) return null;

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <RecipeContent key={recipe.id} recipe={recipe} onClose={onClose} />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(19, 32, 24, 0.5)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 18,
    gap: 10,
  },
  handle: {
    width: 44,
    height: 5,
    borderRadius: 999,
    backgroundColor: COLORS.border,
    alignSelf: 'center',
  },
  scrollBody: {
    gap: 10,
    paddingBottom: 12,
  },
  heroImage: {
    width: '100%',
    height: 190,
    borderRadius: 16,
    backgroundColor: COLORS.surfaceMuted,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  title: {
    fontSize: 21,
    fontWeight: '900',
    color: COLORS.text,
  },
  portion: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  tipBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.primarySoft,
    borderRadius: 12,
    padding: 11,
  },
  tipText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primaryDark,
    lineHeight: 19,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: COLORS.text,
    marginTop: 4,
  },
  listBox: {
    backgroundColor: COLORS.bg,
    borderRadius: 12,
    padding: 12,
    gap: 6,
  },
  ingRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'flex-start',
  },
  bullet: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.primary,
  },
  ingText: {
    flex: 1,
    fontSize: 14,
    color: COLORS.text,
    lineHeight: 20,
  },
  stepsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stepsProgress: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.primary,
  },
  stepsList: {
    gap: 8,
  },
  stepRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
    backgroundColor: COLORS.bg,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  stepRowDone: {
    backgroundColor: '#F0FDF4',
    borderColor: '#86EFAC',
  },
  stepNum: {
    width: 26,
    height: 26,
    borderRadius: 999,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumDone: {
    backgroundColor: '#16A34A',
  },
  stepNumText: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  stepText: {
    flex: 1,
    fontSize: 14,
    color: COLORS.text,
    lineHeight: 20,
  },
  stepTextDone: {
    color: COLORS.textMuted,
    textDecorationLine: 'line-through',
  },
  closeBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  closeBtnText: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.white,
  },
});
