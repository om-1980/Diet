import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SKIMMED_MILK_VS_GREEN_TEA_NOTE } from '../data/recipes';
import { COLORS } from '../theme/colors';

export function GreenTeaNoteCard() {
  const [expanded, setExpanded] = useState(false);

  return (
    <View style={styles.card}>
      <Pressable
        onPress={() => setExpanded((v) => !v)}
        style={styles.header}
      >
        <View style={styles.iconWrap}>
          <Ionicons name="leaf-outline" size={20} color={COLORS.teal} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>{SKIMMED_MILK_VS_GREEN_TEA_NOTE.title}</Text>
          <Text style={styles.subtitle}>
            {expanded ? 'Tap karke band karein' : 'Apollo Chart Dietitian Note padhein'}
          </Text>
        </View>
        <Ionicons
          name={expanded ? 'chevron-up' : 'chevron-down'}
          size={20}
          color={COLORS.teal}
        />
      </Pressable>

      {expanded ? (
        <View style={styles.body}>
          <Text style={styles.summary}>{SKIMMED_MILK_VS_GREEN_TEA_NOTE.summary}</Text>
          {SKIMMED_MILK_VS_GREEN_TEA_NOTE.points.map((pt) => (
            <View key={pt} style={styles.pointRow}>
              <Text style={styles.bullet}>•</Text>
              <Text style={styles.pointText}>{pt}</Text>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.tealSoft,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#99D5E8',
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 13,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.teal,
  },
  subtitle: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  body: {
    paddingHorizontal: 14,
    paddingBottom: 14,
    gap: 8,
  },
  summary: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
    lineHeight: 19,
  },
  pointRow: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'flex-start',
  },
  bullet: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.teal,
  },
  pointText: {
    flex: 1,
    fontSize: 13,
    color: COLORS.text,
    lineHeight: 19,
  },
});
