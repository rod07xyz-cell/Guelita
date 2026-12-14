import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { getIngredient } from '@/data/ingredients';
import { UTENSIL_SHORT } from '@/data/options';
import { rescueLine } from '@/lib/abuela';
import type { Suggestion } from '@/lib/recommend';
import { colors, fonts, radius, space } from '@/theme';

import { Chip, Row } from './ui';

export function RecipeCard({ suggestion, big }: { suggestion: Suggestion; big?: boolean }) {
  const { recipe, missing, rescues } = suggestion;
  const rescueNames = rescues.map((id) => getIngredient(id)?.name ?? id);
  const missingNames = missing.map((id) => getIngredient(id)?.name ?? id);

  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push({ pathname: '/receta/[id]', params: { id: recipe.id } })}
      style={({ pressed }) => [styles.card, big && styles.big, pressed && { opacity: 0.9 }]}>
      <View style={styles.header}>
        <View style={[styles.emojiWrap, big && styles.emojiWrapBig]}>
          <Text style={{ fontSize: big ? 44 : 28 }}>{recipe.emoji}</Text>
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={[styles.title, big && styles.titleBig]}>{recipe.title}</Text>
          <Text style={styles.meta}>
            ⏱ {recipe.minutes} min{recipe.utensils.length ? ` · ${recipe.utensils.map((u) => UTENSIL_SHORT[u]).join(', ')}` : ''}
          </Text>
        </View>
      </View>
      {big && rescues.length > 0 && <Text style={styles.rescue}>♻️ {rescueLine(rescueNames)}</Text>}
      <Row gap={6}>
        {missing.length === 0 ? (
          <Chip label="Tienes todo" tone="green" />
        ) : (
          <Chip label={`Te falta: ${missingNames.join(', ')}`} tone="amber" />
        )}
        {!big && rescues.length > 0 && <Chip label="Aprovecha lo que caduca" tone="green" />}
      </Row>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.l,
    borderWidth: 1,
    borderColor: colors.line,
    padding: space.l,
    gap: space.m,
  },
  big: { borderColor: colors.primary, borderWidth: 2, padding: space.xl },
  header: { flexDirection: 'row', alignItems: 'center', gap: space.m },
  emojiWrap: { width: 52, height: 52, borderRadius: 16, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' },
  emojiWrapBig: { width: 80, height: 80, borderRadius: 24, backgroundColor: colors.primarySoft },
  title: { fontFamily: fonts.title, fontSize: 18, fontWeight: '700', color: colors.ink },
  titleBig: { fontSize: 24 },
  meta: { fontFamily: fonts.body, fontSize: 14, color: colors.inkSoft },
  rescue: { fontFamily: fonts.body, fontSize: 15, color: colors.green, fontWeight: '600' },
});
