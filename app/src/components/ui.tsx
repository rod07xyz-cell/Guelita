import type { PropsWithChildren, ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, fonts, MAX_WIDTH, radius, space } from '@/theme';

export function Screen({ children, scroll = true }: PropsWithChildren<{ scroll?: boolean }>) {
  const inner = <View style={styles.inner}>{children}</View>;
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {scroll ? (
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          {inner}
        </ScrollView>
      ) : (
        <View style={[styles.scroll, { flex: 1 }]}>{inner}</View>
      )}
    </SafeAreaView>
  );
}

export function Title({ children, style }: PropsWithChildren<{ style?: StyleProp<TextStyle> }>) {
  return <Text style={[styles.title, style]}>{children}</Text>;
}

export function Subtitle({ children, style }: PropsWithChildren<{ style?: StyleProp<TextStyle> }>) {
  return <Text style={[styles.subtitle, style]}>{children}</Text>;
}

export function Body({ children, style }: PropsWithChildren<{ style?: StyleProp<TextStyle> }>) {
  return <Text style={[styles.body, style]}>{children}</Text>;
}

export function Muted({ children, style }: PropsWithChildren<{ style?: StyleProp<TextStyle> }>) {
  return <Text style={[styles.muted, style]}>{children}</Text>;
}

export function Card({ children, style }: PropsWithChildren<{ style?: StyleProp<ViewStyle> }>) {
  return <View style={[styles.card, style]}>{children}</View>;
}

type ButtonProps = {
  label: string;
  onPress: () => void;
  kind?: 'primary' | 'secondary' | 'ghost';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function Button({ label, onPress, kind = 'primary', disabled, style }: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        kind === 'primary' && styles.buttonPrimary,
        kind === 'secondary' && styles.buttonSecondary,
        kind === 'ghost' && styles.buttonGhost,
        (pressed || disabled) && { opacity: disabled ? 0.4 : 0.8 },
        style,
      ]}>
      <Text style={[styles.buttonText, kind !== 'primary' && { color: colors.primary }]}>{label}</Text>
    </Pressable>
  );
}

type ChipProps = { label: string; selected?: boolean; onPress?: () => void; tone?: 'default' | 'green' | 'amber' };

export function Chip({ label, selected, onPress, tone = 'default' }: ChipProps) {
  const bg = selected ? colors.primary : tone === 'green' ? colors.greenSoft : tone === 'amber' ? colors.amberSoft : colors.card;
  const fg = selected ? '#fff' : tone === 'green' ? colors.green : tone === 'amber' ? colors.amber : colors.ink;
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityState={{ selected }}
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [styles.chip, { backgroundColor: bg, borderColor: selected ? colors.primary : colors.line }, pressed && { opacity: 0.8 }]}>
      <Text style={[styles.chipText, { color: fg }]}>{label}</Text>
    </Pressable>
  );
}

/** Bocadillo de la abuela. */
export function Abuela({ children, emoji = '👵' }: PropsWithChildren<{ emoji?: string }>) {
  return (
    <View style={styles.abuelaRow}>
      <View style={styles.abuelaFace}>
        <Text style={{ fontSize: 30 }}>{emoji}</Text>
      </View>
      <View style={styles.bubble}>
        {typeof children === 'string' ? <Text style={styles.bubbleText}>{children}</Text> : children}
      </View>
    </View>
  );
}

export function Row({ children, style, gap = space.s }: PropsWithChildren<{ style?: StyleProp<ViewStyle>; gap?: number }>) {
  return <View style={[{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap }, style]}>{children}</View>;
}

export function Section({ title, right, children }: PropsWithChildren<{ title: string; right?: ReactNode }>) {
  return (
    <View style={{ gap: space.s, marginTop: space.l }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Subtitle>{title}</Subtitle>
        {right}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  scroll: { paddingHorizontal: space.l, paddingTop: space.l, paddingBottom: 120, alignItems: 'center' },
  inner: { width: '100%', maxWidth: MAX_WIDTH, gap: space.m },
  title: { fontFamily: fonts.title, fontSize: 30, fontWeight: '700', color: colors.ink, letterSpacing: -0.5 },
  subtitle: { fontFamily: fonts.title, fontSize: 20, fontWeight: '700', color: colors.ink },
  body: { fontFamily: fonts.body, fontSize: 16, lineHeight: 23, color: colors.ink },
  muted: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.inkSoft },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.l,
    padding: space.l,
    borderWidth: 1,
    borderColor: colors.line,
    gap: space.s,
  },
  button: { borderRadius: radius.pill, paddingVertical: 14, paddingHorizontal: space.xl, alignItems: 'center' },
  buttonPrimary: { backgroundColor: colors.primary },
  buttonSecondary: { backgroundColor: colors.primarySoft },
  buttonGhost: { backgroundColor: 'transparent' },
  buttonText: { fontFamily: fonts.body, fontSize: 16, fontWeight: '700', color: '#fff' },
  chip: { borderRadius: radius.pill, paddingVertical: 8, paddingHorizontal: 14, borderWidth: 1 },
  chipText: { fontFamily: fonts.body, fontSize: 14, fontWeight: '600' },
  abuelaRow: { flexDirection: 'row', alignItems: 'flex-end', gap: space.s },
  abuelaFace: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.amberSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bubble: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: radius.l,
    borderBottomLeftRadius: 4,
    padding: space.m,
    borderWidth: 1,
    borderColor: colors.line,
  },
  bubbleText: { fontFamily: fonts.body, fontSize: 16, lineHeight: 22, color: colors.ink },
});
