import React from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Fonts, Radius, Space, TeamColors } from '@/constants/theme';
import { haptic } from '@/lib/haptics';
import { useSettings } from '@/state/settings';
import { Icon } from './icons';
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
      <Txt display size={18}>{label}</Txt>
      <View style={[styles.inputRow, { backgroundColor: color, borderColor: colors.chalk }]}>
        <Icon name="pennant" size={24} color="#FFFFFF" fill="#FFFFFF" />
        <TextInput
          value={name}
          onChangeText={onChangeName}
          placeholder={placeholder}
          placeholderTextColor="rgba(255,255,255,0.7)"
          maxLength={20}
          autoCapitalize="characters"
          autoFocus={autoFocus}
          selectTextOnFocus
          style={[styles.input, { color: '#FFFFFF', fontSize: fs(22) }]}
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
              style={[styles.swatch, { backgroundColor: c.value, borderColor: selected ? colors.accent : 'rgba(255,255,255,0.6)' }]}
            >
              {selected ? <Icon name="check" size={16} color="#FFFFFF" strokeWidth={3} /> : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: Space.sm },
  inputRow: { flexDirection: 'row', alignItems: 'center', borderRadius: Radius.md, borderWidth: 2.5, paddingHorizontal: Space.md, gap: Space.sm },
  input: { flex: 1, paddingVertical: Space.sm + 2, fontFamily: Fonts.display, letterSpacing: 0.5 },
  swatches: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  swatch: { width: 30, height: 30, borderRadius: 15, borderWidth: 2.5, alignItems: 'center', justifyContent: 'center' },
});
