import React from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';

import { STRIPE } from '@/constants/theme';
import { useSettings } from '@/state/settings';

/**
 * The field: alternating mowing stripes with a chalk yard line every two
 * stripes. Sits behind every screen.
 */
export function FieldBackground() {
  const { colors } = useSettings();
  const { height } = useWindowDimensions();
  const count = Math.ceil(height / STRIPE) + 1;

  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: colors.stripeA, overflow: 'hidden' }]}>
      {Array.from({ length: count }).map((_, i) => (
        <View key={i} style={{ height: STRIPE, backgroundColor: i % 2 ? colors.stripeB : colors.stripeA }}>
          {i % 2 === 0 && i > 0 ? <View style={[styles.yardLine, { backgroundColor: colors.border }]} /> : null}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  yardLine: { height: 2, opacity: 0.45 },
});
