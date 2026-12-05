import React, { useMemo, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Badge } from '../../components/Badge';
import { ChoiceCard } from '../../components/ChoiceCard';
import { GreenTeaNoteCard } from '../../components/GreenTeaNoteCard';
import { PortionModal } from '../../components/PortionModal';
import { RecipeModal } from '../../components/RecipeModal';
import { useApp } from '../../context/AppContext';
import {
  LUNCH_BAAKI_PORTIONS,
  LUNCH_DALS,
  LUNCH_GRAINS,
  LUNCH_SABZIS,
  MEAL_SLOTS,
  MID_MORNING_DRINKS,
  MID_MORNING_SNACKS,
  STARTER_MEAL_CHOICES,
  UNCONFIRMED_DISHES,
} from '../../data/dietChart';
import { FOOD_IMAGES } from '../../data/foodImages';
import { findRecipeForId, type DishRecipe } from '../../data/recipes';
import { isValidMealSlotId } from '../../services/notifications';
import { COLORS } from '../../theme/colors';
import type { MealSlotId, UnconfirmedDish } from '../../types/diet';
import { formatTime12h, getYesterdayKolkataDateKey } from '../../utils/kolkataTime';
import { getOrderedChoicesForSlot, getOrderedMidMorningCombos } from '../../utils/mealPlanner';

type MealFilter = 'all' | 'north' | 'south' | 'fav';

