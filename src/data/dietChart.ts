import type {
  LunchPartOption,
  MealChoice,
  MealSlotId,
  MealSlotMeta,
  MidMorningOption,
  ReminderConfig,
  UnconfirmedDish,
} from '../types/diet';

export const CHART_MEASUREMENTS = {
  cupMl: 150,
  glassMl: 200,
  timezone: 'Asia/Kolkata',
  excludedItems: ['eggs', 'meat', 'fish', 'tea', 'coffee'],
} as const;

export const MEAL_SLOTS_ORDER: MealSlotId[] = [
  'morning',
  'breakfast',
  'mid_morning',
  'lunch',
  'evening_snack',
  'dinner',
  'bedtime',
];

export const MEAL_SLOTS: Record<MealSlotId, MealSlotMeta> = {
  morning: {
    id: 'morning',
    title: 'Morning',
    hinglishLabel: 'Subah uthne ke baad',
    defaultHour: 6,
    defaultMinute: 0,
    isSingleOptionOnly: true,
    helperText: 'Chart mein sirf ek approved option hai — bina extra items ke seedha follow karein.',
  },
  breakfast: {
    id: 'breakfast',
    title: 'Breakfast',
    hinglishLabel: 'Subah ka nashta',
    defaultHour: 8,
    defaultMinute: 30,
    isSingleOptionOnly: false,
    helperText: 'Breakfast aur Dinner ka menu pool same hai. Jo subah khayein, raat ko alag option upar milega.',
  },
  mid_morning: {
    id: 'mid_morning',
    title: 'Mid-morning',
    hinglishLabel: 'Nashte aur lunch ke beech',
    defaultHour: 10,
    defaultMinute: 30,
    isSingleOptionOnly: false,
    helperText: 'Ek drink (200 ml glass) aur ek snack apni pasand se mix-and-match karein.',
  },
  lunch: {
    id: 'lunch',
    title: 'Lunch',
    hinglishLabel: 'Dopahar ka khana',
    defaultHour: 13,
    defaultMinute: 0,
    isSingleOptionOnly: false,
    helperText: 'Preset thali chunein ya khud apni plate banayein. Baaki lunch portions saath mein zaroor dekhein.',
  },
  evening_snack: {
    id: 'evening_snack',
    title: 'Evening snack',
    hinglishLabel: 'Shaam ka nashta',
    defaultHour: 16,
    defaultMinute: 0,
    isSingleOptionOnly: false,
    helperText: '150 ml skimmed milk ke saath neeche diye options mein se koi EK chunein.',
  },
  dinner: {
    id: 'dinner',
    title: 'Dinner',
    hinglishLabel: 'Raat ka khana',
    defaultHour: 20,
    defaultMinute: 0,
    isSingleOptionOnly: false,
    helperText: 'Breakfast aur Dinner same chart pool share karte hain. Aaj ka breakfast option neeche rakha gaya hai.',
  },
  bedtime: {
    id: 'bedtime',
    title: 'Bedtime',
    hinglishLabel: 'Sone se pehle',
    defaultHour: 21,
    defaultMinute: 0,
    isSingleOptionOnly: true,
    helperText: 'Chart mein sirf ek approved bedtime option hai — 150 ml skimmed milk.',
  },
};

export function createDefaultReminders(): Record<MealSlotId, ReminderConfig> {
  return {
    morning: { slotId: 'morning', enabled: true, hour: 6, minute: 0 },
    breakfast: { slotId: 'breakfast', enabled: true, hour: 8, minute: 30 },
    mid_morning: { slotId: 'mid_morning', enabled: true, hour: 10, minute: 30 },
    lunch: { slotId: 'lunch', enabled: true, hour: 13, minute: 0 },
    evening_snack: { slotId: 'evening_snack', enabled: true, hour: 16, minute: 0 },
    dinner: { slotId: 'dinner', enabled: true, hour: 20, minute: 0 },
    bedtime: { slotId: 'bedtime', enabled: true, hour: 21, minute: 0 },
  };
}

/**
 * Complete meal choices for Morning, Breakfast/Dinner shared pool, Lunch presets, Evening snack, and Bedtime.
 * Every quantity uses chart units: 1 cup = 150 ml, 1 glass = 200 ml, cooked portions for rice/dal/sabzi/oats/upma.
 */
