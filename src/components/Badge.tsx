import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS } from '../theme/colors';

export type BadgeTone = 'chart' | 'suggested' | 'confirmed' | 'together' | 'choose' | 'south' | 'eaten' | 'selected';

const TONE_MAP: Record<BadgeTone, { bg: string; fg: string }> = {
  chart: { bg: COLORS.primarySoft, fg: COLORS.primaryDark },
  suggested: { bg: COLORS.purpleSoft, fg: COLORS.purple },
  confirmed: { bg: COLORS.tealSoft, fg: COLORS.teal },
  together: { bg: COLORS.tealSoft, fg: COLORS.teal },
  choose: { bg: COLORS.amberSoft, fg: COLORS.amber },
  south: { bg: '#FDF2E9', fg: '#9C4221' },
  eaten: { bg: '#DCFCE7', fg: '#166534' },
  selected: { bg: COLORS.primary, fg: COLORS.white },
};

export function Badge({ label, tone }: { label: string; tone: BadgeTone }) {
  const palette = TONE_MAP[tone];
  return (
    <View style={[styles.badge, { backgroundColor: palette.bg }]}>
      <Text style={[styles.text, { color: palette.fg }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
});
