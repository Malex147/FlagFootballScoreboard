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
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { MaxContentWidth, Radius, Space } from '@/constants/theme';
import { haptic } from '@/lib/haptics';
import { useSettings } from '@/state/settings';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

// ─── Text ────────────────────────────────────────────────────────────────────

interface TxtProps extends TextProps {
  size?: number;
  weight?: TextStyle['fontWeight'];
  color?: string;
  muted?: boolean;
  center?: boolean;
  caps?: boolean;
}

/** Text that follows the theme and the user's text-size preference. */
export function Txt({ size = 15, weight = '400', color, muted, center, caps, style, ...rest }: TxtProps) {
  const { colors, fs } = useSettings();
  return (
    <Text
      {...rest}
      style={[
        {
          fontSize: fs(size),
          fontWeight: weight,
          color: color ?? (muted ? colors.textMuted : colors.text),
        },
        center && { textAlign: 'center' },
        caps && { textTransform: 'uppercase', letterSpacing: 1.2 },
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
  const { colors } = useSettings();
  const inner = [styles.screenContent, contentStyle];
  return (
    <SafeAreaView edges={edges} style={[styles.flex, { backgroundColor: colors.bg }]}>
      {scroll ? (
        <ScrollView contentContainerStyle={inner} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.flex, inner]}>{children}</View>
      )}
    </SafeAreaView>
  );
}

export function ScreenHeader({ title, subtitle, right }: { title: string; subtitle?: string; right?: React.ReactNode }) {
  return (
    <View style={styles.screenHeader}>
      <View style={styles.flex}>
        <Txt size={30} weight="800">{title}</Txt>
        {subtitle ? <Txt muted size={14} style={{ marginTop: 2 }}>{subtitle}</Txt> : null}
      </View>
      {right}
    </View>
  );
}

// ─── Card ────────────────────────────────────────────────────────────────────

export function Card({ children, style, onPress }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void }) {
  const { colors } = useSettings();
  const base = [styles.card, { backgroundColor: colors.surface, borderColor: colors.border }, style];
  if (!onPress) return <View style={base}>{children}</View>;
  return (
    <Pressable
      onPress={() => { haptic('light'); onPress(); }}
      style={({ pressed }) => [base, pressed && styles.pressed]}
    >
      {children}
    </Pressable>
  );
}

