import React from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Radius, Space, TeamColors } from '@/constants/theme';
import { haptic } from '@/lib/haptics';
import { useSettings } from '@/state/settings';
import { Txt } from './ui';

interface TeamEditorProps {
  label: string;
  name: string;
  color: string;
  placeholder: string;
  onChangeName: (v: string) => void;
  onChangeColor: (v: string) => void;
  autoFocus?: boolean;
}

export function TeamEditor({ label, name, color, placeholder, onChangeName, onChangeColor, autoFocus }: TeamEditorProps) {
  const { colors, fs } = useSettings();
  return (
    <View style={styles.wrap}>
      <Txt size={12} weight="700" muted caps>{label}</Txt>
      <View style={[styles.inputRow, { backgroundColor: colors.surfaceHigh, borderColor: color }]}>
        <View style={[styles.dot, { backgroundColor: color }]} />
        <TextInput
          value={name}
          onChangeText={onChangeName}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          maxLength={20}
          autoCapitalize="characters"
          autoFocus={autoFocus}
          selectTextOnFocus
          style={[styles.input, { color: colors.text, fontSize: fs(18) }]}
        />
      </View>
      <View style={styles.swatches}>
        {TeamColors.map((c) => {
          const selected = c.value === color;
          return (
            <Pressable
              key={c.value}
              accessibilityRole="button"
              accessibilityLabel={`Color ${c.name}`}
              accessibilityState={{ selected }}
              hitSlop={4}
              onPress={() => { haptic('light'); onChangeColor(c.value); }}
              style={[styles.swatch, { backgroundColor: c.value }, selected && { borderColor: colors.text }]}
            >
              {selected ? <Ionicons name="checkmark" size={16} color="#FFFFFF" /> : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: Space.sm },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radius.md,
    borderWidth: 2,
    paddingHorizontal: Space.md,
    gap: Space.sm,
  },
  dot: { width: 12, height: 12, borderRadius: 6 },
  input: { flex: 1, paddingVertical: Space.md, fontWeight: '800', letterSpacing: 0.5 },
  swatches: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  swatch: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
