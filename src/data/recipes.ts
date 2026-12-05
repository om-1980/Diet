import type { FoodSource, MealSlotId, RegionTag } from '../types/diet';

export type FoodImageKey =
  | 'skimmed-milk'
  | 'sandwich-sprouts'
  | 'toast-oats'
  | 'idli-sambar'
  | 'upma-dosa'
  | 'midmorning-chaas'
  | 'lunch-thali'
  | 'lunch-rajma-rice'
  | 'evening-chana'
  | 'soup-rasam'
  | 'chilla-poha';

export interface DishRecipe {
  id: string;
  /** Matches MealChoice.id, UnconfirmedDish.id, or category key */
  linkedIds: string[];
  title: string;
  portionText: string;
  slots: MealSlotId[];
  region: RegionTag;
  source: FoodSource;
  requiresPortionConfirm?: boolean;
  prepMinutes: number;
  oilTip: string;
  imageKey: FoodImageKey;
  ingredients: string[];
  steps: string[];
}

export const SKIMMED_MILK_VS_GREEN_TEA_NOTE = {
  title: 'Skimmed Milk ki jagah Green Tea le sakte hain?',
  summary:
    'Aapke Apollo Chart mein 6:00 AM, 4:00 PM aur 9:00 PM par 150 ml skimmed milk diya gaya hai aur tea/coffee mana hai.',
  points: [
    'Nutrition farq: 150 ml skimmed milk se ~5 g protein aur calcium milta hai; green tea mein protein ya calcium bilkul nahi hota.',
    '6:00 AM (khali pet): Khali pet green tea kuch logon mein acidity ya jalan kar sakti hai, jabki skimmed milk halka aur safe rehta hai.',
    '9:00 PM (Bedtime): Green tea mein caffeine hota hai jo neend kharab kar sakta hai — sone se pehle skimmed milk hi behtar hai.',
    'Kya karein: Agar aapko green tea pasand hai, toh pehle apne Apollo dietitian se poochein. Agar wo allow karein, toh ise 10:30 AM ya 4:00 PM ke aas-paas bina cheeni/doodh ke alag se lein — skimmed milk ko replace na karein.',
  ],
} as const;

