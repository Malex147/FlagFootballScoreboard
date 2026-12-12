import React from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  PressableProps,
  ScrollView,
  StyleProp,
  StyleSheet,
  Switch,
  Text,
  TextProps,
  View,
  ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Fonts, MaxContentWidth, Radius, Space } from '@/constants/theme';
import { haptic } from '@/lib/haptics';
import { useSettings } from '@/state/settings';
import { FieldBackground } from './field';
import { Icon, IconName } from './icons';

export type { IconName };

// ─── Text ────────────────────────────────────────────────────────────────────

type Weight = 'regular' | 'semibold' | 'bold';

interface TxtProps extends TextProps {
  size?: number;
  weight?: Weight;
  /** Anton, the scoreboard face. */
  display?: boolean;
  color?: string;
  muted?: boolean;
  center?: boolean;
}

const bodyFont: Record<Weight, string> = { regular: Fonts.body, semibold: Fonts.bodySemi, bold: Fonts.bodyBold };

/** Text that follows the theme and the user's text-size preference. */
export function Txt({ size = 16, weight = 'regular', display, color, muted, center, style, ...rest }: TxtProps) {
  const { colors, fs } = useSettings();
  return (
    <Text
      {...rest}
      style={[
        {
          fontFamily: display ? Fonts.display : bodyFont[weight],
          fontSize: fs(size),
          color: color ?? (muted ? colors.textMuted : colors.text),
        },
        display && { letterSpacing: 0.3 },
        center && { textAlign: 'center' },
        style,
      ]}
    />
  );
}

// ─── Screen ──────────────────────────────────────────────────────────────────

interface ScreenProps {
  children: React.ReactNode;
  scroll?: boolean;
  edges?: ('top' | 'bottom' | 'left' | 'right')[];
  contentStyle?: StyleProp<ViewStyle>;
}

export function Screen({ children, scroll = true, edges = ['top', 'left', 'right'], contentStyle }: ScreenProps) {
  const inner = [styles.screenContent, contentStyle];
  return (
    <View style={styles.flex}>
      <FieldBackground />
      <SafeAreaView edges={edges} style={styles.flex}>
        {scroll ? (
          <ScrollView contentContainerStyle={inner} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            {children}
          </ScrollView>
        ) : (
          <View style={[styles.flex, inner]}>{children}</View>
        )}
      </SafeAreaView>
    </View>
  );
}

export function ScreenHeader({ title, subtitle, right }: { title: string; subtitle?: string; right?: React.ReactNode }) {
  return (
    <View style={styles.screenHeader}>
      <View style={styles.flex}>
        <Txt display size={40} style={{ lineHeight: 50 }}>{title}</Txt>
        {subtitle ? <Txt muted weight="semibold" size={15}>{subtitle}</Txt> : null}
      </View>
      {right}
    </View>
  );
}

// ─── Card ────────────────────────────────────────────────────────────────────

/** A darker patch of turf that groups related content. */
export function Card({ children, style, onPress }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void }) {
  const { colors } = useSettings();
  const base = [styles.card, { backgroundColor: colors.surface }, style];
  if (!onPress) return <View style={base}>{children}</View>;
  return (
    <Pressable onPress={() => { haptic('light'); onPress(); }} style={({ pressed }) => [base, pressed && styles.pressed]}>
      {children}
    </Pressable>
  );
}

export function SectionLabel({ children }: { children: string }) {
  return <Txt display size={20} style={styles.sectionLabel}>{children}</Txt>;
}

// ─── Button ──────────────────────────────────────────────────────────────────

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'accent';

interface ButtonProps extends Omit<PressableProps, 'style' | 'children'> {
  label: string;
  icon?: IconName;
  variant?: ButtonVariant;
  color?: string; // overrides the fill for primary
  size?: 'md' | 'lg';
  style?: StyleProp<ViewStyle>;
}