export const STARTER_MEAL_CHOICES: MealChoice[] = [
  // 6:00 AM Morning (single plain chart option)
  {
    id: 'morning-skimmed-milk',
    slots: ['morning'],
    title: 'Skimmed Milk',
    shortPreview: '150 ml skimmed milk',
    region: 'neutral',
    source: 'chart',
    grouping: 'single_item',
    items: [
      { id: 'milk-150', name: 'Skimmed milk', quantity: '150 ml (1 cup)' },
    ],
  },

  // 8:30 AM Breakfast & 8:00 PM Dinner shared pool
  {
    id: 'bd-sandwich-sprouts',
    slots: ['breakfast', 'dinner'],
    title: 'Kheera-Tamatar Sandwich + Moong Sprouts',
    shortPreview: '2 bread slice kheera-tamatar sandwich + 1 cup moong sprouts',
    region: 'north_indian',
    source: 'chart',
    grouping: 'eat_together',
    items: [
      {
        id: 'ww-sandwich',
        name: 'Whole-wheat bread kheera-tamatar sandwich',
        quantity: '2 slices',
      },
      {
        id: 'moong-sprouts',
        name: 'Cooked moong sprouts',
        quantity: '1 cup (150 ml)',
      },
    ],
  },
  {
    id: 'bd-veg-toast-oats',
    slots: ['breakfast', 'dinner'],
    title: 'Vegetable Toast + Oats Porridge',
    shortPreview: '2 veg toast slices + 1 cup prepared oats porridge',
    region: 'north_indian',
    source: 'chart',
    grouping: 'eat_together',
    items: [
      {
        id: 'veg-toast',
        name: 'Whole-wheat vegetable toast',
        quantity: '2 slices',
      },
      {
        id: 'oats-porridge',
        name: 'Prepared oats porridge',
        quantity: '1 cup (150 ml)',
      },
    ],
  },
  {
    id: 'bd-south-indian-idli-upma',
    slots: ['breakfast', 'dinner'],
    title: 'Idli ya Upma + Sambar/Dal/Veg + Chutney',
    shortPreview: '3 idlis ya 1½ cup cooked upma + 1 cup sambar + 1 tsp chutney',
    region: 'south_indian',
    source: 'chart',
    grouping: 'eat_together',
    items: [],
    subChoices: [
      {
        label: 'Main (Ek chunein)',
        rule: 'choose_one',
        options: [
          { id: 'si-idli', name: 'Idlis', quantity: '3 pieces' },
          { id: 'si-upma', name: 'Cooked upma', quantity: '1½ cups (225 ml)' },
        ],
      },
      {
        label: 'Saath mein side (Ek chunein)',
        rule: 'choose_one',
        options: [
          { id: 'si-sambar', name: 'Sambar', quantity: '1 cup (150 ml)' },
          { id: 'si-dal', name: 'Dal', quantity: '1 cup (150 ml)' },
          { id: 'si-veg', name: 'Cooked vegetables', quantity: '1 cup (150 ml)' },
        ],
      },
      {
        label: 'Chutney (Ek chunein)',
        rule: 'choose_one',
        options: [
          { id: 'si-chutney-tom', name: 'Tomato chutney', quantity: '1 teaspoon' },
          { id: 'si-chutney-oni', name: 'Onion chutney', quantity: '1 teaspoon' },
          { id: 'si-chutney-mint', name: 'Mint chutney', quantity: '1 teaspoon' },
        ],
      },
    ],
    tip: 'Main mein se 1 aur side + chutney saath mein khaayein.',
  },

  // 1:00 PM Lunch presets (North Indian first, plus suggested rajma/kala chana & South Indian rasam preset)
  {
    id: 'lunch-preset-phulka-moong-bhindi',
    slots: ['lunch'],
    title: '2 Phulke + Moong Dal + Bhindi',
    shortPreview: '2 phulke + 1 cup moong dal + 1 cup bhindi',
    region: 'north_indian',
    source: 'chart',
    grouping: 'eat_together',
    items: [
      { id: 'g-2phulka', name: 'Dry phulke', quantity: '2 pieces' },
      { id: 'd-moong', name: 'Cooked moong dal', quantity: '1 cup (150 ml)' },
      { id: 's-bhindi', name: 'Cooked bhindi sabzi', quantity: '1 cup (150 ml)' },
    ],
  },
  {
    id: 'lunch-preset-rice-arhar-lauki',
    slots: ['lunch'],
    title: 'Chawal + Arhar Dal + Lauki',
    shortPreview: '1 cup chawal + 1 cup arhar dal + 1 cup lauki',
    region: 'north_indian',
    source: 'chart',
    grouping: 'eat_together',
    items: [
      { id: 'g-rice', name: 'Cooked rice (chawal)', quantity: '1 cup (150 ml)' },
      { id: 'd-arhar', name: 'Cooked arhar dal', quantity: '1 cup (150 ml)' },
      { id: 's-lauki', name: 'Cooked lauki sabzi', quantity: '1 cup (150 ml)' },
    ],
  },
  {
    id: 'lunch-preset-combo-masoor-beans',
    slots: ['lunch'],
    title: '1 Phulka + ½ Cup Chawal + Masoor Dal + Beans',
    shortPreview: '1 phulka + ½ cup chawal + 1 cup masoor dal + 1 cup beans',
    region: 'north_indian',
    source: 'chart',
    grouping: 'eat_together',
    items: [
      { id: 'g-combo', name: 'Dry phulka + cooked rice', quantity: '1 phulka + ½ cup (75 ml) rice' },
      { id: 'd-masoor', name: 'Cooked masoor dal', quantity: '1 cup (150 ml)' },
      { id: 's-beans', name: 'Cooked beans sabzi', quantity: '1 cup (150 ml)' },
    ],
  },
  {
    id: 'lunch-preset-phulka-masoor-tori',
    slots: ['lunch'],
    title: '2 Phulke + Masoor Dal + Tori',
    shortPreview: '2 phulke + 1 cup masoor dal + 1 cup tori',
    region: 'north_indian',
    source: 'chart',
    grouping: 'eat_together',
    items: [
      { id: 'g-2phulka-t', name: 'Dry phulke', quantity: '2 pieces' },
      { id: 'd-masoor-t', name: 'Cooked masoor dal', quantity: '1 cup (150 ml)' },
      { id: 's-tori-t', name: 'Cooked tori sabzi', quantity: '1 cup (150 ml)' },
    ],
  },
  {
    id: 'lunch-preset-phulka-arhar-gobhi',
    slots: ['lunch'],
    title: '2 Phulke + Arhar Dal + Gobhi',
    shortPreview: '2 phulke + 1 cup arhar dal + 1 cup gobhi',
    region: 'north_indian',
    source: 'chart',
    grouping: 'eat_together',
    items: [
      { id: 'g-2phulka-g', name: 'Dry phulke', quantity: '2 pieces' },
      { id: 'd-arhar-g', name: 'Cooked arhar dal', quantity: '1 cup (150 ml)' },
      { id: 's-gobhi-g', name: 'Cooked gobhi sabzi', quantity: '1 cup (150 ml)' },
    ],
  },
  {
    id: 'lunch-preset-rice-moong-mixed',
    slots: ['lunch'],
    title: '1 Cup Chawal + Moong Dal + Mixed Sabzi',
    shortPreview: '1 cup chawal + 1 cup moong dal + 1 cup mixed sabzi',
    region: 'north_indian',
    source: 'chart',
    grouping: 'eat_together',
    items: [
      { id: 'g-rice-m', name: 'Cooked rice (chawal)', quantity: '1 cup (150 ml)' },
      { id: 'd-moong-m', name: 'Cooked moong dal', quantity: '1 cup (150 ml)' },
      { id: 's-mixed-m', name: 'Cooked mixed sabzi', quantity: '1 cup (150 ml)' },
    ],
  },
  {
    id: 'lunch-suggested-rice-rajma-tori',
    slots: ['lunch'],
    title: '1 Cup Chawal + Low-oil Rajma + Tori',
    shortPreview: '1 cup chawal + 1 cup low-oil rajma + 1 cup tori',
    region: 'north_indian',
    source: 'suggested',
    grouping: 'eat_together',
    items: [
      { id: 'g-rice-r', name: 'Cooked rice (chawal)', quantity: '1 cup (150 ml)' },
      { id: 'd-rajma', name: 'Low-oil rajma (cooked)', quantity: '1 cup (150 ml)' },
      { id: 's-tori', name: 'Cooked tori sabzi', quantity: '1 cup (150 ml)' },
    ],
    tip: 'Suggested North Indian variation — kam tel mein bana rajma (review mein approve karein).',
  },
  {
    id: 'lunch-suggested-phulka-chana-gobhi',
    slots: ['lunch'],
    title: '2 Phulke + Low-oil Kala Chana + Gobhi',
    shortPreview: '2 phulke + 1 cup low-oil kala chana + 1 cup gobhi',
    region: 'north_indian',
    source: 'suggested',
    grouping: 'eat_together',
    items: [
      { id: 'g-2phulka-c', name: 'Dry phulke', quantity: '2 pieces' },
      { id: 'd-kala-chana', name: 'Low-oil kala chana (cooked)', quantity: '1 cup (150 ml)' },
      { id: 's-gobhi', name: 'Cooked gobhi sabzi', quantity: '1 cup (150 ml)' },
    ],
    tip: 'Suggested North Indian variation — kam tel mein bana kala chana.',
  },
  {
    id: 'lunch-south-indian-rice-rasam-beans',
    slots: ['lunch'],
    title: 'Chawal + Rasam + Beans Sabzi',
    shortPreview: '1 cup chawal + 1 cup rasam + 1 cup beans',
    region: 'south_indian',
    source: 'chart',
    grouping: 'eat_together',
    items: [
      { id: 'g-si-rice', name: 'Cooked rice', quantity: '1 cup (150 ml)' },
      { id: 'd-rasam', name: 'Rasam', quantity: '1 cup (150 ml)' },
      { id: 's-si-beans', name: 'Cooked beans sabzi', quantity: '1 cup (150 ml)' },
    ],
  },

  // 4:00 PM Evening Snack: 150 ml skimmed milk + ONE of 4 choices
  {
    id: 'ev-milk-roasted-chana',
    slots: ['evening_snack'],
    title: 'Skimmed Milk + Roasted Chana',
    shortPreview: '150 ml skimmed milk + 1 cup roasted chana',
    region: 'north_indian',
    source: 'chart',
    grouping: 'eat_together',
    items: [
      { id: 'ev-milk-1', name: 'Skimmed milk', quantity: '150 ml (1 cup)' },
      { id: 'ev-chana', name: 'Roasted chana', quantity: '1 level chart cup (150 ml)' },
    ],
  },
  {
    id: 'ev-milk-veg-sandwich',
    slots: ['evening_snack'],
    title: 'Skimmed Milk + Vegetable Sandwich / Toast',
    shortPreview: '150 ml skimmed milk + 2-slice veg sandwich/toast',
    region: 'north_indian',
    source: 'chart',
    grouping: 'eat_together',
    items: [
      { id: 'ev-milk-2', name: 'Skimmed milk', quantity: '150 ml (1 cup)' },
      { id: 'ev-toast', name: 'Whole-wheat vegetable sandwich / toast', quantity: '2 slices' },
    ],
  },
  {
    id: 'ev-milk-biscuits',
    slots: ['evening_snack'],
    title: 'Skimmed Milk + Marie / Arrowroot Biscuits',
    shortPreview: '150 ml skimmed milk + 2 Marie/arrowroot biscuits',
    region: 'north_indian',
    source: 'chart',
    grouping: 'eat_together',
    items: [
      { id: 'ev-milk-3', name: 'Skimmed milk', quantity: '150 ml (1 cup)' },
      { id: 'ev-biscuit', name: 'Marie or arrowroot biscuits', quantity: '2 biscuits' },
    ],
  },
  {
    id: 'ev-milk-sundal',
    slots: ['evening_snack'],
    title: 'Skimmed Milk + Sundal',
    shortPreview: '150 ml skimmed milk + 1 cup sundal',
    region: 'south_indian',
    source: 'chart',
    grouping: 'eat_together',
    items: [
      { id: 'ev-milk-4', name: 'Skimmed milk', quantity: '150 ml (1 cup)' },
      { id: 'ev-sundal', name: 'Sundal', quantity: '1 cup (150 ml)' },
    ],
  },

  // 9:00 PM Bedtime (single plain chart option)
  {
    id: 'bedtime-skimmed-milk',
    slots: ['bedtime'],
    title: 'Skimmed Milk',
    shortPreview: '150 ml skimmed milk',
    region: 'neutral',
    source: 'chart',
    grouping: 'single_item',
    items: [
      { id: 'bed-milk-150', name: 'Skimmed milk', quantity: '150 ml (1 cup)' },
    ],
  },
];

