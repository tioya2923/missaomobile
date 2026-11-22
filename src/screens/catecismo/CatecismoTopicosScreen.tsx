import { useCallback, useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Text from '../../components/AppText';
import { getCatecismoSubTopicos, getCatecismoTopicos, type CatecismoTopico } from '../../api/catecismo';
import ErrorView from '../../components/ErrorView';
import IdiomaSelect from '../../components/IdiomaSelect';
import ListItem from '../../components/ListItem';
import LoadingView from '../../components/LoadingView';
import { FONTS, RADIUS, SHADOW, type Palette } from '../../constants/theme';
import { useIdioma } from '../../context/IdiomaContext';
import type { CatecismoScreenProps } from '../../navigation/types';
import { useThemedStyles } from '../../context/ThemeContext';

export default function CatecismoTopicosScreen({ navigation }: CatecismoScreenProps<'CatecismoTopicos'>) {
  const styles = useThemedStyles(createStyles);
  const { codigo: idioma } = useIdioma('catecismo');
  const [topicos, setTopicos] = useState<CatecismoTopico[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const pedido = useRef(0);
  const abrindo = useRef(false);

  const load = useCallback(async () => {
    const id = ++pedido.current;
    try {
      setLoading(true);
      setError(null);
      const dados = await getCatecismoTopicos(idioma);
      if (id === pedido.current) setTopicos(dados);
    } catch {
      if (id === pedido.current) setError('Não foi possível carregar os tópicos.');
    } finally {
      if (id === pedido.current) setLoading(false);
    }
  }, [idioma]);

  useEffect(() => { load(); }, [load]);

  const handlePress = async (item: CatecismoTopico) => {
    if (abrindo.current) return;   // evita abrir duas vezes com um toque duplo enquanto se vê se há subtópicos
    abrindo.current = true;
    try {
      await abrir(item);
    } finally {
      abrindo.current = false;
    }
  };

  const abrir = async (item: CatecismoTopico) => {
    const params = { idioma, topicoId: item.id, topicoTitulo: item.titulo };
    // O Compêndio em Português sabe-se à partida que tem capítulos; nos outros idiomas só se vê perguntando
    // (ex.: Ngangela, onde alguns tópicos têm subtópicos e outros não).
    let temSubtopicos = idioma === 'pt' && item.slug === 'compendio-do-catecismo';
    if (!temSubtopicos && idioma !== 'pt') {
      try {
        temSubtopicos = (await getCatecismoSubTopicos(item.id)).length > 0;
      } catch {
        temSubtopicos = false;
      }
    }
    navigation.navigate(temSubtopicos ? 'CatecismoSubTopicos' : 'CatecismoTitulos', params);
  };

  return (
    <View style={styles.root}>
      <View style={styles.selectWrap}>
        <IdiomaSelect secao="catecismo" />
      </View>

      {loading ? (
        <LoadingView />
      ) : error ? (
        <ErrorView message={error} onRetry={load} />
      ) : !topicos.length ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.empty}>Ainda não há catecismo nem orações disponíveis neste idioma.</Text>
        </View>
      ) : (
        <ScrollView style={styles.scroll} contentContainerStyle={styles.container}>
          <View style={styles.group}>
            {topicos.map(item => (
              <ListItem
                key={String(item.id)}
                title={item.titulo}
                onPress={() => handlePress(item)}
              />
            ))}
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const createStyles = (COLORS: Palette) => StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  selectWrap: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 4 },
  scroll: { flex: 1 },
  container: { padding: 16 },
  group: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    ...SHADOW.card,
  },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 },
  empty: {
    textAlign: 'center',
    color: COLORS.textSecondary,
    fontFamily: FONTS.sans,
    fontStyle: 'italic',
    fontSize: 16,
  },
});