export function Button({ label, icon, variant = 'secondary', color, size = 'md', style, onPress, disabled, ...rest }: ButtonProps) {
  const { colors, fs } = useSettings();
  const fills: Record<ButtonVariant, { bg: string; fg: string; border?: string; dashed?: boolean }> = {
    primary: { bg: color ?? colors.chalk, fg: color ? '#FFFFFF' : colors.onChalk },
    accent: { bg: colors.accent, fg: colors.onAccent },
    secondary: { bg: colors.surfaceHigh, fg: colors.text },
    ghost: { bg: 'transparent', fg: colors.text, border: colors.border, dashed: true },
    danger: { bg: colors.danger, fg: '#FFFFFF' },
  };
  const f = fills[variant];
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      {...rest}
      onPress={(e) => { haptic('light'); onPress?.(e); }}
      style={({ pressed }) => [
        styles.button,
        size === 'lg' && styles.buttonLg,
        { backgroundColor: f.bg, borderColor: f.border ?? f.bg, borderStyle: f.dashed ? 'dashed' : 'solid' },
        disabled && { opacity: 0.45 },
        pressed && styles.pressed,
        style,
      ]}
    >
      {icon ? <Icon name={icon} size={fs(size === 'lg' ? 22 : 19)} color={f.fg} /> : null}
      <Text style={{ color: f.fg, fontFamily: Fonts.display, fontSize: fs(size === 'lg' ? 21 : 17), letterSpacing: 0.4 }}>{label}</Text>
    </Pressable>
  );
}

