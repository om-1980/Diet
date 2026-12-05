import React, { useState } from 'react';
import { Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { COLORS } from '../theme/colors';
import { formatTime12h } from '../utils/kolkataTime';

interface TimePickerModalProps {
  visible: boolean;
  slotTitle: string;
  initialHour: number;
  initialMinute: number;
  onClose: () => void;
  onConfirm: (hour: number, minute: number) => void;
}

function FallbackTimePicker({
  slotTitle,
  initialHour,
  initialMinute,
  onClose,
  onConfirm,
}: Omit<TimePickerModalProps, 'visible'>) {
  const [hour, setHour] = useState(initialHour);
  const [minute, setMinute] = useState(initialMinute);

  const adjustMinutes = (delta: number) => {
    const total = (((hour * 60 + minute + delta) % 1440) + 1440) % 1440;
    setHour(Math.floor(total / 60));
    setMinute(total % 60);
  };

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{slotTitle} · IST Time Badlein</Text>
      <Text style={styles.subtitle}>Asia/Kolkata timezone</Text>
      <Text style={styles.timeReadout}>{formatTime12h(hour, minute)}</Text>
      <View style={styles.steppers}>
        <Pressable style={styles.stepBtn} onPress={() => adjustMinutes(-15)}>
          <Text style={styles.stepText}>-15 min</Text>
        </Pressable>
        <Pressable style={styles.stepBtn} onPress={() => adjustMinutes(-5)}>
          <Text style={styles.stepText}>-5 min</Text>
        </Pressable>
        <Pressable style={styles.stepBtn} onPress={() => adjustMinutes(5)}>
          <Text style={styles.stepText}>+5 min</Text>
        </Pressable>
        <Pressable style={styles.stepBtn} onPress={() => adjustMinutes(15)}>
          <Text style={styles.stepText}>+15 min</Text>
        </Pressable>
      </View>
      <View style={styles.actions}>
        <Pressable style={styles.cancelBtn} onPress={onClose}>
          <Text style={styles.cancelText}>Cancel</Text>
        </Pressable>
        <Pressable style={styles.saveBtn} onPress={() => onConfirm(hour, minute)}>
          <Text style={styles.saveText}>Save Time</Text>
        </Pressable>
      </View>
    </View>
  );
}

export function TimePickerModal({
  visible,
  slotTitle,
  initialHour,
  initialMinute,
  onClose,
  onConfirm,
}: TimePickerModalProps) {
  if (!visible) return null;

  if (Platform.OS === 'android') {
    const pickerDate = new Date();
    pickerDate.setHours(initialHour, initialMinute, 0, 0);

    const handleNativeChange = (event: DateTimePickerEvent, selectedDate?: Date) => {
      if (event.type === 'dismissed') {
        onClose();
        return;
      }
      if (event.type === 'set' && selectedDate) {
        onConfirm(selectedDate.getHours(), selectedDate.getMinutes());
      } else {
        onClose();
      }
    };

    return (
      <DateTimePicker
        value={pickerDate}
        mode="time"
        is24Hour={false}
        onChange={handleNativeChange}
      />
    );
  }

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <FallbackTimePicker
          key={`${slotTitle}:${initialHour}:${initialMinute}`}
          slotTitle={slotTitle}
          initialHour={initialHour}
          initialMinute={initialMinute}
          onClose={onClose}
          onConfirm={onConfirm}
        />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(19, 32, 24, 0.45)',
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 20,
    gap: 12,
  },
  title: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.text,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textMuted,
  },
  timeReadout: {
    fontSize: 32,
    fontWeight: '800',
    color: COLORS.primary,
    textAlign: 'center',
    marginVertical: 8,
  },
  steppers: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  stepBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: COLORS.surfaceMuted,
    alignItems: 'center',
  },
  stepText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceMuted,
    alignItems: 'center',
  },
  cancelText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  saveBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
  },
  saveText: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.white,
  },
});
