import { Pressable, StyleSheet, Text, View } from 'react-native';

import { BASIC_IDS } from '@/data/basics';
import { getIngredient } from '@/data/ingredients';
import { nowIso, useStore } from '@/store/StoreProvider';
import { colors, fonts, radius } from '@/theme';

/** Rejilla de básicos: un toque = lo tengo, otro toque = se acabó. */
export function BasicsGrid() {
  const { state, dispatch } = useStore();
  const have = new Set(state.pantry.map((p) => p.ingredientId));

  return (
    <View style={styles.grid}>
      {BASIC_IDS.map((id) => {
        const ing = getIngredient(id);
        if (!ing) return null;
        const on = have.has(id);
        return (
          <Pressable
            key={id}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: on }}
            accessibilityLabel={ing.name}
            onPress={() => dispatch({ type: 'toggleBasic', ingredientId: id, now: nowIso() })}
            style={({ pressed }) => [styles.cell, on && styles.cellOn, pressed && { transform: [{ scale: 0.96 }] }]}>
            <Text style={styles.emoji}>{ing.emoji}</Text>
            <Text style={[styles.name, on && styles.nameOn]} numberOfLines={2}>
              {ing.name}
            </Text>
            {on && <Text style={styles.check}>✓</Text>}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  cell: {
    width: '23%',
    flexGrow: 1,
    minWidth: 76,
    aspectRatio: 1,
    backgroundColor: colors.card,
    borderRadius: radius.m,
    borderWidth: 1.5,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 6,
  },
  cellOn: { backgroundColor: colors.greenSoft, borderColor: colors.green },
  emoji: { fontSize: 28 },
  name: { fontFamily: fonts.body, fontSize: 12, textAlign: 'center', color: colors.inkSoft, marginTop: 4 },
  nameOn: { color: colors.green, fontWeight: '700' },
  check: { position: 'absolute', top: 6, right: 8, color: colors.green, fontWeight: '800' },
});
