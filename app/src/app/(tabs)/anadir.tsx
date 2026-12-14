import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { BasicsGrid } from '@/components/BasicsGrid';
import { Abuela, Body, Button, Chip, Muted, Row, Screen, Section, Title } from '@/components/ui';
import type { Zone } from '@/data/types';
import { useDictation } from '@/hooks/useDictation';
import { parseShopping, type ParsedLine } from '@/lib/parseShopping';
import { nowIso, useStore } from '@/store/StoreProvider';
import { colors, fonts, radius, space } from '@/theme';

type Draft = ParsedLine & { zone: Zone };

const ZONE_LABEL: Record<Zone, string> = { nevera: '🧊 Nevera', congelador: '❄️ Congelador', despensa: '🥫 Despensa' };
const ZONES: Zone[] = ['nevera', 'congelador', 'despensa'];

export default function Anadir() {
  const { dispatch } = useStore();
  const [text, setText] = useState('');
  const [drafts, setDrafts] = useState<Draft[] | null>(null);
  const [savedCount, setSavedCount] = useState<number | null>(null);
  const dictation = useDictation((heard) => setText((t) => (t ? `${t}, ${heard}` : heard)));

  const review = () => {
    const lines = parseShopping(text);
    setDrafts(lines.map((l) => ({ ...l, zone: l.ingredient?.zone ?? 'despensa' })));
    setSavedCount(null);
  };

  const save = () => {
    if (!drafts?.length) return;
    dispatch({
      type: 'addItems',
      now: nowIso(),
      items: drafts.map((d) => ({ ingredient: d.ingredient, name: d.raw, zone: d.zone })),
    });
    setSavedCount(drafts.length);
    setDrafts(null);
    setText('');
  };

  return (
    <Screen>
      <Title>¿Qué has comprado?</Title>

      {savedCount !== null && (
        <Abuela emoji="👵">{`¡Apuntado! ${savedCount} ${savedCount === 1 ? 'cosa' : 'cosas'} más en tu nevera. Ya sé qué proponerte.`}</Abuela>
      )}

      {!drafts && (
        <>
          <Muted>Escríbelo o díctalo como te salga: «leche, media docena de huevos, pollo y dos tomates».</Muted>
          <View style={styles.inputWrap}>
            <TextInput
              value={text}
              onChangeText={setText}
              placeholder="Leche, huevos, pollo, arroz…"
              placeholderTextColor={colors.inkSoft}
              multiline
              style={styles.input}
            />
            {dictation.supported && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={dictation.listening ? 'Parar el dictado' : 'Dictar la compra'}
                onPress={dictation.listening ? dictation.stop : dictation.start}
                style={[styles.mic, dictation.listening && styles.micOn]}>
                <Text style={{ fontSize: 24 }}>{dictation.listening ? '⏹' : '🎤'}</Text>
              </Pressable>
            )}
          </View>
          {dictation.listening && <Muted>Te escucho…</Muted>}
          {dictation.error && <Muted style={{ color: colors.red }}>{dictation.error}</Muted>}
          {!dictation.supported && <Muted>Truco: usa el micrófono del teclado del móvil para dictarlo.</Muted>}
          <Button label="Revisar" onPress={review} disabled={!text.trim()} />
        </>
      )}

      {drafts && (
        <>
          <Abuela>
            {drafts.length === 0
              ? 'No he entendido nada, fi. Prueba separando con comas.'
              : 'Esto es lo que he entendido. Corrige dónde va cada cosa si hace falta:'}
          </Abuela>
          <View style={{ gap: space.s }}>
            {drafts.map((d, i) => (
              <View key={`${d.raw}-${i}`} style={styles.draft}>
                <View style={styles.draftHead}>
                  <Text style={{ fontSize: 24 }}>{d.ingredient?.emoji ?? '🛒'}</Text>
                  <View style={{ flex: 1 }}>
                    <Body style={{ fontWeight: '600' }}>{d.ingredient?.name ?? d.raw}</Body>
                    {!d.ingredient && <Muted>No lo conozco aún, lo guardo tal cual</Muted>}
                  </View>
                </View>
                <Row gap={4}>
                  {ZONES.map((z) => (
                    <Chip
                      key={z}
                      label={ZONE_LABEL[z]}
                      selected={d.zone === z}
                      onPress={() => setDrafts(drafts.map((x, j) => (j === i ? { ...x, zone: z } : x)))}
                    />
                  ))}
                  <Chip label="✕" onPress={() => setDrafts(drafts.filter((_, j) => j !== i))} />
                </Row>
              </View>
            ))}
          </View>
          <Row>
            <Button label="Guardar en mi nevera" onPress={save} disabled={drafts.length === 0} style={{ flex: 1 }} />
            <Button label="Volver" kind="secondary" onPress={() => setDrafts(null)} />
          </Row>
        </>
      )}

      <Section title="Básicos en un toque">
        <Muted>Verde = lo tienes. Toca otra vez si se acabó.</Muted>
        <BasicsGrid />
      </Section>
    </Screen>
  );
}

const styles = StyleSheet.create({
  inputWrap: { position: 'relative' },
  input: {
    minHeight: 120,
    backgroundColor: colors.card,
    borderRadius: radius.l,
    borderWidth: 1,
    borderColor: colors.line,
    padding: space.l,
    paddingRight: 64,
    fontSize: 17,
    lineHeight: 24,
    fontFamily: fonts.body,
    color: colors.ink,
    textAlignVertical: 'top',
  },
  mic: {
    position: 'absolute',
    right: 10,
    bottom: 10,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  micOn: { backgroundColor: colors.primary },
  draftHead: { flexDirection: 'row', alignItems: 'center', gap: space.m },
  draft: {
    gap: space.s,
    backgroundColor: colors.card,
    borderRadius: radius.m,
    borderWidth: 1,
    borderColor: colors.line,
    padding: space.m,
  },
});
