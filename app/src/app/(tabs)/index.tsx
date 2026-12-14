import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { RecipeCard } from '@/components/RecipeCard';
import { Abuela, Button, Chip, Muted, Row, Screen, Section, Title } from '@/components/ui';
import { RECIPES } from '@/data/recipes';
import type { Utensil } from '@/data/types';
import { emptyLine, greeting, suggestLine } from '@/lib/abuela';
import { daysSince, daysUntil } from '@/lib/dates';
import { suggest, type Filters } from '@/lib/recommend';
import { computeStats } from '@/lib/stats';
import { useStore } from '@/store/StoreProvider';
import { colors, fonts, radius, space } from '@/theme';

export default function Hoy() {
  const { state } = useStore();
  const [filters, setFilters] = useState<Filters>({});
  const [offset, setOffset] = useState(0);
  // Semilla del día para que la frase de la abuela no cambie en cada render.
  const seed = new Date().getDate();

  const suggestions = useMemo(
    () => suggest(RECIPES, state.pantry, state.profile, filters),
    [state.pantry, state.profile, filters],
  );
  const stats = useMemo(() => computeStats(state.cookLog), [state.cookLog]);
  const expiring = state.pantry.filter((p) => {
    const d = daysUntil(p.expiresAt);
    return d !== undefined && d <= 2;
  });
  const needsReview =
    state.pantry.length > 0 && (!state.lastReviewAt || daysSince(state.lastReviewAt) >= 7);

  const rotated = suggestions.length ? [...suggestions.slice(offset % suggestions.length), ...suggestions.slice(0, offset % suggestions.length)] : [];
  const [main, ...rest] = rotated;
  const alternatives = rest.slice(0, 2);

  const setFilter = (patch: Filters) => {
    setOffset(0);
    setFilters((f) => ({ ...f, ...patch }));
  };
  const utensilFilter = (u: Utensil) => setFilter({ utensil: filters.utensil === u ? undefined : u });

  return (
    <Screen>
      <Title>{greeting(state.profile?.name)}</Title>

      <View style={styles.stats}>
        <Stat value={stats.thisWeek} label="platos esta semana" />
        <Stat value={stats.savedTotal} label="cosas salvadas de la basura" />
        <Stat value={stats.weekStreak} label={stats.weekStreak === 1 ? 'semana de racha' : 'semanas de racha'} />
      </View>

      {state.pantry.length === 0 ? (
        <>
          <Abuela>{emptyLine(seed)}</Abuela>
          <Button label="Apuntar la compra" onPress={() => router.push('/anadir')} />
        </>
      ) : (
        <>
          <Abuela>{main ? suggestLine(seed) : 'Con esos filtros no me sale nada, fi. Quita alguno.'}</Abuela>

          <Row gap={6}>
            <Chip label="⏱ ≤ 15 min" selected={filters.maxMinutes === 15} onPress={() => setFilter({ maxMinutes: filters.maxMinutes === 15 ? undefined : 15 })} />
            <Chip label="Sin ir al súper" selected={!!filters.noShopping} onPress={() => setFilter({ noShopping: !filters.noShopping })} />
            <Chip label="Sartén" selected={filters.utensil === 'sarten'} onPress={() => utensilFilter('sarten')} />
            <Chip label="Micro" selected={filters.utensil === 'micro'} onPress={() => utensilFilter('micro')} />
          </Row>

          {main && <RecipeCard suggestion={main} big />}
          {main && (
            <Row>
              <Button label="¡Vamos!" onPress={() => router.push({ pathname: '/receta/[id]', params: { id: main.recipe.id } })} style={{ flex: 1 }} />
              <Button label="Otra cosa" kind="secondary" onPress={() => setOffset((o) => o + 1)} style={{ flex: 1 }} />
            </Row>
          )}

          {alternatives.length > 0 && (
            <Section title="También podrías">
              {alternatives.map((s) => (
                <RecipeCard key={s.recipe.id} suggestion={s} />
              ))}
            </Section>
          )}

          {expiring.length > 0 && (
            <Section title="Ojo, que caduca">
              <Row gap={6}>
                {expiring.map((p) => (
                  <Chip key={p.id} tone="amber" label={`${p.emoji} ${p.name}`} onPress={() => router.push('/nevera')} />
                ))}
              </Row>
            </Section>
          )}

          {needsReview && (
            <Section title="Repaso de la semana">
              <Muted>Un minuto para dejar la nevera al día y que mis propuestas acierten.</Muted>
              <Button label="Hacer el repaso" kind="secondary" onPress={() => router.push('/repaso')} />
            </Section>
          )}
        </>
      )}
    </Screen>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  stats: { flexDirection: 'row', gap: space.s },
  stat: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: radius.m,
    borderWidth: 1,
    borderColor: colors.line,
    paddingVertical: space.m,
    paddingHorizontal: space.s,
    alignItems: 'center',
  },
  statValue: { fontFamily: fonts.title, fontSize: 26, fontWeight: '700', color: colors.primary },
  statLabel: { fontFamily: fonts.body, fontSize: 11.5, color: colors.inkSoft, textAlign: 'center' },
});
