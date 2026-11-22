import { useCallback, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { getCatecismoSubTopicos, type CatecismoTopico } from '../../api/catecismo';
import ErrorView from '../../components/ErrorView';
import ListItem from '../../components/ListItem';
import LoadingView from '../../components/LoadingView';
import { RADIUS, SHADOW, type Palette } from '../../constants/theme';
import type { CatecismoScreenProps } from '../../navigation/types';
import { useThemedStyles } from '../../context/ThemeContext';

export default function CatecismoSubTopicosScreen({ route, navigation }: CatecismoScreenProps<'CatecismoSubTopicos'>) {
  const styles = useThemedStyles(createStyles);
  const { idioma, topicoId, topicoTitulo } = route.params;
  const [subtopicos, setSubtopicos] = useState<CatecismoTopico[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      setSubtopicos(await getCatecismoSubTopicos(topicoId));
    } catch {
      setError('Não foi possível carregar os capítulos.');
    } finally {
      setLoading(false);
    }
  }, [topicoId]);

  useEffect(() => {
    navigation.setOptions({ title: topicoTitulo });
    load();
  }, [load, navigation, topicoTitulo]);

  if (loading) return <LoadingView />;
  if (error) return <ErrorView message={error} onRetry={load} />;

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.container}>
      <View style={styles.group}>
        {subtopicos.map(item => (
          <ListItem
            key={String(item.id)}
            title={item.titulo}
            onPress={() => idioma === 'pt'
              // Português: perguntas e respostas todas numa página. Outros idiomas: lista de títulos, e o texto ao tocar.
              ? navigation.navigate('CatecismoSubTopicoDetalhe', {
                idioma,
                subTopicoId: item.id,
                subTopicoTitulo: item.titulo,
              })
              : navigation.navigate('CatecismoTitulos', {
                idioma,
                topicoId: item.id,
                topicoTitulo: item.titulo,
              })}
          />
        ))}
      </View>
    </ScrollView>
  );
}

const createStyles = (COLORS: Palette) => StyleSheet.create({
  scroll: { flex: 1, backgroundColor: COLORS.background },
  container: { padding: 16 },
  group: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    ...SHADOW.card,
  },
});
