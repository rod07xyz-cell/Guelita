import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { BasicsGrid } from '@/components/BasicsGrid';
import { Abuela, Body, Button, Chip, Muted, Row, Screen, Title } from '@/components/ui';
import { ALLERGENS, DIETS, toggle, UTENSILS } from '@/data/options';
import type { Allergen, Diet, Utensil } from '@/data/types';
import { useStore } from '@/store/StoreProvider';
import { colors, fonts, radius, space } from '@/theme';

export default function Bienvenida() {
  const { dispatch } = useStore();
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [diet, setDiet] = useState<Diet>('todo');
  const [allergens, setAllergens] = useState<Allergen[]>([]);
  const [utensils, setUtensils] = useState<Utensil[]>(['sarten', 'olla', 'micro']);

  const finishProfile = () => {
    dispatch({ type: 'setProfile', profile: { name: name.trim(), diet, allergens, utensils } });
    setStep(3);
  };

  return (
    <Screen>
      <Muted style={{ textAlign: 'right' }}>Paso {step + 1} de 4</Muted>

      {step === 0 && (
        <>
          <Title>¡Hola! Soy tu Güelita</Title>
          <Abuela>
            Estás fuera de casa y no sabes qué cenar, ¿verdad? Tranquilo, que para eso estoy yo. Dime qué tienes y yo te digo qué cocinar.
          </Abuela>
          <Body style={{ marginTop: space.m }}>¿Cómo te llamo?</Body>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Tu nombre"
            placeholderTextColor={colors.inkSoft}
            style={styles.input}
            autoFocus
            onSubmitEditing={() => setStep(1)}
          />
          <Button label="Seguir" onPress={() => setStep(1)} />
        </>
      )}

      {step === 1 && (
        <>
          <Title>¿Cómo comes?</Title>
          <Abuela>{`Encantada${name ? `, ${name.trim()}` : ''}. Para no proponerte cosas que no puedes comer:`}</Abuela>
          <Body>Dieta</Body>
          <Row>
            {DIETS.map((d) => (
              <Chip key={d.id} label={d.label} selected={diet === d.id} onPress={() => setDiet(d.id)} />
            ))}
          </Row>
          <Body style={{ marginTop: space.m }}>Alergias o intolerancias</Body>
          <Row>
            {ALLERGENS.map((a) => (
              <Chip key={a.id} label={a.label} selected={allergens.includes(a.id)} onPress={() => setAllergens(toggle(allergens, a.id))} />
            ))}
          </Row>
          <Button label="Seguir" onPress={() => setStep(2)} style={{ marginTop: space.l }} />
        </>
      )}

      {step === 2 && (
        <>
          <Title>¿Qué tienes en la cocina?</Title>
          <Abuela>En las residencias cada cocina es un mundo. Marca lo que puedes usar.</Abuela>
          <Row>
            {UTENSILS.map((u) => (
              <Chip key={u.id} label={u.label} selected={utensils.includes(u.id)} onPress={() => setUtensils(toggle(utensils, u.id))} />
            ))}
          </Row>
          <Button label="Seguir" onPress={finishProfile} disabled={utensils.length === 0} style={{ marginTop: space.l }} />
        </>
      )}

      {step === 3 && (
        <>
          <Title>¿Qué hay ahora mismo?</Title>
          <Abuela>Toca lo que tengas. No hace falta que sea exacto: con saber que hay, me apaño.</Abuela>
          <BasicsGrid />
          <View style={{ gap: space.s, marginTop: space.m }}>
            <Button label="¡Listo, a cocinar!" onPress={() => router.replace('/')} />
            <Muted style={{ textAlign: 'center' }}>Lo que falte lo puedes dictar luego en «Compra».</Muted>
          </View>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  input: {
    backgroundColor: colors.card,
    borderRadius: radius.m,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: space.l,
    paddingVertical: 14,
    fontSize: 17,
    fontFamily: fonts.body,
    color: colors.ink,
  },
});
