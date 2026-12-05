import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { COLORS } from '../theme/colors';
import type { ConfirmedPortion, UnconfirmedDish } from '../types/diet';

interface PortionModalProps {
  visible: boolean;
  dish: UnconfirmedDish | null;
  existing?: ConfirmedPortion;
  onClose: () => void;
  onSave: (portion: ConfirmedPortion) => void;
}

const UNIT_SUGGESTIONS = ['pieces', 'cups (150 ml)', 'phulke', 'slices'];

function PortionForm({
  dish,
  existing,
  onClose,
  onSave,
}: {
  dish: UnconfirmedDish;
  existing?: ConfirmedPortion;
  onClose: () => void;
  onSave: (portion: ConfirmedPortion) => void;
}) {
  const [quantity, setQuantity] = useState(existing?.quantity ?? '');
  const [unit, setUnit] = useState(existing?.unit ?? dish.defaultUnit);
  const [sides, setSides] = useState(existing?.sides ?? '');
  const [error, setError] = useState('');

  const handleConfirm = () => {
    if (!quantity.trim()) {
      setError('Pehle exact quantity likhein (jaise 1, 2, ya 1½).');
      return;
    }
    if (!unit.trim()) {
      setError('Unit likhein (jaise pieces ya cups).');
      return;
    }
    onSave({
      dishId: dish.id,
      quantity: quantity.trim(),
      unit: unit.trim(),
      sides: sides.trim() || undefined,
      confirmedAt: new Date().toISOString(),
    });
    onClose();
  };

  return (
    <View style={styles.sheet}>
      <Text style={styles.title}>Portion confirm karein</Text>
      <Text style={styles.dishName}>{dish.name}</Text>
      <Text style={styles.reason}>{dish.reason}</Text>

      <Text style={styles.label}>Kitna khayenge? (Quantity)</Text>
      <TextInput
        value={quantity}
        onChangeText={(val) => {
          setQuantity(val);
          setError('');
        }}
        placeholder="e.g. 2 ya 1½"
        placeholderTextColor="#8B9B91"
        style={styles.input}
      />

      <Text style={styles.label}>Unit (1 cup = 150 ml)</Text>
      <TextInput
        value={unit}
        onChangeText={(val) => {
          setUnit(val);
          setError('');
        }}
        placeholder={dish.defaultUnit}
        placeholderTextColor="#8B9B91"
        style={styles.input}
      />
      <View style={styles.chipsRow}>
        {UNIT_SUGGESTIONS.map((u) => (
          <Pressable
            key={u}
            onPress={() => setUnit(u)}
            style={[styles.chip, unit === u && styles.chipActive]}
          >
            <Text style={[styles.chipText, unit === u && styles.chipTextActive]}>{u}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.label}>Saath mein side (optional)</Text>
      <TextInput
        value={sides}
        onChangeText={setSides}
        placeholder={dish.suggestedSidesPlaceholder}
        placeholderTextColor="#8B9B91"
        style={styles.input}
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <View style={styles.actions}>
        <Pressable onPress={onClose} style={styles.cancelBtn}>
          <Text style={styles.cancelText}>Cancel</Text>
        </Pressable>
        <Pressable onPress={handleConfirm} style={styles.saveBtn}>
          <Text style={styles.saveText}>Confirm Portion</Text>
        </Pressable>
      </View>
    </View>
  );
}

export function PortionModal({
  visible,
  dish,
  existing,
  onClose,
  onSave,
}: PortionModalProps) {
  if (!visible || !dish) return null;

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <PortionForm
          key={`${dish.id}:${existing?.confirmedAt ?? 'new'}`}
          dish={dish}
          existing={existing}
          onClose={onClose}
          onSave={onSave}
        />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(19, 32, 24, 0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    gap: 10,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text,
  },
  dishName: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.primary,
  },
  reason: {
    fontSize: 14,
    color: COLORS.textMuted,
    lineHeight: 20,
    marginBottom: 4,
  },
  label: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 4,
  },
  input: {
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: COLORS.text,
    backgroundColor: COLORS.bg,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: COLORS.surfaceMuted,
  },
  chipActive: {
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  chipTextActive: {
    color: COLORS.primaryDark,
  },
  error: {
    color: COLORS.danger,
    fontSize: 14,
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 10,
    marginBottom: 8,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: COLORS.surfaceMuted,
    alignItems: 'center',
  },
  cancelText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  saveBtn: {
    flex: 2,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
  },
  saveText: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.white,
  },
});
