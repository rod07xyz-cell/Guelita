import { router } from 'expo-router';
import { useState } from 'react';

import { Abuela, Body, Button, Chip, Muted, Row, Screen, Section, Title } from '@/components/ui';
import { ALLERGENS, DIETS, toggle, UTENSILS } from '@/data/options';
import { RECIPES } from '@/data/recipes';
import { computeStats } from '@/lib/stats';
import { useStore } from '@/store/StoreProvider';

export default function Perfil() {
  const { state, dispatch } = useStore();
  const [confirmReset, setConfirmReset] = useState(false);
  const profile = state.profile;
  if (!profile) return null;
  const stats = computeStats(state.cookLog);

  const update = (patch: Partial<typeof profile>) => dispatch({ type: 'setProfile', profile: { ...profile, ...patch } });

  return (
    <Screen>
      <Title>{profile.name ? profile.name : 'Tu perfil'}</Title>
      <Abuela>
        {stats.total === 0
          ? 'Todavía no has cocinado nada conmigo. ¡A ver cuándo!'
          : `Llevas ${stats.total} ${stats.total === 1 ? 'plato' : 'platos'} hechos en casa y ${stats.savedTotal} cosas salvadas de la basura. Así me gusta.`}
      </Abuela>

      <Section title="Dieta">
        <Row>
          {DIETS.map((d) => (
            <Chip key={d.id} label={d.label} selected={profile.diet === d.id} onPress={() => update({ diet: d.id })} />
          ))}
        </Row>
      </Section>

      <Section title="Alergias">
        <Row>
          {ALLERGENS.map((a) => (
            <Chip key={a.id} label={a.label} selected={profile.allergens.includes(a.id)} onPress={() => update({ allergens: toggle(profile.allergens, a.id) })} />
          ))}
        </Row>
      </Section>

      <Section title="Tu cocina">
        <Row>
          {UTENSILS.map((u) => (
            <Chip key={u.id} label={u.label} selected={profile.utensils.includes(u.id)} onPress={() => update({ utensils: toggle(profile.utensils, u.id) })} />
          ))}
        </Row>
      </Section>

      <Section title="Sobre Güelita">
        <Body>Versión de prueba (MVP). Tus datos se guardan solo en este dispositivo.</Body>
        <Muted>{RECIPES.length} recetas de ejemplo. Pronto, las recetas de la casa.</Muted>
      </Section>

      <Section title="Empezar de cero">
        {confirmReset ? (
          <Row>
            <Button
              label="Sí, borrar todo"
              onPress={() => {
                dispatch({ type: 'reset' });
                router.replace('/bienvenida');
              }}
            />
            <Button label="Cancelar" kind="secondary" onPress={() => setConfirmReset(false)} />
          </Row>
        ) : (
          <Button label="Borrar mis datos" kind="secondary" onPress={() => setConfirmReset(true)} />
        )}
      </Section>
    </Screen>
  );
}
