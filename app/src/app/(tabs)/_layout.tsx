import { Redirect } from 'expo-router';
import { TabList, TabSlot, TabTrigger, Tabs, type TabListProps, type TabTriggerSlotProps } from 'expo-router/ui';
import type { ComponentProps } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useStore } from '@/store/StoreProvider';
import { colors, fonts, MAX_WIDTH, radius } from '@/theme';

type TabButtonProps = Omit<TabTriggerSlotProps, 'ref'> &
  Pick<ComponentProps<typeof Pressable>, 'ref'> & { icon: string; label: string };

function TabButton({ icon, label, isFocused, ...props }: TabButtonProps) {
  return (
    <Pressable {...props} style={styles.tab} accessibilityLabel={label}>
      <View style={[styles.iconWrap, isFocused && styles.iconWrapActive]}>
        <Text style={styles.icon}>{icon}</Text>
      </View>
      <Text style={[styles.label, isFocused && styles.labelActive]}>{label}</Text>
    </Pressable>
  );
}

/** Barra inferior. Ignora el style que inyecta TabList (llega como array y rompe en web). */
function TabBar({ children, bottomInset, style: _style, ...props }: TabListProps & { bottomInset: number }) {
  return (
    <View {...props} style={[styles.barOuter, { paddingBottom: Math.max(bottomInset, 10) }]}>
      <View style={styles.bar}>{children}</View>
    </View>
  );
}

export default function TabsLayout() {
  const { state } = useStore();
  const insets = useSafeAreaInsets();

  if (!state.hydrated) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg }}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }
  if (!state.profile) return <Redirect href="/bienvenida" />;

  return (
    <Tabs>
      <TabSlot style={{ flex: 1 }} />
      <TabList asChild>
        <TabBar bottomInset={insets.bottom}>
            <TabTrigger name="index" href="/" asChild>
              <TabButton icon="🍲" label="Hoy" />
            </TabTrigger>
            <TabTrigger name="nevera" href="/nevera" asChild>
              <TabButton icon="🧊" label="Mi nevera" />
            </TabTrigger>
            <TabTrigger name="anadir" href="/anadir" asChild>
              <TabButton icon="🛒" label="Compra" />
            </TabTrigger>
            <TabTrigger name="repaso" href="/repaso" asChild>
              <TabButton icon="✅" label="Repaso" />
            </TabTrigger>
            <TabTrigger name="perfil" href="/perfil" asChild>
              <TabButton icon="👵" label="Tú" />
            </TabTrigger>
        </TabBar>
      </TabList>
    </Tabs>
  );
}

const styles = StyleSheet.create({
  barOuter: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingTop: 8,
    backgroundColor: 'rgba(251,243,230,0.92)',
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  bar: { flexDirection: 'row', width: '100%', maxWidth: MAX_WIDTH, justifyContent: 'space-between' },
  tab: { flex: 1, alignItems: 'center', gap: 2 },
  iconWrap: { paddingHorizontal: 14, paddingVertical: 4, borderRadius: radius.pill },
  iconWrapActive: { backgroundColor: colors.primarySoft },
  icon: { fontSize: 22 },
  label: { fontFamily: fonts.body, fontSize: 12, color: colors.inkSoft, fontWeight: '600' },
  labelActive: { color: colors.primary },
});
