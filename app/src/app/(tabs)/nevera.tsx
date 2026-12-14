import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Abuela, Button, Chip, Muted, Row, Screen, Title } from '@/components/ui';
import type { PantryItem, Zone } from '@/data/types';
import { daysUntil, expiryLabel } from '@/lib/dates';
import { nowIso, useStore } from '@/store/StoreProvider';
import { colors, fonts, radius, space } from '@/theme';

const ZONES: { id: Zone; label: string }[] = [
  { id: 'nevera', label: '🧊 Nevera' },
  { id: 'congelador', label: '❄️ Congelador' },
  { id: 'despensa', label: '🥫 Despensa' },
];

function sortItems(a: PantryItem, b: PantryItem) {
  const da = daysUntil(a.expiresAt) ?? 999;
  const db = daysUntil(b.expiresAt) ?? 999;
  return da - db || a.name.localeCompare(b.name, 'es');
}

export default function Nevera() {
  const { state, dispatch } = useStore();
  const [zone, setZone] = useState<Zone>('nevera');
  const items = state.pantry.filter((p) => p.zone === zone).sort(sortItems);

  return (
    <Screen>
      <Title>Mi nevera</Title>
      <Row gap={6}>
        {ZONES.map((z) => (
          <Chip
            key={z.id}
            label={`${z.label} · ${state.pantry.filter((p) => p.zone === z.id).length}`}
            selected={zone === z.id}
            onPress={() => setZone(z.id)}
          />
        ))}
      </Row>

      {items.length === 0 ? (
        <>
          <Abuela>Aquí no hay nada. ¿Has ido a la compra?</Abuela>
          <Button label="Apuntar la compra" onPress={() => router.push('/anadir')} />
        </>
      ) : (
        <View style={{ gap: space.s }}>
          {items.map((item) => (
            <ItemRow
              key={item.id}
              item={item}
              onStock={() => dispatch({ type: 'setStock', id: item.id, stock: item.stock === 'hay' ? 'poco' : 'hay', now: nowIso() })}
              onRemove={() => dispatch({ type: 'removeItem', id: item.id })}
            />
          ))}
          <Muted style={{ textAlign: 'center', marginTop: space.s }}>
            Toca «hay / queda poco» para cambiarlo. «Se acabó» lo quita.
          </Muted>
        </View>
      )}
    </Screen>
  );
}

function ItemRow({ item, onStock, onRemove }: { item: PantryItem; onStock: () => void; onRemove: () => void }) {
  const label = expiryLabel(item.expiresAt);
  const d = daysUntil(item.expiresAt);
  const urgent = d !== undefined && d <= 2;
  return (
    <View style={[styles.row, urgent && styles.rowUrgent]}>
      <Text style={styles.emoji}>{item.emoji}</Text>
      <View style={{ flex: 1 }}>
        <Text style={styles.name}>{item.name}</Text>
        {label && <Text style={[styles.expiry, urgent && { color: colors.red }]}>{label}</Text>}
      </View>
      <Pressable onPress={onStock} accessibilityRole="button" style={[styles.stock, item.stock === 'poco' && styles.stockLow]}>
        <Text style={[styles.stockText, item.stock === 'poco' && { color: colors.amber }]}>
          {item.stock === 'hay' ? 'hay' : 'queda poco'}
        </Text>
      </Pressable>
      <Pressable onPress={onRemove} accessibilityRole="button" accessibilityLabel={`${item.name}: se acabó`} style={styles.remove}>
        <Text style={styles.removeText}>Se acabó</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.m,
    backgroundColor: colors.card,
    borderRadius: radius.m,
    borderWidth: 1,
    borderColor: colors.line,
    paddingVertical: space.m,
    paddingHorizontal: space.m,
  },
  rowUrgent: { borderColor: colors.red },
  emoji: { fontSize: 26 },
  name: { fontFamily: fonts.body, fontSize: 16, fontWeight: '600', color: colors.ink },
  expiry: { fontFamily: fonts.body, fontSize: 13, color: colors.inkSoft },
  stock: { backgroundColor: colors.greenSoft, borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 6 },
  stockLow: { backgroundColor: colors.amberSoft },
  stockText: { fontFamily: fonts.body, fontSize: 13, fontWeight: '700', color: colors.green },
  remove: { paddingHorizontal: 6, paddingVertical: 6 },
  removeText: { fontFamily: fonts.body, fontSize: 13, color: colors.inkSoft, textDecorationLine: 'underline' },
});