export function IconButton({ icon, onPress, label, color, badge }: { icon: IconName; onPress: () => void; label: string; color?: string; badge?: number }) {
  const { colors } = useSettings();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={8}
      onPress={() => { haptic('light'); onPress(); }}
      style={({ pressed }) => [styles.iconButton, { backgroundColor: colors.surface }, pressed && styles.pressed]}
    >
      <Icon name={icon} size={22} color={color ?? colors.text} />
      {badge ? (
        <View style={[styles.badge, { backgroundColor: colors.accent }]}>
          <Text style={{ color: colors.onAccent, fontSize: 11, fontFamily: Fonts.display }}>{badge}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

// ─── Segmented control ───────────────────────────────────────────────────────

interface SegmentedProps<T extends string | number> {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}

export function Segmented<T extends string | number>({ options, value, onChange }: SegmentedProps<T>) {
  const { colors, fs } = useSettings();
  return (
    <View style={[styles.segmented, { backgroundColor: colors.surface }]}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Pressable
            key={String(o.value)}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => { haptic('light'); onChange(o.value); }}
            style={[styles.segment, active && { backgroundColor: colors.chalk }]}
          >
            <Text style={{ fontSize: fs(15), fontFamily: active ? Fonts.bodyBold : Fonts.bodySemi, color: active ? colors.onChalk : colors.textMuted }}>
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

// ─── Rows ────────────────────────────────────────────────────────────────────

export function ToggleRow({ label, hint, value, onChange }: { label: string; hint?: string; value: boolean; onChange: (v: boolean) => void }) {
  const { colors } = useSettings();
  return (
    <View style={styles.row}>
      <View style={styles.flex}>
        <Txt weight="bold">{label}</Txt>
        {hint ? <Txt muted size={14} style={{ marginTop: 2 }}>{hint}</Txt> : null}
      </View>
      <Switch
        value={value}
        onValueChange={(v) => { haptic('light'); onChange(v); }}
        trackColor={{ true: colors.accent, false: colors.surfaceHigh }}
        thumbColor="#FFFFFF"
        // @ts-expect-error react-native-web prop: thumb color while on
        activeThumbColor="#FFFFFF"
      />
    </View>
  );
}

export function Stepper({ label, value, onChange, min, max, step = 1, suffix }: { label: string; value: number; onChange: (v: number) => void; min: number; max: number; step?: number; suffix?: string }) {
  const { colors } = useSettings();
  const btn = (icon: IconName, next: number, disabled: boolean, a11y: string) => (
    <Pressable
      accessibilityLabel={a11y}
      disabled={disabled}
      hitSlop={6}
      onPress={() => { haptic('light'); onChange(next); }}
      style={({ pressed }) => [styles.stepBtn, { backgroundColor: colors.surfaceHigh, opacity: disabled ? 0.4 : 1 }, pressed && styles.pressed]}
    >
      <Icon name={icon} size={20} color={colors.text} />
    </Pressable>
  );
  return (
    <View style={styles.row}>
      <Txt weight="bold" style={styles.flex}>{label}</Txt>
      {btn('minus', Math.max(min, value - step), value <= min, `Menos ${label}`)}
      <Txt display size={22} center style={{ minWidth: 66 }}>{`${value}${suffix ?? ''}`}</Txt>
      {btn('plus', Math.min(max, value + step), value >= max, `Más ${label}`)}
    </View>
  );
}

/** A chalk line. */
export function Divider() {
  const { colors } = useSettings();
  return <View style={{ height: 1.5, backgroundColor: colors.border, opacity: 0.5 }} />;
}

// ─── Dialog ──────────────────────────────────────────────────────────────────

interface DialogProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  message?: string;
  icon?: IconName;
  iconColor?: string;
  iconFill?: string;
  children?: React.ReactNode;
  actions?: React.ReactNode;
}

export function Dialog({ visible, onClose, title, message, icon, iconColor, iconFill, children, actions }: DialogProps) {
  const { colors } = useSettings();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
        <Pressable style={[styles.overlay, { backgroundColor: colors.overlay }]} onPress={onClose}>
          <Pressable style={[styles.dialog, { backgroundColor: colors.solid, borderColor: colors.border }]} onPress={() => {}}>
            {icon ? (
              <View style={[styles.dialogIcon, { backgroundColor: colors.surfaceHigh }]}>
                <Icon name={icon} size={30} color={iconColor ?? colors.accent} fill={iconFill} />
              </View>
            ) : null}
            {title ? <Txt display size={28} center>{title}</Txt> : null}
            {message ? <Txt muted center style={{ lineHeight: 22 }}>{message}</Txt> : null}
            {children}
            {actions ? <View style={styles.dialogActions}>{actions}</View> : null}
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}

/** Two-button confirmation for destructive actions. */
export function ConfirmDialog({ visible, onClose, onConfirm, title, message, confirmLabel }: { visible: boolean; onClose: () => void; onConfirm: () => void; title: string; message: string; confirmLabel: string }) {
  return (
    <Dialog
      visible={visible}
      onClose={onClose}
      title={title}
      message={message}
      icon="penalty"
      iconFill="#FFD23F"
      actions={
        <>
          <Button label="Cancelar" variant="secondary" onPress={onClose} style={styles.flex} />
          <Button label={confirmLabel} variant="danger" onPress={() => { onClose(); onConfirm(); }} style={styles.flex} />
        </>
      }
    />
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.75, transform: [{ scale: 0.97 }] },
  screenContent: {
    padding: Space.lg,
    paddingBottom: Space.xxl,
    gap: Space.md,
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
  },
  screenHeader: { flexDirection: 'row', alignItems: 'center', gap: Space.md, marginTop: Space.sm, marginBottom: Space.xs },
  card: { borderRadius: Radius.lg, padding: Space.lg, gap: Space.md },
  sectionLabel: { marginTop: Space.md },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Space.sm,
    minHeight: 50,
    paddingHorizontal: Space.lg,
    borderRadius: Radius.md,
    borderWidth: 2,
  },
  buttonLg: { minHeight: 60 },
  iconButton: { width: 46, height: 46, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center' },
  badge: {
    position: 'absolute',
    top: -5,
    right: -5,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmented: { flexDirection: 'row', borderRadius: Radius.md, padding: 4, gap: 4 },
  segment: { flex: 1, minHeight: 42, alignItems: 'center', justifyContent: 'center', borderRadius: Radius.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: Space.md, minHeight: 46 },
  stepBtn: { width: 40, height: 40, borderRadius: Radius.sm, alignItems: 'center', justifyContent: 'center' },
  overlay: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: Space.xl },
  dialog: {
    width: '100%',
    maxWidth: 390,
    borderRadius: Radius.xl,
    borderWidth: 2,
    padding: Space.xl,
    gap: Space.md,
    alignItems: 'stretch',
  },
  dialogIcon: { width: 58, height: 58, borderRadius: 29, alignItems: 'center', justifyContent: 'center', alignSelf: 'center' },
  dialogActions: { flexDirection: 'row', gap: Space.sm, marginTop: Space.sm },
});
