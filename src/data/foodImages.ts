import type { ImageSourcePropType } from 'react-native';
import type { FoodImageKey } from './recipes';
import type { MealSlotId } from '../types/diet';

export const FOOD_IMAGES: Record<FoodImageKey, ImageSourcePropType> = {
  'skimmed-milk': require('../../assets/foods/skimmed-milk.jpg'),
  'sandwich-sprouts': require('../../assets/foods/sandwich-sprouts.jpg'),
  'toast-oats': require('../../assets/foods/toast-oats.jpg'),
  'idli-sambar': require('../../assets/foods/idli-sambar.jpg'),
  'upma-dosa': require('../../assets/foods/upma-dosa.jpg'),
  'midmorning-chaas': require('../../assets/foods/midmorning-chaas.jpg'),
  'lunch-thali': require('../../assets/foods/lunch-thali.jpg'),
  'lunch-rajma-rice': require('../../assets/foods/lunch-rajma-rice.jpg'),
  'evening-chana': require('../../assets/foods/evening-chana.jpg'),
  'soup-rasam': require('../../assets/foods/soup-rasam.jpg'),
  'chilla-poha': require('../../assets/foods/chilla-poha.jpg'),
};

const CHOICE_IMAGE_MAP: Record<string, FoodImageKey> = {
  'morning-skimmed-milk': 'skimmed-milk',
  'bedtime-skimmed-milk': 'skimmed-milk',
  'bd-sandwich-sprouts': 'sandwich-sprouts',
  'bd-veg-toast-oats': 'toast-oats',
  'bd-south-indian-idli-upma': 'idli-sambar',
  'lunch-preset-phulka-moong-bhindi': 'lunch-thali',
  'lunch-preset-rice-arhar-lauki': 'lunch-thali',
  'lunch-preset-combo-masoor-beans': 'lunch-thali',
  'lunch-preset-phulka-masoor-tori': 'lunch-thali',
  'lunch-preset-phulka-arhar-gobhi': 'lunch-thali',
  'lunch-preset-rice-moong-mixed': 'lunch-thali',
  'lunch-suggested-rice-rajma-tori': 'lunch-rajma-rice',
  'lunch-suggested-phulka-chana-gobhi': 'lunch-rajma-rice',
  'lunch-south-indian-rice-rasam-beans': 'soup-rasam',
  'ev-milk-roasted-chana': 'evening-chana',
  'ev-milk-veg-sandwich': 'toast-oats',
  'ev-milk-biscuits': 'skimmed-milk',
  'ev-milk-sundal': 'evening-chana',
  'confirmed-unconfirmed-dry-phulka-dal-sabzi': 'lunch-thali',
  'confirmed-unconfirmed-besan-chilla': 'chilla-poha',
  'confirmed-unconfirmed-moong-chilla': 'chilla-poha',
  'confirmed-unconfirmed-poha': 'chilla-poha',
  'confirmed-unconfirmed-namkeen-daliya': 'chilla-poha',
  'confirmed-unconfirmed-stuffed-phulka': 'lunch-thali',
  'confirmed-unconfirmed-oil-free-dosa': 'upma-dosa',
};

const SLOT_IMAGE_MAP: Record<MealSlotId, FoodImageKey> = {
  morning: 'skimmed-milk',
  breakfast: 'sandwich-sprouts',
  mid_morning: 'midmorning-chaas',
  lunch: 'lunch-thali',
  evening_snack: 'evening-chana',
  dinner: 'toast-oats',
  bedtime: 'skimmed-milk',
};

export function getImageForChoice(choiceId: string, fallbackSlot: MealSlotId = 'lunch'): ImageSourcePropType {
  const key = CHOICE_IMAGE_MAP[choiceId] ?? SLOT_IMAGE_MAP[fallbackSlot];
  return FOOD_IMAGES[key];
}

export function getImageForSlot(slotId: MealSlotId): ImageSourcePropType {
  return FOOD_IMAGES[SLOT_IMAGE_MAP[slotId]];
}