export const MID_MORNING_DRINKS: MidMorningOption[] = [
  {
    id: 'mm-drink-chaas',
    name: 'Diluted chaas',
    quantity: '200 ml (1 glass)',
    category: 'drink',
    source: 'chart',
    region: 'north_indian',
  },
  {
    id: 'mm-drink-nimbu',
    name: 'Nimbu paani',
    quantity: '200 ml (1 glass)',
    category: 'drink',
    source: 'chart',
    region: 'north_indian',
  },
  {
    id: 'mm-drink-tomato',
    name: 'Tomato juice',
    quantity: '200 ml (1 glass)',
    category: 'drink',
    source: 'chart',
    region: 'neutral',
  },
];

export const MID_MORNING_SNACKS: MidMorningOption[] = [
  {
    id: 'mm-snack-salad',
    name: 'Fresh salad',
    quantity: '1 cup (150 ml)',
    category: 'snack',
    source: 'chart',
    region: 'north_indian',
  },
  {
    id: 'mm-snack-biscuits',
    name: 'Marie / digestive biscuits',
    quantity: '2 biscuits',
    category: 'snack',
    source: 'chart',
    region: 'neutral',
  },
];

export const LUNCH_GRAINS: LunchPartOption[] = [
  {
    id: 'grain-2-phulke',
    name: 'Dry phulke',
    quantity: '2 pieces',
    category: 'grain',
    source: 'chart',
    region: 'north_indian',
  },
  {
    id: 'grain-1-cup-rice',
    name: 'Cooked rice (chawal)',
    quantity: '1 cup (150 ml)',
    category: 'grain',
    source: 'chart',
    region: 'neutral',
  },
  {
    id: 'grain-phulka-half-rice',
    name: 'Dry phulka + cooked rice',
    quantity: '1 phulka + ½ cup (75 ml) rice',
    category: 'grain',
    source: 'chart',
    region: 'north_indian',
  },
];