export default function MealDetailScreen() {
  const { slotId: rawSlotId } = useLocalSearchParams<{ slotId: string }>();
  const router = useRouter();
  const {
    prefs,
    todayKey,
    selectMealChoice,
    markMealEaten,
    toggleFavorite,
    toggleHiddenChoice,
    saveConfirmedPortion,
    toggleLunchExtra,
  } = useApp();

  const slotId: MealSlotId = isValidMealSlotId(rawSlotId) ? rawSlotId : 'lunch';
  const meta = MEAL_SLOTS[slotId];
  const reminder = prefs.reminders[slotId];
  const todayRecord = prefs.historyByDate[todayKey]?.[slotId];
  const yesterdayKey = getYesterdayKolkataDateKey();
  const yesterdayChoiceId = prefs.historyByDate[yesterdayKey]?.[slotId]?.choiceId;
  const breakfastChoiceIdToday =
    slotId === 'dinner' ? prefs.historyByDate[todayKey]?.breakfast?.choiceId : undefined;

  const [filterMode, setFilterMode] = useState<MealFilter>('all');
  const [showSouthIndian, setShowSouthIndian] = useState(true);
  const [showHidden, setShowHidden] = useState(false);
  const [portionModalDish, setPortionModalDish] = useState<UnconfirmedDish | null>(null);
  const [activeRecipe, setActiveRecipe] = useState<DishRecipe | null>(null);

  // Mid-morning mix & match state
  const [mmDrinkId, setMmDrinkId] = useState(MID_MORNING_DRINKS[0].id);
  const [mmSnackId, setMmSnackId] = useState(MID_MORNING_SNACKS[0].id);

  // Lunch custom plate builder state
  const [lunchTab, setLunchTab] = useState<'presets' | 'builder'>('presets');
  const [grainId, setGrainId] = useState(LUNCH_GRAINS[0].id);
  const [dalId, setDalId] = useState(LUNCH_DALS[0].id);
  const [sabziId, setSabziId] = useState(LUNCH_SABZIS[0].id);

  const ordered = useMemo(
    () => getOrderedChoicesForSlot(slotId, prefs, todayKey),
    [slotId, prefs, todayKey]
  );

  const filteredNorth = useMemo(() => {
    if (filterMode === 'south') return [];
    if (filterMode === 'fav') {
      return ordered.northAndStandard.filter((c) => prefs.favorites.includes(c.id));
    }
    return ordered.northAndStandard;
  }, [ordered.northAndStandard, filterMode, prefs.favorites]);

  const filteredSouth = useMemo(() => {
    if (filterMode === 'north') return [];
    if (filterMode === 'fav') {
      return ordered.southIndian.filter((c) => prefs.favorites.includes(c.id));
    }
    return ordered.southIndian;
  }, [ordered.southIndian, filterMode, prefs.favorites]);

  const hiddenInThisSlot = useMemo(
    () =>
      STARTER_MEAL_CHOICES.filter(
        (c) => c.slots.includes(slotId) && prefs.hiddenChoices.includes(c.id)
      ),
    [slotId, prefs.hiddenChoices]
  );

  // Mid-morning computed combo + all combos
  const visibleMmDrinks = MID_MORNING_DRINKS.filter(
    (d) => !prefs.hiddenChoices.includes(d.id)
  );
  const visibleMmSnacks = MID_MORNING_SNACKS.filter(
    (s) => !prefs.hiddenChoices.includes(s.id)
  );
  const selectedDrink =
    visibleMmDrinks.find((d) => d.id === mmDrinkId) ??
    visibleMmDrinks[0] ??
    MID_MORNING_DRINKS[0];
  const selectedSnack =
    visibleMmSnacks.find((s) => s.id === mmSnackId) ??
    visibleMmSnacks[0] ??
    MID_MORNING_SNACKS[0];
  const mmComboId = `mm-combo:${selectedDrink.id}+${selectedSnack.id}`;
  const mmComboSummary = `${selectedDrink.quantity} ${selectedDrink.name} + ${selectedSnack.quantity} ${selectedSnack.name}`;
  const allMidMorningCombos = useMemo(
    () => getOrderedMidMorningCombos(prefs, todayKey),
    [prefs, todayKey]
  );

  // Lunch custom builder computed plate
  const availableDals = LUNCH_DALS.filter(
    (d) =>
      !prefs.hiddenChoices.includes(d.id) &&
      (d.source !== 'suggested' || prefs.approvedSuggestions.includes(d.id))
  );
  const selectedGrain = LUNCH_GRAINS.find((g) => g.id === grainId) ?? LUNCH_GRAINS[0];
  const selectedDal =
    availableDals.find((d) => d.id === dalId) ?? availableDals[0] ?? LUNCH_DALS[0];
  const selectedSabzi = LUNCH_SABZIS.find((s) => s.id === sabziId) ?? LUNCH_SABZIS[0];
  const customLunchId = `lunch-custom:${selectedGrain.id}+${selectedDal.id}+${selectedSabzi.id}`;
  const customLunchSummary = `${selectedGrain.quantity} ${selectedGrain.name} + ${selectedDal.quantity} ${selectedDal.name} + ${selectedSabzi.quantity} ${selectedSabzi.name}`;
  const lunchExtrasTicked = prefs.lunchExtrasByDate[todayKey] ?? [];

  const unconfirmedPending = UNCONFIRMED_DISHES.filter(
    (d) => !prefs.confirmedPortions[d.id]
  );

  const openRecipeById = (id: string) => {
    const rec = findRecipeForId(id);
    if (rec) setActiveRecipe(rec);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Stack.Screen options={{ title: `${meta.title} · ${formatTime12h(reminder.hour, reminder.minute)}` }} />

      {/* Slot Header Card */}
      <View style={styles.headerCard}>
        <View style={styles.headerTop}>
          <View style={{ flex: 1 }}>
            <Text style={styles.slotTitle}>{meta.title}</Text>
            <Text style={styles.slotTime}>
              {formatTime12h(reminder.hour, reminder.minute)} IST · {meta.hinglishLabel}
            </Text>
          </View>
          <Pressable
            onPress={() => router.push('/reminders')}
            style={styles.reminderChip}
          >
            <Ionicons name="alarm-outline" size={16} color={COLORS.primaryDark} />
            <Text style={styles.reminderChipText}>Time badlein</Text>
          </Pressable>
        </View>

        <Text style={styles.helperText}>{meta.helperText}</Text>

        {todayRecord ? (
          <View style={[styles.statusBox, todayRecord.eaten && styles.statusBoxEaten]}>
            <Ionicons
              name={todayRecord.eaten ? 'checkmark-done-circle' : 'restaurant'}
              size={20}
              color={todayRecord.eaten ? '#166534' : COLORS.primaryDark}
            />
            <View style={{ flex: 1 }}>
              <Text style={styles.statusLabel}>
                {todayRecord.eaten ? 'Aaj kha liya hai:' : 'Aaj ke liye chuna hua:'}
              </Text>
              <Text style={styles.statusValue}>{todayRecord.summaryText}</Text>
            </View>
          </View>
        ) : null}
      </View>

      {/* Dietitian Note on Green Tea vs Skimmed Milk for milk slots */}
      {(slotId === 'morning' || slotId === 'evening_snack' || slotId === 'bedtime') ? (
        <GreenTeaNoteCard />
      ) : null}

      {/* Interactive Filter Chips for multi-option non-midmorning slots */}
      {!meta.isSingleOptionOnly && slotId !== 'mid_morning' ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {(
            [
              { key: 'all', label: 'Sabhi Options' },
              { key: 'north', label: 'North Indian' },
              { key: 'south', label: 'South Indian' },
              { key: 'fav', label: '♥ Favourites' },
            ] as { key: MealFilter; label: string }[]
          ).map((f) => {
            const active = filterMode === f.key;
            return (
              <Pressable
                key={f.key}
                onPress={() => setFilterMode(f.key)}
                style={[styles.filterPill, active && styles.filterPillActive]}
              >
                <Text style={[styles.filterPillText, active && styles.filterPillTextActive]}>
                  {f.label}
                </Text>
              </Pressable>
            );
          })}
          <Pressable
            onPress={() => router.push('/recipes')}
            style={styles.filterPill}
          >
            <Text style={styles.filterPillText}>All Recipes ↗</Text>
          </Pressable>
        </ScrollView>
      ) : null}

      {/* MID-MORNING: Mix & Match Builder + All 6 Ready Combos */}
      {slotId === 'mid_morning' ? (
        <View style={styles.sectionBlock}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Mix &amp; Match (1 Drink + 1 Snack)</Text>
            <Badge label="Saath mein khaayein" tone="together" />
          </View>

          <View style={styles.builderCard}>
            <Image
              source={FOOD_IMAGES['midmorning-chaas']}
              style={styles.builderBanner}
              resizeMode="cover"
            />
            <View style={styles.builderGroupHeader}>
              <Text style={styles.builderLabel}>1. Drink chunein (1 glass = 200 ml)</Text>
              <Badge label="Ek chunein" tone="choose" />
            </View>
            <View style={styles.pillsWrap}>
              {visibleMmDrinks.map((drink) => {
                const active = selectedDrink.id === drink.id;
                return (
                  <Pressable
                    key={drink.id}
                    onPress={() => setMmDrinkId(drink.id)}
                    style={[styles.optionPill, active && styles.optionPillActive]}
                  >
                    <Text style={[styles.pillQty, active && styles.pillTextActive]}>
                      {drink.quantity}
                    </Text>
                    <Text style={[styles.pillName, active && styles.pillTextActive]}>
                      {drink.name}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={[styles.builderGroupHeader, { marginTop: 10 }]}>
              <Text style={styles.builderLabel}>2. Snack chunein</Text>
              <Badge label="Ek chunein" tone="choose" />
            </View>
            <View style={styles.pillsWrap}>
              {visibleMmSnacks.map((snack) => {
                const active = selectedSnack.id === snack.id;
                return (
                  <Pressable
                    key={snack.id}
                    onPress={() => setMmSnackId(snack.id)}
                    style={[styles.optionPill, active && styles.optionPillActive]}
                  >
                    <Text style={[styles.pillQty, active && styles.pillTextActive]}>
                      {snack.quantity}
                    </Text>
                    <Text style={[styles.pillName, active && styles.pillTextActive]}>
                      {snack.name}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.comboSummaryBox}>
              <Text style={styles.comboSummaryLabel}>Aapka Mid-morning combo:</Text>
              <Text style={styles.comboSummaryText}>{mmComboSummary}</Text>
            </View>

            <View style={styles.recipeRowBtns}>
              <Pressable
                onPress={() => openRecipeById('recipe-midmorning-drinks')}
                style={styles.miniRecipeBtn}
              >
                <Ionicons name="book-outline" size={16} color={COLORS.teal} />
                <Text style={styles.miniRecipeText}>Drink Recipe</Text>
              </Pressable>
              <Pressable
                onPress={() => openRecipeById('recipe-fresh-salad')}
                style={styles.miniRecipeBtn}
              >
                <Ionicons name="book-outline" size={16} color={COLORS.teal} />
                <Text style={styles.miniRecipeText}>Salad Recipe</Text>
              </Pressable>
            </View>

            <View style={styles.actionsRow}>
              <Pressable
                onPress={() => selectMealChoice('mid_morning', mmComboId, mmComboSummary)}
                style={[
                  styles.selectBtn,
                  todayRecord?.choiceId === mmComboId && styles.selectBtnActive,
                ]}
              >
                <Text
                  style={[
                    styles.selectBtnText,
                    todayRecord?.choiceId === mmComboId && styles.selectBtnTextActive,
                  ]}
                >
                  {todayRecord?.choiceId === mmComboId ? 'Chuna hua (Badlein)' : 'Aaj ye khaunga'}
                </Text>
              </Pressable>
              <Pressable
                onPress={() => markMealEaten('mid_morning', mmComboId, mmComboSummary)}
                style={styles.eatenBtn}
              >
                <Text style={styles.eatenBtnText}>
                  {todayRecord?.choiceId === mmComboId && todayRecord?.eaten
                    ? 'Kha liya ✓'
                    : 'Kha liya'}
                </Text>
              </Pressable>
            </View>
          </View>

          <Text style={styles.sectionTitle}>Sabhi {allMidMorningCombos.length} Ready Combos</Text>
          {allMidMorningCombos.map((combo) => {
            const isSel = todayRecord?.choiceId === combo.id;
            const isEat = isSel && todayRecord?.eaten;
            return (
              <View key={combo.id} style={[styles.quickComboCard, isSel && styles.quickComboActive]}>
                <Text style={styles.quickComboText}>{combo.shortPreview}</Text>
                <View style={styles.actionsRow}>
                  <Pressable
                    onPress={() => selectMealChoice('mid_morning', combo.id, combo.shortPreview)}
                    style={[styles.selectBtn, isSel && styles.selectBtnActive]}
                  >
                    <Text style={[styles.selectBtnText, isSel && styles.selectBtnTextActive]}>
                      {isSel ? 'Chuna hua' : 'Aaj ye khaunga'}
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => markMealEaten('mid_morning', combo.id, combo.shortPreview)}
                    style={styles.eatenBtn}
                  >
                    <Text style={styles.eatenBtnText}>{isEat ? 'Kha liya ✓' : 'Kha liya'}</Text>
                  </Pressable>
                </View>
              </View>
            );
          })}
        </View>
      ) : null}

      {/* LUNCH: Mode Switch (Presets vs Custom Plate Builder) */}
      {slotId === 'lunch' ? (
        <View style={styles.tabSwitch}>
          <Pressable
            onPress={() => setLunchTab('presets')}
            style={[styles.tabBtn, lunchTab === 'presets' && styles.tabBtnActive]}
          >
            <Text style={[styles.tabText, lunchTab === 'presets' && styles.tabTextActive]}>
              Preset Thalis ({filteredNorth.length + filteredSouth.length})
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setLunchTab('builder')}
            style={[styles.tabBtn, lunchTab === 'builder' && styles.tabBtnActive]}
          >
            <Text style={[styles.tabText, lunchTab === 'builder' && styles.tabTextActive]}>
              Apni Plate Banayein
            </Text>
          </Pressable>
        </View>
      ) : null}

      {/* LUNCH Custom Plate Builder */}
      {slotId === 'lunch' && lunchTab === 'builder' ? (
        <View style={styles.builderCard}>
          <Image
            source={FOOD_IMAGES['lunch-thali']}
            style={styles.builderBanner}
            resizeMode="cover"
          />
          <View style={styles.builderGroupHeader}>
            <Text style={styles.builderLabel}>1. Grain chunein</Text>
            <Badge label="Ek chunein" tone="choose" />
          </View>
          <View style={styles.pillsWrap}>
            {LUNCH_GRAINS.map((g) => {
              const active = selectedGrain.id === g.id;
              return (
                <Pressable
                  key={g.id}
                  onPress={() => setGrainId(g.id)}
                  style={[styles.optionPill, active && styles.optionPillActive]}
                >
                  <Text style={[styles.pillQty, active && styles.pillTextActive]}>
                    {g.quantity}
                  </Text>
                  <Text style={[styles.pillName, active && styles.pillTextActive]}>
                    {g.name}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={[styles.builderGroupHeader, { marginTop: 8 }]}>
            <Text style={styles.builderLabel}>2. Dal / Pulse chunein</Text>
            <Badge label="Ek chunein" tone="choose" />
          </View>
          <View style={styles.pillsWrap}>
            {availableDals.map((d) => {
              const active = selectedDal.id === d.id;
              return (
                <Pressable
                  key={d.id}
                  onPress={() => setDalId(d.id)}
                  style={[styles.optionPill, active && styles.optionPillActive]}
                >
                  <Text style={[styles.pillQty, active && styles.pillTextActive]}>
                    {d.quantity}
                  </Text>
                  <Text style={[styles.pillName, active && styles.pillTextActive]}>
                    {d.name}
                  </Text>
                  {d.source === 'suggested' ? (
                    <Text style={styles.suggestedTag}>Suggested</Text>
                  ) : null}
                </Pressable>
              );
            })}
          </View>

          <View style={[styles.builderGroupHeader, { marginTop: 8 }]}>
            <Text style={styles.builderLabel}>3. Sabzi chunein (1 cup cooked)</Text>
            <Badge label="Ek chunein" tone="choose" />
          </View>
          <View style={styles.pillsWrap}>
            {LUNCH_SABZIS.map((s) => {
              const active = selectedSabzi.id === s.id;
              return (
                <Pressable
                  key={s.id}
                  onPress={() => setSabziId(s.id)}
                  style={[styles.optionPill, active && styles.optionPillActive]}
                >
                  <Text style={[styles.pillQty, active && styles.pillTextActive]}>
                    1 cup cooked
                  </Text>
                  <Text style={[styles.pillName, active && styles.pillTextActive]}>
                    {s.name}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.comboSummaryBox}>
            <Text style={styles.comboSummaryLabel}>Aapki custom thali (Saath mein khaayein):</Text>
            <Text style={styles.comboSummaryText}>{customLunchSummary}</Text>
          </View>

          <Pressable
            onPress={() =>
              openRecipeById(
                selectedDal.source === 'suggested'
                  ? 'recipe-lunch-rajma-chana'
                  : 'recipe-lunch-phulka-dal-sabzi'
              )
            }
            style={styles.miniRecipeBtn}
          >
            <Ionicons name="book-outline" size={16} color={COLORS.teal} />
            <Text style={styles.miniRecipeText}>Thali Banane ka Tareeqa Dekhein</Text>
          </Pressable>

          <View style={styles.actionsRow}>
            <Pressable
              onPress={() => selectMealChoice('lunch', customLunchId, customLunchSummary)}
              style={[
                styles.selectBtn,
                todayRecord?.choiceId === customLunchId && styles.selectBtnActive,
              ]}
            >
              <Text
                style={[
                  styles.selectBtnText,
                  todayRecord?.choiceId === customLunchId && styles.selectBtnTextActive,
                ]}
              >
                {todayRecord?.choiceId === customLunchId ? 'Chuna hua (Badlein)' : 'Aaj ye khaunga'}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => markMealEaten('lunch', customLunchId, customLunchSummary)}
              style={styles.eatenBtn}
            >
              <Text style={styles.eatenBtnText}>
                {todayRecord?.choiceId === customLunchId && todayRecord?.eaten
                  ? 'Kha liya ✓'
                  : 'Kha liya'}
              </Text>
            </Pressable>
          </View>
        </View>
      ) : null}

      {/* Standard / North Indian Choices List */}
      {slotId !== 'mid_morning' && !(slotId === 'lunch' && lunchTab === 'builder') ? (
        <View style={styles.sectionBlock}>
          {filteredNorth.length > 0 ? (
            <>
              {!meta.isSingleOptionOnly ? (
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>
                    {slotId === 'lunch' ? 'North Indian Preset Thalis' : 'North Indian & Chart Options'}
                  </Text>
                  <Badge label="Ek option chunein" tone="choose" />
                </View>
              ) : null}

              {filteredNorth.map((choice) => (
                <ChoiceCard
                  key={choice.id}
                  choice={choice}
                  isSelected={todayRecord?.choiceId === choice.id}
                  isEaten={Boolean(todayRecord?.choiceId === choice.id && todayRecord?.eaten)}
                  isFavorite={prefs.favorites.includes(choice.id)}
                  wasEatenYesterday={yesterdayChoiceId === choice.id}
                  chosenAtBreakfastToday={breakfastChoiceIdToday === choice.id}
                  onSelect={(summary) => selectMealChoice(slotId, choice.id, summary)}
                  onMarkEaten={(summary) => markMealEaten(slotId, choice.id, summary)}
                  onToggleFavorite={() => toggleFavorite(choice.id)}
                  onToggleHide={() => toggleHiddenChoice(choice.id)}
                  onOpenRecipe={(rec) => setActiveRecipe(rec)}
                />
              ))}
            </>
          ) : null}

          {/* Aaj South Indian? Section */}
          {filteredSouth.length > 0 ? (
            <View style={styles.southSection}>
              <Pressable
                onPress={() => setShowSouthIndian((v) => !v)}
                style={styles.southHeader}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Text style={styles.southTitle}>Aaj South Indian?</Text>
                  <Badge label={`${filteredSouth.length} option`} tone="south" />
                </View>
                <Ionicons
                  name={showSouthIndian ? 'chevron-up' : 'chevron-down'}
                  size={22}
                  color="#9C4221"
                />
              </Pressable>

              {showSouthIndian
                ? filteredSouth.map((choice) => (
                    <ChoiceCard
                      key={choice.id}
                      choice={choice}
                      isSelected={todayRecord?.choiceId === choice.id}
                      isEaten={Boolean(todayRecord?.choiceId === choice.id && todayRecord?.eaten)}
                      isFavorite={prefs.favorites.includes(choice.id)}
                      wasEatenYesterday={yesterdayChoiceId === choice.id}
                      chosenAtBreakfastToday={breakfastChoiceIdToday === choice.id}
                      onSelect={(summary) => selectMealChoice(slotId, choice.id, summary)}
                      onMarkEaten={(summary) => markMealEaten(slotId, choice.id, summary)}
                      onToggleFavorite={() => toggleFavorite(choice.id)}
                      onToggleHide={() => toggleHiddenChoice(choice.id)}
                      onOpenRecipe={(rec) => setActiveRecipe(rec)}
                    />
                  ))
                : null}
            </View>
          ) : null}

          {filteredNorth.length === 0 && filteredSouth.length === 0 ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyText}>
                Is filter mein koi dish nahi mili — &ldquo;Sabhi Options&rdquo; select karein.
              </Text>
            </View>
          ) : null}
        </View>
      ) : null}

      {/* LUNCH: Baaki lunch portions (Always visible!) */}
      {slotId === 'lunch' ? (
        <View style={styles.baakiCard}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Baaki lunch portions</Text>
            <Badge label="Apollo Chart" tone="chart" />
          </View>
          <Text style={styles.baakiSub}>
            Thali ke saath ye chart portions bhi include karein (tap karke tick karein ya recipe dekhein):
          </Text>
          <View style={styles.baakiList}>
            {LUNCH_BAAKI_PORTIONS.map((extra) => {
              const checked = lunchExtrasTicked.includes(extra.id);
              const rec = findRecipeForId(extra.id);
              return (
                <View
                  key={extra.id}
                  style={[styles.baakiRow, checked && styles.baakiRowChecked]}
                >
                  <Pressable
                    onPress={() => toggleLunchExtra(extra.id)}
                    style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}
                  >
                    <Ionicons
                      name={checked ? 'checkbox' : 'square-outline'}
                      size={22}
                      color={checked ? COLORS.primary : COLORS.textMuted}
                    />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.baakiQty}>{extra.quantity}</Text>
                      <Text style={styles.baakiName}>{extra.name}</Text>
                    </View>
                  </Pressable>
                  {rec ? (
                    <Pressable
                      onPress={() => setActiveRecipe(rec)}
                      style={styles.extraRecipeChip}
                    >
                      <Text style={styles.extraRecipeText}>Recipe</Text>
                    </Pressable>
                  ) : null}
                </View>
              );
            })}
          </View>
        </View>
      ) : null}

      {/* BREAKFAST & DINNER: Portion confirm karna hai list */}
      {(slotId === 'breakfast' || slotId === 'dinner') && unconfirmedPending.length > 0 ? (
        <View style={styles.unconfirmedCard}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Portion confirm karna hai</Text>
            <Badge label={`${unconfirmedPending.length} pending`} tone="choose" />
          </View>
          <Text style={styles.baakiSub}>
            In dishes ki recipe aap dekh sakte hain, lekin chart mein serving size missing hone ki wajah se pehle portion confirm karein tabhi ye suggestions mein aayenge:
          </Text>
          {unconfirmedPending.map((dish) => {
            const rec = findRecipeForId(dish.id);
            return (
              <View key={dish.id} style={styles.unconfirmedRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.unconfirmedName}>{dish.name}</Text>
                  <Text style={styles.unconfirmedReason}>{dish.reason}</Text>
                  {rec ? (
                    <Pressable onPress={() => setActiveRecipe(rec)} style={{ marginTop: 4 }}>
                      <Text style={styles.inlineRecipeLink}>Banane ka tareeqa dekhein →</Text>
                    </Pressable>
                  ) : null}
                </View>
                <Pressable
                  onPress={() => setPortionModalDish(dish)}
                  style={styles.confirmPortionBtn}
                >
                  <Text style={styles.confirmPortionText}>Portion set</Text>
                </Pressable>
              </View>
            );
          })}
        </View>
      ) : null}

      {/* Hidden items drawer */}
      {hiddenInThisSlot.length > 0 ? (
        <View style={styles.hiddenBox}>
          <Pressable
            onPress={() => setShowHidden((v) => !v)}
            style={styles.hiddenHeader}
          >
            <Text style={styles.hiddenTitle}>
              Chhupaye gaye options ({hiddenInThisSlot.length})
            </Text>
            <Ionicons
              name={showHidden ? 'chevron-up' : 'chevron-down'}
              size={20}
              color={COLORS.textMuted}
            />
          </Pressable>
          {showHidden
            ? hiddenInThisSlot.map((item) => (
                <View key={item.id} style={styles.hiddenRow}>
                  <Text style={styles.hiddenItemName}>{item.title}</Text>
                  <Pressable
                    onPress={() => toggleHiddenChoice(item.id)}
                    style={styles.unhideBtn}
                  >
                    <Text style={styles.unhideText}>Wapas laayein</Text>
                  </Pressable>
                </View>
              ))
            : null}
        </View>
      ) : null}

      <PortionModal
        visible={Boolean(portionModalDish)}
        dish={portionModalDish}
        existing={portionModalDish ? prefs.confirmedPortions[portionModalDish.id] : undefined}
        onClose={() => setPortionModalDish(null)}
        onSave={saveConfirmedPortion}
      />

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
    gap: 14,
  },
  headerCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    gap: 8,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  slotTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: COLORS.text,
  },
  slotTime: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.primary,
  },
  reminderChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 999,
  },
  reminderChipText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  helperText: {
    fontSize: 14,
    color: COLORS.textMuted,
    lineHeight: 20,
  },
  statusBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.primarySoft,
    borderRadius: 12,
    padding: 10,
    marginTop: 4,
  },
  statusBoxEaten: {
    backgroundColor: '#DCFCE7',
  },
  statusLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  statusValue: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.text,
  },
  filterRow: {
    gap: 8,
    paddingVertical: 2,
  },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterPillActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterPillText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  filterPillTextActive: {
    color: COLORS.white,
  },
  sectionBlock: {
    gap: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: COLORS.text,
  },
  tabSwitch: {
    flexDirection: 'row',
    backgroundColor: COLORS.surfaceMuted,
    borderRadius: 14,
    padding: 4,
    gap: 4,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 11,
    alignItems: 'center',
  },
  tabBtnActive: {
    backgroundColor: COLORS.surface,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  tabTextActive: {
    color: COLORS.primaryDark,
    fontWeight: '900',
  },
  builderCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    gap: 10,
  },
  builderBanner: {
    width: '100%',
    height: 130,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceMuted,
  },
  builderGroupHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  builderLabel: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.text,
  },
  pillsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  optionPill: {
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    backgroundColor: COLORS.bg,
  },
  optionPillActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primarySoft,
  },
  pillQty: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  pillName: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  pillTextActive: {
    color: COLORS.primaryDark,
  },
  suggestedTag: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.purple,
    marginTop: 2,
  },
  comboSummaryBox: {
    backgroundColor: COLORS.primarySoft,
    borderRadius: 12,
    padding: 12,
    gap: 4,
    marginTop: 4,
  },
  comboSummaryLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  comboSummaryText: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
    lineHeight: 22,
  },
  recipeRowBtns: {
    flexDirection: 'row',
    gap: 8,
  },
  miniRecipeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.tealSoft,
    borderRadius: 10,
    paddingVertical: 9,
    paddingHorizontal: 10,
  },
  miniRecipeText: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.teal,
  },
  quickComboCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    gap: 10,
  },
  quickComboActive: {
    borderColor: COLORS.primary,
    backgroundColor: '#F3FAF6',
  },
  quickComboText: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 2,
  },
  selectBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 14,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    alignItems: 'center',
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
    paddingVertical: 13,
    borderRadius: 14,
    backgroundColor: '#15803D',
    alignItems: 'center',
  },
  eatenBtnText: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.white,
  },
  southSection: {
    gap: 10,
    marginTop: 6,
  },
  southHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FDF2E9',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#FBD38D',
  },
  southTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#9C4221',
  },
  emptyBox: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: COLORS.textMuted,
    fontWeight: '600',
    textAlign: 'center',
  },
  baakiCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    gap: 10,
  },
  baakiSub: {
    fontSize: 14,
    color: COLORS.textMuted,
    lineHeight: 20,
  },
  baakiList: {
    gap: 8,
  },
  baakiRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 12,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  baakiRowChecked: {
    backgroundColor: COLORS.primarySoft,
    borderColor: COLORS.primary,
  },
  baakiQty: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  baakiName: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
  },
  extraRecipeChip: {
    backgroundColor: COLORS.tealSoft,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  extraRecipeText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.teal,
  },
  unconfirmedCard: {
    backgroundColor: '#FFFBEB',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1.5,
    borderColor: '#FDE68A',
    gap: 10,
  },
  unconfirmedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.surface,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  unconfirmedName: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
  },
  unconfirmedReason: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  inlineRecipeLink: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.teal,
  },
  confirmPortionBtn: {
    backgroundColor: COLORS.amber,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 10,
  },
  confirmPortionText: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.white,
  },
  hiddenBox: {
    backgroundColor: COLORS.surfaceMuted,
    borderRadius: 14,
    padding: 14,
    gap: 8,
  },
  hiddenHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  hiddenTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  hiddenRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: 10,
    borderRadius: 10,
  },
  hiddenItemName: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  unhideBtn: {
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  unhideText: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
});