export const DISH_RECIPES: DishRecipe[] = [
  {
    id: 'recipe-skimmed-milk',
    linkedIds: ['morning-skimmed-milk', 'bedtime-skimmed-milk'],
    title: 'Warm / Plain Skimmed Milk',
    portionText: '150 ml (1 chart cup)',
    slots: ['morning', 'bedtime', 'evening_snack'],
    region: 'neutral',
    source: 'chart',
    prepMinutes: 3,
    oilTip: 'Zero fat — malai bilkul hata dein, cheeni na daalein.',
    imageKey: 'skimmed-milk',
    ingredients: [
      '150 ml (1 chart cup) skimmed / double-toned milk (malai nikali hui)',
      'Optional: 1 chutki elaichi powder ya haldi (bina cheeni)',
    ],
    steps: [
      'Doodh ko ek saaf pan mein dheemi aanch par gunguna ya garam karein.',
      'Agar upar halki malai aaye toh chhalni ya chammach se nikaal dein.',
      '150 ml cup mein naap kar bina cheeni ke dheere-dheere piyein.',
    ],
  },
  {
    id: 'recipe-sandwich-sprouts',
    linkedIds: ['bd-sandwich-sprouts'],
    title: 'Kheera-Tamatar Sandwich + Cooked Moong Sprouts',
    portionText: '2 whole-wheat slices + 1 cup (150 ml) cooked moong sprouts',
    slots: ['breakfast', 'dinner'],
    region: 'north_indian',
    source: 'chart',
    prepMinutes: 12,
    oilTip: 'Butter, cheese, ya mayonnaise bilkul na lagayein.',
    imageKey: 'sandwich-sprouts',
    ingredients: [
      '2 whole-wheat (atta) bread slices',
      '½ kheera (cucumber) aur ½ tamatar (tomato) patle gol slices',
      '1 chutki kaali mirch, bhuna jeera, aur thoda namak',
      '1 cup (150 ml) ankoorit hara moong (sprouts)',
      '½ tsp nimbu ras aur thoda hara dhaniya',
    ],
    steps: [
      'Moong sprouts ko 1 cup paani aur chutki bhar namak ke saath 5–7 minute steam ya boil kar lein taaki naram ho jaayein.',
      'Steam kiye moong sprouts mein nimbu ras, dhaniya aur kaali mirch milayein.',
      '2 whole-wheat bread slices par kheera aur tamatar ke slices rakhein; upar bhuna jeera aur kaali mirch chhidkein.',
      'Sandwich ko bina butter/tel ke halka toast karein ya sada rakhein, aur 1 cup moong sprouts ke saath khaayein.',
    ],
  },
  {
    id: 'recipe-veg-toast-oats',
    linkedIds: ['bd-veg-toast-oats'],
    title: 'Vegetable Toast + Prepared Oats Porridge',
    portionText: '2 whole-wheat toast slices + 1 cup (150 ml) prepared oats',
    slots: ['breakfast', 'dinner'],
    region: 'north_indian',
    source: 'chart',
    prepMinutes: 12,
    oilTip: 'Non-stick tawa par bina ghee/butter ke toast sekein.',
    imageKey: 'toast-oats',
    ingredients: [
      '2 whole-wheat bread slices',
      '2 tbsp bareek kati shimla mirch, tamatar aur pyaz',
      '3 tbsp rolled/plain oats + 1 cup (150 ml) paani ya skimmed milk',
      '1 chutki namak, kaali mirch, ya elaichi',
    ],
    steps: [
      'Pan mein oats aur paani (ya skimmed milk) daal kar 4–5 minute dheemi aanch par pakaayein jab tak 1 cup gaadha porridge taiyaar ho jaaye.',
      'Bread slices par kati hui sabziyan aur chutki bhar kaali mirch/namak daal kar daba dein.',
      'Non-stick tawa par bina tel/butter ke dono taraf se sunehra aur crisp sek lein.',
      '2 veg toast slices aur 1 cup oats porridge saath mein garma-garam khaayein.',
    ],
  },
  {
    id: 'recipe-idli-sambar',
    linkedIds: ['bd-south-indian-idli-upma'],
    title: 'Steamed Idli + Low-Oil Sambar & Chutney',
    portionText: '3 idlis + 1 cup (150 ml) sambar/dal/veg + 1 tsp chutney',
    slots: ['breakfast', 'dinner'],
    region: 'south_indian',
    source: 'chart',
    prepMinutes: 18,
    oilTip: 'Sambar mein sirf ½ tsp tel ka tadka poore cooker ke liye kaafi hai.',
    imageKey: 'idli-sambar',
    ingredients: [
      'Fermented idli batter (3 medium idlis ke liye)',
      '½ cup ubli arhar/toor dal + ½ cup kati lauki, gajar, drumstick',
      '1 tsp sambar powder + thoda imli ka paani',
      'Chutney ke liye: hara pudina/tamatar/pyaz + ½ tsp bhuna chana',
    ],
    steps: [
      'Idli moulds ko halka geela karein (tel lagane ki zaroorat nahi) aur 10–12 minute steam karke 3 idlis nikaalein.',
      'Cooker mein dal aur sabziyan haldi-namak ke saath 2 seeti ubaal lein; phir imli paani aur sambar powder daal kar 5 min ubaalein.',
      'Tamatar/pyaz/pudina ko minimal paani aur namak ke saath pees kar 1 tsp chutney taiyaar karein.',
      '3 idlis, 1 cup sambar aur 1 teaspoon chutney saath mein serve karein.',
    ],
  },
  {
    id: 'recipe-upma',
    linkedIds: ['bd-south-indian-idli-upma'],
    title: 'Low-Oil Vegetable Upma',
    portionText: '1½ cups (225 ml) cooked upma + 1 cup sambar/dal + 1 tsp chutney',
    slots: ['breakfast', 'dinner'],
    region: 'south_indian',
    source: 'chart',
    prepMinutes: 15,
    oilTip: 'Suji ko dry-roast karein; tadke mein sirf ½ tsp tel daalein.',
    imageKey: 'upma-dosa',
    ingredients: [
      '½ cup suji (rava), bina tel sukhi bhuni hui',
      '½ cup bareek kati gajar, beans, matar aur pyaz',
      '½ tsp rai, 6–7 kadi patta, 1 hari mirch, 1.5 cup garam paani',
    ],
    steps: [
      'Kadhai mein suji ko bina tel ke 3–4 minute halka khushboo aane tak bhun kar alag rakh dein.',
      'Usi pan mein ½ tsp tel mein rai aur kadi patta chatkaayein, phir pyaz aur sabziyan 3 minute pakaayein.',
      'Garam paani aur namak daal kar ubaal aane dein, phir dheere-dheere suji milayein aur dhak kar 3 minute pakne dein.',
      '1½ cups cooked upma ko 1 cup sambar/dal aur 1 tsp chutney ke saath khaayein.',
    ],
  },
  {
    id: 'recipe-midmorning-drinks',
    linkedIds: ['mm-drink-chaas', 'mm-drink-nimbu', 'mm-drink-tomato'],
    title: 'Mid-Morning Drinks (Chaas / Nimbu Paani / Tomato Juice)',
    portionText: '200 ml (1 glass)',
    slots: ['mid_morning'],
    region: 'north_indian',
    source: 'chart',
    prepMinutes: 5,
    oilTip: 'Chaas ke liye low-fat / skimmed dahi use karein; cheeni bilkul na daalein.',
    imageKey: 'midmorning-chaas',
    ingredients: [
      'Chaas: 3 tbsp plain low-fat dahi + 170 ml thanda paani + bhuna jeera + pudina',
      'Nimbu Paani: 200 ml paani + ½ nimbu + chutki bhar kala namak/jeera',
      'Tomato Juice: 2 medium pake tamatar + thoda paani + kaali mirch',
    ],
    steps: [
      'Diluted Chaas: Dahi ko paani ke saath achhe se phent lein, upar se bhuna jeera aur bareek pudina daalein.',
      'Nimbu Paani: 200 ml paani mein ½ nimbu nichodein, chutki bhar kala namak milayein (cheeni nahi).',
      'Tomato Juice: Tamatar ko ubaal kar ya fresh pees kar chhaan lein aur 200 ml glass mein kaali mirch ke saath piyein.',
    ],
  },
  {
    id: 'recipe-fresh-salad',
    linkedIds: ['mm-snack-salad', 'extra-salad'],
    title: 'Crunchy Chart Salad',
    portionText: '1 cup (150 ml) Mid-morning · 2–3 cups Lunch',
    slots: ['mid_morning', 'lunch'],
    region: 'north_indian',
    source: 'chart',
    prepMinutes: 6,
    oilTip: 'Oil dressing ya creamy sauce bilkul na daalein.',
    imageKey: 'midmorning-chaas',
    ingredients: [
      'Kheera, tamatar, gajar, mooli, aur chukandar (patla kata hua)',
      '½ tsp nimbu ras, hara dhaniya, aur chutki bhar chaat masala / kaali mirch',
    ],
    steps: [
      'Saari sabziyon ko achhe se dho kar chheel lein aur chhote tukdon ya slices mein kaatein.',
      'Khane se turant pehle nimbu ras aur halka kaali mirch / jeera chhidkein (pehle se namak na daalein warna paani chhootega).',
    ],
  },
  {
    id: 'recipe-lunch-phulka-dal-sabzi',
    linkedIds: [
      'lunch-preset-phulka-moong-bhindi',
      'lunch-preset-rice-arhar-lauki',
      'lunch-preset-combo-masoor-beans',
      'lunch-preset-phulka-masoor-tori',
      'lunch-preset-phulka-arhar-gobhi',
      'lunch-preset-rice-moong-mixed',
    ],
    title: 'Ghar ki Low-Fat Lunch Thali (Phulka / Chawal + Dal + Sabzi)',
    portionText: '2 dry phulke (ya 1 cup chawal) + 1 cup dal + 1 cup sabzi',
    slots: ['lunch'],
    region: 'north_indian',
    source: 'chart',
    prepMinutes: 25,
    oilTip: 'Phulka bilkul sukha (bina ghee); dal aur sabzi mein sirf 1 tsp tel poore parivar ke liye.',
    imageKey: 'lunch-thali',
    ingredients: [
      'Dry Phulka: Whole-wheat atta (bina ghee/tel lagaye tawa aur aanch par seka hua)',
      'Dal (Moong / Masoor / Arhar): ½ cup kacchi dal dho kar haldi-namak ke saath ubli hui (~1.5 cup cooked)',
      'Sabzi (Bhindi / Lauki / Tori / Gobhi / Beans / Mixed): 250 g kati sabzi + jeera + adrak-tamatar',
    ],
    steps: [
      'Dal: Dho kar 1.5 cup paani, haldi aur namak ke saath cooker mein 2–3 seeti pakaayein. Upar se ½ tsp tel mein jeera, hing aur tamatar ka halka tadka lagayein.',
      'Sabzi: Non-stick kadhai mein ½ tsp tel garam karein, jeera aur bareek adrak-tamatar bhunein. Kati sabzi (bhindi/lauki/tori/gobhi/beans) daal kar dhimi aanch par bhap mein pakne dein.',
      'Dry Phulka: Tawa par roti dono taraf sek kar seedhi aanch par phula lein — upar ghee ya butter na lagayein.',
      '150 ml cup se 1 cup dal, 1 cup sabzi aur 2 phulke (ya 1 cup chawal) plate mein lagayein.',
    ],
  },
  {
    id: 'recipe-lunch-rajma-chana',
    linkedIds: ['lunch-suggested-rice-rajma-tori', 'lunch-suggested-phulka-chana-gobhi'],
    title: 'Low-Oil Rajma / Kala Chana (North Indian Variation)',
    portionText: '1 cup (150 ml) cooked rajma/chana + grain + 1 cup sabzi',
    slots: ['lunch'],
    region: 'north_indian',
    source: 'suggested',
    prepMinutes: 30,
    oilTip: 'Raat bhar bhigokar kam tel mein pakaayein; malai ya butter bilkul na daalein.',
    imageKey: 'lunch-rajma-rice',
    ingredients: [
      '½ cup rajma ya kala chana (raat bhar paani mein bhigoya hua)',
      '2 tamatar, 1 pyaz, adrak-lehsun paste, jeera, dhaniya powder, haldi',
      '½ tsp tel + hara dhaniya',
    ],
    steps: [
      'Bhigoye rajma ya chana ko naye paani aur namak ke saath cooker mein 4–5 seeti naram hone tak ubaalein.',
      'Kadhai mein ½ tsp tel garam karein; jeera, bareek pyaz aur adrak-lehsun ko bina jalaye halka paani chhidak kar bhunein.',
      'Tamatar puree, haldi aur dhaniya powder daal kar masala pakne dein, phir ubla rajma/chana paani samet milayein.',
      '10 minute dheemi aanch par gaadha hone dein, dhaniya daalein aur 1 cup (150 ml) naap kar serve karein.',
    ],
  },
  {
    id: 'recipe-soup-rasam',
    linkedIds: ['lunch-south-indian-rice-rasam-beans', 'extra-veg-soup', 'extra-rasam'],
    title: 'Clear Vegetable Soup & South Indian Rasam',
    portionText: '1 cup (150 ml)',
    slots: ['lunch'],
    region: 'south_indian',
    source: 'chart',
    prepMinutes: 15,
    oilTip: 'Cornflour/cream ke bina patla aur light banayein.',
    imageKey: 'soup-rasam',
    ingredients: [
      'Clear Veg Soup: Kati gajar, beans, patta gobhi, adrak, kaali mirch, 2 cup paani',
      'Rasam: 1 paka tamatar, thoda imli ras, ½ tsp rasam powder, rai, kadi patta, lehsun',
    ],
    steps: [
      'Clear Veg Soup: Saari sabziyon ko 2 cup paani, adrak aur chutki bhar namak ke saath 10–12 minute ubaalein; upar se kaali mirch daal kar 1 cup garma-garam piyein.',
      'Rasam: Tamatar masal kar imli paani, haldi, namak aur rasam powder ke saath 8 minute ubaalein; ¼ tsp tel mein rai aur kadi patta ka halka tadka lagayein.',
    ],
  },
  {
    id: 'recipe-evening-snacks',
    linkedIds: ['ev-milk-roasted-chana', 'ev-milk-veg-sandwich', 'ev-milk-biscuits', 'ev-milk-sundal'],
    title: 'Evening Snack: Roasted Chana / Sundal / Veg Sandwich + Skimmed Milk',
    portionText: '150 ml skimmed milk + 1 cup chana OR 1 cup sundal OR 2-slice veg toast',
    slots: ['evening_snack'],
    region: 'north_indian',
    source: 'chart',
    prepMinutes: 10,
    oilTip: 'Chana dry-roasted lein (chhilke samet aur bina namak/tel); sundal kam tel mein.',
    imageKey: 'evening-chana',
    ingredients: [
      '150 ml skimmed milk',
      'Roasted Chana: 1 level cup (150 ml) bina tel bhuna chana (+ bareek pyaz/tamatar/nimbu)',
      'Sundal: 1 cup uble chana/kabuli chana + ¼ tsp rai, kadi patta, 1 tsp kasa nariyal',
    ],
    steps: [
      'Roasted Chana Chaat: 1 cup bhune chane mein chaho toh bareek pyaz, tamatar aur nimbu ras milayein.',
      'South Indian Sundal: Uble chane ko ¼ tsp tel mein rai, kadi patta aur kase nariyal ke saath 2 minute toss karein.',
      '150 ml skimmed milk ke saath apni chuni hui ek snack item khaayein.',
    ],
  },
  // 7 Unconfirmed Breakfast/Dinner dishes (procedures included, portion confirmation still required!)
  {
    id: 'recipe-unconfirmed-chilla',
    linkedIds: ['unconfirmed-besan-chilla', 'unconfirmed-moong-chilla'],
    title: 'Low-Oil Besan / Moong Dal Chilla',
    portionText: 'Portion confirm karna hai (chart mein size missing)',
    slots: ['breakfast', 'dinner'],
    region: 'north_indian',
    source: 'user_confirmed',
    requiresPortionConfirm: true,
    prepMinutes: 15,
    oilTip: 'Non-stick tawa par sirf 2–3 boond tel brush karein.',
    imageKey: 'chilla-poha',
    ingredients: [
      'Besan ya bhigi pisi moong dal ka patla batter',
      'Bareek kati palak, pyaz, tamatar, shimla mirch, ajwain, haldi, namak',
    ],
    steps: [
      'Besan (ya pisi moong dal) mein paani aur masale mila kar dosa jaisa patla ghol banayein; kati sabziyan milayein.',
      'Non-stick tawa garam karke 2 boond tel lagayein aur batter gol phaila dein.',
      'Dono taraf se dheemi aanch par pakayein aur mint chutney ke saath khaayein (pehle apna portion confirm zaroor karein).',
    ],
  },
  {
    id: 'recipe-unconfirmed-poha-daliya',
    linkedIds: ['unconfirmed-poha', 'unconfirmed-namkeen-daliya'],
    title: 'Low-Oil Vegetable Poha / Namkeen Daliya',
    portionText: 'Portion confirm karna hai (chart mein cup size missing)',
    slots: ['breakfast', 'dinner'],
    region: 'north_indian',
    source: 'user_confirmed',
    requiresPortionConfirm: true,
    prepMinutes: 15,
    oilTip: 'Moongfali/sev/bhujia na daalein; sirf sabziyan aur ½ tsp tel rakhein.',
    imageKey: 'chilla-poha',
    ingredients: [
      'Poha: Mota poha dho kar chhana hua + matar, gajar, pyaz, rai, kadi patta, nimbu',
      'Namkeen Daliya: Bhuna gehun daliya + moong dal + lauki/gajar/matar + haldi',
    ],
    steps: [
      'Poha: ½ tsp tel mein rai, kadi patta aur sabziyan pakaayein; dhooya poha, haldi aur namak daal kar 3 min dhak kar steam karein. Nimbu nichodein.',
      'Namkeen Daliya: Daliya aur sabziyon ko 2.5 guna paani ke saath cooker mein 2 seeti ubaal lein.',
    ],
  },
  {
    id: 'recipe-unconfirmed-phulka-dosa',
    linkedIds: [
      'unconfirmed-dry-phulka-dal-sabzi',
      'unconfirmed-stuffed-phulka',
      'unconfirmed-oil-free-dosa',
    ],
    title: 'Oil-Free Stuffed Phulka / Oil-Free Dosa',
    portionText: 'Portion confirm karna hai (chart mein count missing)',
    slots: ['breakfast', 'dinner'],
    region: 'south_indian',
    source: 'user_confirmed',
    requiresPortionConfirm: true,
    prepMinutes: 20,
    oilTip: 'Stuffed phulka bina ghee ke sekein; dosa non-stick tawa par bina tel banayein.',
    imageKey: 'upma-dosa',
    ingredients: [
      'Stuffed Phulka: Whole-wheat atta + grated lauki/mooli/gobhi (paani nichod kar) + ajwain',
      'Oil-Free Dosa: Fermented dosa batter + non-stick tawa + 1 cup sambar',
    ],
    steps: [
      'Stuffed Phulka: Kasi sabzi ka paani nichod kar masale milayein, atte mein bhar kar sukha bel lein aur tawa par bina ghee ke sekein.',
      'Oil-Free Dosa: Garam non-stick tawa par paani chhidak kar ponchhein, batter patla phailaayein aur crisp hone par fold karein.',
    ],
  },
];

export function findRecipeForId(itemId: string): DishRecipe | undefined {
  return DISH_RECIPES.find(
    (r) => r.id === itemId || r.linkedIds.includes(itemId)
  );
}