export const LUNCH_DALS: LunchPartOption[] = [
  {
    id: 'dal-moong',
    name: 'Cooked moong dal',
    quantity: '1 cup (150 ml)',
    category: 'dal',
    source: 'chart',
    region: 'north_indian',
  },
  {
    id: 'dal-masoor',
    name: 'Cooked masoor dal',
    quantity: '1 cup (150 ml)',
    category: 'dal',
    source: 'chart',
    region: 'north_indian',
  },
  {
    id: 'dal-arhar',
    name: 'Cooked arhar dal',
    quantity: '1 cup (150 ml)',
    category: 'dal',
    source: 'chart',
    region: 'north_indian',
  },
  {
    id: 'dal-rajma',
    name: 'Low-oil rajma (cooked)',
    quantity: '1 cup (150 ml)',
    category: 'dal',
    source: 'suggested',
    region: 'north_indian',
    requiresReview: true,
  },
  {
    id: 'dal-kala-chana',
    name: 'Low-oil kala chana (cooked)',
    quantity: '1 cup (150 ml)',
    category: 'dal',
    source: 'suggested',
    region: 'north_indian',
    requiresReview: true,
  },
];

export const LUNCH_SABZIS: LunchPartOption[] = [
  { id: 'sabzi-bhindi', name: 'Bhindi', quantity: '1 cup cooked (150 ml)', category: 'sabzi', source: 'chart', region: 'north_indian' },
  { id: 'sabzi-lauki', name: 'Lauki', quantity: '1 cup cooked (150 ml)', category: 'sabzi', source: 'chart', region: 'north_indian' },
  { id: 'sabzi-tori', name: 'Tori', quantity: '1 cup cooked (150 ml)', category: 'sabzi', source: 'chart', region: 'north_indian' },
  { id: 'sabzi-gobhi', name: 'Gobhi', quantity: '1 cup cooked (150 ml)', category: 'sabzi', source: 'chart', region: 'north_indian' },
  { id: 'sabzi-beans', name: 'Beans', quantity: '1 cup cooked (150 ml)', category: 'sabzi', source: 'chart', region: 'neutral' },
  { id: 'sabzi-mixed', name: 'Mixed sabzi', quantity: '1 cup cooked (150 ml)', category: 'sabzi', source: 'chart', region: 'north_indian' },
];