export function SectionLabel({ children }: { children: string }) {
  return <Txt size={12} weight="700" muted caps style={styles.sectionLabel}>{children}</Txt>;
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

export function Button({ label, icon, variant = 'secondary', color, size = 'md', style, onPress, ...rest }: ButtonProps) {
  const { colors, fs } = useSettings();
  const fills: Record<ButtonVariant, { bg: string; fg: string; border?: string }> = {
    primary: { bg: color ?? colors.text, fg: color ? '#FFFFFF' : colors.bg },
    accent: { bg: colors.accent, fg: colors.onAccent },
    secondary: { bg: colors.surfaceHigh, fg: colors.text },
    ghost: { bg: 'transparent', fg: colors.text, border: colors.border },
    danger: { bg: colors.danger, fg: '#FFFFFF' },
  };
  const f = fills[variant];
  return (
    <Pressable
      accessibilityRole="button"
      {...rest}
      onPress={(e) => { haptic('light'); onPress?.(e); }}
      style={({ pressed }) => [
        styles.button,
        size === 'lg' && styles.buttonLg,
        { backgroundColor: f.bg, borderColor: f.border ?? f.bg },
        pressed && styles.pressed,
        style,
      ]}
    >
      {icon ? <Ionicons name={icon} size={fs(size === 'lg' ? 20 : 17)} color={f.fg} /> : null}
      <Text style={{ color: f.fg, fontSize: fs(size === 'lg' ? 17 : 15), fontWeight: '700' }}>{label}</Text>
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
      style={({ pressed }) => [styles.iconButton, { backgroundColor: colors.surface, borderColor: colors.border }, pressed && styles.pressed]}
    >
      <Ionicons name={icon} size={20} color={color ?? colors.text} />
      {badge ? (
        <View style={[styles.badge, { backgroundColor: colors.accent }]}>
          <Text style={{ color: colors.onAccent, fontSize: 10, fontWeight: '800' }}>{badge}</Text>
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
    <View style={[styles.segmented, { backgroundColor: colors.surfaceHigh }]}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Pressable
            key={String(o.value)}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => { haptic('light'); onChange(o.value); }}
            style={[styles.segment, active && { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <Text style={{ fontSize: fs(14), fontWeight: active ? '700' : '500', color: active ? colors.text : colors.textMuted }}>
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
        <Txt weight="600">{label}</Txt>
        {hint ? <Txt muted size={13} style={{ marginTop: 2 }}>{hint}</Txt> : null}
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
      <Ionicons name={icon} size={18} color={colors.text} />
    </Pressable>
  );
  return (
    <View style={styles.row}>
      <Txt weight="600" style={styles.flex}>{label}</Txt>
      {btn('remove', Math.max(min, value - step), value <= min, `Menos ${label}`)}
      <Txt weight="800" size={17} center style={{ minWidth: 64 }}>{`${value}${suffix ?? ''}`}</Txt>
      {btn('add', Math.min(max, value + step), value >= max, `Más ${label}`)}
    </View>
  );
}

export function Divider() {
  const { colors } = useSettings();
  return <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: colors.border }} />;
}

// ─── Dialog ──────────────────────────────────────────────────────────────────

interface DialogProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  message?: string;
  icon?: IconName;
  iconColor?: string;
  children?: React.ReactNode;
  actions?: React.ReactNode;
}

export function Dialog({ visible, onClose, title, message, icon, iconColor, children, actions }: DialogProps) {
  const { colors } = useSettings();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
        <Pressable style={[styles.overlay, { backgroundColor: colors.overlay }]} onPress={onClose}>
          <Pressable style={[styles.dialog, { backgroundColor: colors.surface, borderColor: colors.border }]} onPress={() => {}}>
            {icon ? (
              <View style={[styles.dialogIcon, { backgroundColor: colors.surfaceHigh }]}>
                <Ionicons name={icon} size={26} color={iconColor ?? colors.accent} />
              </View>
            ) : null}
            {title ? <Txt size={20} weight="800" center>{title}</Txt> : null}
            {message ? <Txt muted center style={{ lineHeight: 21 }}>{message}</Txt> : null}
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
      icon="warning-outline"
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
  pressed: { opacity: 0.7, transform: [{ scale: 0.98 }] },
  screenContent: {
    padding: Space.lg,
    paddingBottom: Space.xxl,
    gap: Space.md,
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
  },
  screenHeader: { flexDirection: 'row', alignItems: 'center', gap: Space.md, marginTop: Space.sm, marginBottom: Space.sm },
  card: { borderRadius: Radius.lg, borderWidth: StyleSheet.hairlineWidth, padding: Space.lg, gap: Space.md },
  sectionLabel: { marginTop: Space.md, marginLeft: Space.xs },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Space.sm,
    minHeight: 48,
    paddingHorizontal: Space.lg,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  buttonLg: { minHeight: 58, borderRadius: Radius.lg },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmented: { flexDirection: 'row', borderRadius: Radius.md, padding: 3, gap: 3 },
  segment: {
    flex: 1,
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.sm + 1,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'transparent',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: Space.md, minHeight: 44 },
  stepBtn: { width: 38, height: 38, borderRadius: Radius.sm, alignItems: 'center', justifyContent: 'center' },
  overlay: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: Space.xl },
  dialog: {
    width: '100%',
    maxWidth: 380,
    borderRadius: Radius.xl,
    borderWidth: StyleSheet.hairlineWidth,
    padding: Space.xl,
    gap: Space.md,
    alignItems: 'stretch',
  },
  dialogIcon: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', alignSelf: 'center' },
  dialogActions: { flexDirection: 'row', gap: Space.sm, marginTop: Space.sm },
});
