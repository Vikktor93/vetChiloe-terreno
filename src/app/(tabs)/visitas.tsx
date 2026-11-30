import TarjetaVisita from '@/components/TarjetaVisita';
import { Colors, Spacing } from '@/constants/tema';
import { useVisitas } from '@/hooks/useVisitas';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';

export default function Visitas() {
  const { visitas, cargando, error } = useVisitas();

  return (
    <View style={styles.contenedor}>
      <FlatList
        data={visitas}
        keyExtractor={(v) => v.id}
        renderItem={({ item }) => <TarjetaVisita visita={item} />}
        contentContainerStyle={styles.lista}
        ListHeaderComponent={(
          <View style={styles.encabezado}>
            <Text style={styles.titulo}>Visitas</Text>
            <Text style={styles.subtitulo}>Historial de visitas más recientes</Text>
            {error && visitas.length > 0 && <Text style={styles.textoError}>{error}</Text>}
          </View>
        )}
        ListEmptyComponent={(
          <View style={styles.estado}>
            {cargando ? (
              <ActivityIndicator size="large" color={Colors.primary} />
            ) : (
              <Text style={error ? styles.textoError : styles.textoEstado}>
                {error ?? 'Aún no hay visitas.'}
              </Text>
            )}
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, paddingHorizontal: Spacing.md, backgroundColor: Colors.background },
  lista: { gap: Spacing.sm, paddingBottom: Spacing.xl },
  encabezado: { paddingTop: Spacing.lg, paddingBottom: Spacing.md, gap: Spacing.xs },
  titulo: { fontSize: 26, fontWeight: '700', color: Colors.text },
  subtitulo: { fontSize: 16, color: Colors.textSecondary },
  estado: { alignItems: 'center', paddingVertical: Spacing.xl },
  textoEstado: { color: Colors.textSecondary, fontSize: 16, textAlign: 'center' },
  textoError: { color: Colors.danger, fontSize: 15, textAlign: 'center' },
});
