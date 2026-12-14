import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Abuela, Button, Muted, Screen, Title } from '@/components/ui';
import type { ReviewAnswer } from '@/store/state';
import { nowIso, useStore } from '@/store/StoreProvider';
import { colors, fonts, radius, space } from '@/theme';

export default function Repaso() {
  const { state, dispatch } = useStore();
  // La lista se fija al entrar para que no salte mientras contestas.
  const [queue] = useState(() => [...state.pantry].sort((a, b) => a.reviewedAt.localeCompare(b.reviewedAt)).map((p) => p.id));
  const [index, setIndex] = useState(0);
  const [removed, setRemoved] = useState(0);

  const current = useMemo(() => state.pantry.find((p) => p.id === queue[index]), [state.pantry, queue, index]);
  const done = index >= queue.length;

  const answer = (a: ReviewAnswer) => {
    if (!current) return;
    dispatch({ type: 'review', id: current.id, answer: a, now: nowIso() });
    if (a === 'no') setRemoved((r) => r + 1);
    const next = index + 1;
    setIndex(next);
    if (next >= queue.length) dispatch({ type: 'finishReview', now: nowIso() });
  };

  if (queue.length === 0) {
    return (
      <Screen>
        <Title>Repaso semanal</Title>
        <Abuela>No tienes nada apuntado todavía, así que no hay nada que repasar.</Abuela>
        <Button label="Apuntar la compra" onPress={() => router.push('/anadir')} />
      </Screen>
    );
  }

  if (done) {
    return (
      <Screen>
        <Title>¡Repaso hecho!</Title>
        <Abuela>
          {removed > 0
            ? `Quitadas ${removed} cosas que ya no tenías. Ahora sí sé lo que hay. Hasta la semana que viene.`
            : 'Todo en orden, eso es tener la nevera controlada. Hasta la semana que viene.'}
        </Abuela>
        <Button label="¿Qué ceno hoy?" onPress={() => router.push('/')} />
      </Screen>
    );
  }

  return (
    <Screen>
      <Title>Repaso semanal</Title>
      <Muted>
        {index + 1} de {queue.length} · Un minuto y tu nevera queda al día.
      </Muted>
      <View style={styles.progress}>
        <View style={[styles.progressFill, { width: `${(index / queue.length) * 100}%` }]} />
      </View>

      {current && (
        <View style={styles.card}>
          <Text style={{ fontSize: 72 }}>{current.emoji}</Text>
          <Text style={styles.question}>¿Sigue habiendo {current.name.toLowerCase()}?</Text>
        </View>
      )}

      <View style={{ gap: space.s }}>
        <Button label="Sí, hay" onPress={() => answer('hay')} />
        <Button label="Queda poco" kind="secondary" onPress={() => answer('poco')} />
        <Button label="Ya no" kind="secondary" onPress={() => answer('no')} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  progress: { height: 8, borderRadius: 4, backgroundColor: colors.line, overflow: 'hidden' },
  progressFill: { height: 8, backgroundColor: colors.green },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.l,
    borderWidth: 1,
    borderColor: colors.line,
    paddingVertical: space.xxl,
    paddingHorizontal: space.l,
    alignItems: 'center',
    gap: space.m,
  },
  question: { fontFamily: fonts.title, fontSize: 24, fontWeight: '700', color: colors.ink, textAlign: 'center' },
});