export const LUNCH_BAAKI_PORTIONS: LunchPartOption[] = [
  {
    id: 'extra-leafy-sabzi',
    name: 'Leafy sabzi (saag / palak / methi)',
    quantity: '1 cup cooked (150 ml)',
    category: 'extra',
    source: 'chart',
    region: 'north_indian',
  },
  {
    id: 'extra-salad',
    name: 'Fresh salad',
    quantity: '2–3 cups (300–450 ml)',
    category: 'extra',
    source: 'chart',
    region: 'neutral',
  },
  {
    id: 'extra-dahi-chaas',
    name: 'Plain dahi or chaas',
    quantity: '1 cup (150 ml)',
    category: 'extra',
    source: 'chart',
    region: 'north_indian',
  },
  {
    id: 'extra-fruit',
    name: 'Permitted fruit (apple, guava, or pear)',
    quantity: '100 g (1 fruit)',
    category: 'extra',
    source: 'chart',
    region: 'neutral',
  },
  {
    id: 'extra-veg-soup',
    name: 'Clear vegetable soup',
    quantity: '1 cup (150 ml)',
    category: 'extra',
    source: 'chart',
    region: 'neutral',
  },
  {
    id: 'extra-rasam',
    name: 'Rasam',
    quantity: '1 cup (150 ml)',
    category: 'extra',
    source: 'chart',
    region: 'south_indian',
  },
];

