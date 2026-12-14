import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Abuela, Body, Button, Chip, Muted, Row, Screen, Section, Title } from '@/components/ui';
import { getIngredient } from '@/data/ingredients';
import { UTENSIL_SHORT } from '@/data/options';
import { getRecipe } from '@/data/recipes';
import { cookedLine } from '@/lib/abuela';
import { haveIngredient, isAvailable } from '@/lib/recommend';
import { defaultCookResult, type CookResult } from '@/store/state';
import { nowIso, useStore } from '@/store/StoreProvider';
import { colors, fonts, radius, space } from '@/theme';

const RESULT_LABEL = { queda: 'Queda', poco: 'Queda poco', acabado: 'Se acabó' } as const;

export default function Receta() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const recipe = getRecipe(String(id));
  const { state, dispatch } = useStore();
  const [phase, setPhase] = useState<'cook' | 'confirm' | 'done'>('cook');

  // Solo preguntamos por lo que se ha usado y está apuntado en la nevera.
  const used = useMemo(
    () => (recipe ? recipe.ingredients.filter((ri) => haveIngredient(state.pantry, ri.id)) : []),
    [recipe, state.pantry],
  );
  const [result, setResult] = useState<CookResult>({});

  if (!recipe) {
    return (
      <Screen>
        <Title>Receta no encontrada</Title>
        <Button label="Volver" onPress={() => router.replace('/')} />
      </Screen>
    );
  }

  const startConfirm = () => {
    setResult(defaultCookResult(used));
    setPhase('confirm');
  };

  const confirm = () => {
    dispatch({ type: 'cook', recipeId: recipe.id, result, now: nowIso() });
    setPhase('done');
  };

  if (phase === 'done') {
    return (
      <Screen>
        <Text style={styles.party}>🎉</Text>
        <Title style={{ textAlign: 'center' }}>{recipe.title}</Title>
        <Abuela>{cookedLine(state.cookLog.length)}</Abuela>
        <Muted style={{ textAlign: 'center' }}>He actualizado tu nevera con lo que has usado.</Muted>
        <Button label="Volver al inicio" onPress={() => router.replace('/')} />
      </Screen>
    );
  }

  return (
    <Screen>
      <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} accessibilityRole="button">
        <Text style={styles.back}>← Volver</Text>
      </Pressable>

      <View style={styles.hero}>
        <Text style={{ fontSize: 64 }}>{recipe.emoji}</Text>
      </View>
      <Title>{recipe.title}</Title>
      <Muted>
        ⏱ {recipe.minutes} min · {recipe.servings} {recipe.servings === 1 ? 'ración' : 'raciones'}
        {recipe.utensils.length ? ` · ${recipe.utensils.map((u) => UTENSIL_SHORT[u]).join(', ')}` : ''}
      </Muted>

      {phase === 'cook' && (
        <>
          <Section title="Ingredientes">
            <View style={{ gap: 6 }}>
              {recipe.ingredients.map((ri) => {
                const ing = getIngredient(ri.id);
                const have = isAvailable(state.pantry, ri.id);
                return (
                  <View key={ri.id} style={styles.ingRow}>
                    <Text style={[styles.dot, { color: have ? colors.green : ri.optional ? colors.inkSoft : colors.amber }]}>
                      {have ? '✓' : ri.optional ? '○' : '!'}
                    </Text>
                    <Body style={{ flex: 1 }}>
                      {ing?.emoji} {ing?.name ?? ri.id} <Text style={{ color: colors.inkSoft }}>· {ri.amount}</Text>
                      {ri.optional ? <Text style={{ color: colors.inkSoft }}> (opcional)</Text> : null}
                    </Body>
                  </View>
                );
              })}
            </View>
          </Section>

          <Section title="Pasos">
            <View style={{ gap: space.m }}>
              {recipe.steps.map((step, i) => (
                <View key={i} style={styles.step}>
                  <View style={styles.stepNum}>
                    <Text style={styles.stepNumText}>{i + 1}</Text>
                  </View>
                  <Body style={{ flex: 1, fontSize: 17, lineHeight: 25 }}>{step}</Body>
                </View>
              ))}
            </View>
          </Section>

          <View style={{ marginTop: space.l }}>
            <Abuela>{recipe.tip}</Abuela>
          </View>

          <Button label="¡Lo he cocinado!" onPress={startConfirm} style={{ marginTop: space.l }} />
          {recipe.example && <Muted style={{ textAlign: 'center' }}>Receta de ejemplo</Muted>}
        </>
      )}

      {phase === 'confirm' && (
        <>
          <Abuela>¡Qué bien! Dime cómo ha quedado la cosa, para tener la nevera al día:</Abuela>
          {used.length === 0 && <Muted>No usaste nada que tuvieras apuntado.</Muted>}
          <View style={{ gap: space.s }}>
            {used
              .map((ri) => ri.id)
              .filter((iid) => result[iid])
              .map((iid) => {
                const ing = getIngredient(iid);
                return (
                  <View key={iid} style={styles.confirmRow}>
                    <Body style={{ flex: 1, fontWeight: '600' }}>
                      {ing?.emoji} {ing?.name}
                    </Body>
                    <Row gap={4}>
                      {(['queda', 'poco', 'acabado'] as const).map((r) => (
                        <Chip key={r} label={RESULT_LABEL[r]} selected={result[iid] === r} onPress={() => setResult({ ...result, [iid]: r })} />
                      ))}
                    </Row>
                  </View>
                );
              })}
          </View>
          <Row>
            <Button label="Confirmar" onPress={confirm} style={{ flex: 1 }} />
            <Button label="Volver" kind="secondary" onPress={() => setPhase('cook')} />
          </Row>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  back: { fontFamily: fonts.body, fontSize: 16, color: colors.primary, fontWeight: '600' },
  hero: {
    height: 140,
    borderRadius: radius.l,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ingRow: { flexDirection: 'row', alignItems: 'flex-start', gap: space.s },
  dot: { width: 18, fontSize: 16, fontWeight: '800', marginTop: 2 },
  step: { flexDirection: 'row', gap: space.m, alignItems: 'flex-start' },
  stepNum: { width: 30, height: 30, borderRadius: 15, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  stepNumText: { color: '#fff', fontWeight: '800', fontFamily: fonts.body },
  confirmRow: {
    backgroundColor: colors.card,
    borderRadius: radius.m,
    borderWidth: 1,
    borderColor: colors.line,
    padding: space.m,
    gap: space.s,
  },
  party: { fontSize: 72, textAlign: 'center', marginTop: space.xxl },
});