/**
 * Unconfirmed Breakfast / Dinner dishes whose serving sizes are unclear or absent from the chart.
 * Never invent a portion; user must enter a confirmed portion before they appear in meal suggestions.
 */
export const UNCONFIRMED_DISHES: UnconfirmedDish[] = [
  {
    id: 'unconfirmed-dry-phulka-dal-sabzi',
    name: 'Dry phulka with dal or sabzi',
    region: 'north_indian',
    reason: 'Breakfast/Dinner ke liye exact phulke aur dal/sabzi ki maatra chart mein clear nahi hai.',
    defaultUnit: 'phulke',
    suggestedSidesPlaceholder: 'e.g. 1 cup cooked moong dal ya sabzi',
  },
  {
    id: 'unconfirmed-besan-chilla',
    name: 'Besan chilla',
    region: 'north_indian',
    reason: 'Chart mein besan chilla ki ginti/size confirm nahi hai.',
    defaultUnit: 'pieces',
    suggestedSidesPlaceholder: 'e.g. 1 tsp mint chutney',
  },
  {
    id: 'unconfirmed-moong-chilla',
    name: 'Moong chilla',
    region: 'north_indian',
    reason: 'Chart mein moong chilla ki ginti/size confirm nahi hai.',
    defaultUnit: 'pieces',
    suggestedSidesPlaceholder: 'e.g. 1 tsp mint chutney',
  },
  {
    id: 'unconfirmed-poha',
    name: 'Poha',
    region: 'north_indian',
    reason: 'Chart mein poha ke cooked cups confirm nahi hain.',
    defaultUnit: 'cups (150 ml)',
    suggestedSidesPlaceholder: 'e.g. 1 cup salad ya nimbu',
  },
  {
    id: 'unconfirmed-namkeen-daliya',
    name: 'Namkeen daliya',
    region: 'north_indian',
    reason: 'Chart mein namkeen daliya ke cooked cups confirm nahi hain.',
    defaultUnit: 'cups (150 ml)',
    suggestedSidesPlaceholder: 'e.g. ½ cup plain dahi',
  },
  {
    id: 'unconfirmed-stuffed-phulka',
    name: 'Stuffed phulka',
    region: 'north_indian',
    reason: 'Chart mein stuffed phulka ki ginti/stuffing oil-free confirm nahi hai.',
    defaultUnit: 'pieces',
    suggestedSidesPlaceholder: 'e.g. 1 cup plain dahi',
  },
  {
    id: 'unconfirmed-oil-free-dosa',
    name: 'Oil-free dosa',
    region: 'south_indian',
    reason: 'Chart mein oil-free dosa ki ginti aur sambar/chutney portion confirm nahi hai.',
    defaultUnit: 'pieces',
    suggestedSidesPlaceholder: 'e.g. 1 cup sambar + 1 tsp chutney',
  },
];

export const DEFAULT_APPROVED_SUGGESTIONS: string[] = [
  'lunch-suggested-rice-rajma-tori',
  'lunch-suggested-phulka-chana-gobhi',
  'dal-rajma',
  'dal-kala-chana',
];
