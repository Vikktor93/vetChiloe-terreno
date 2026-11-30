import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { escucharVisitas, Visita } from '@/services/visitas';
import { Colores, Espacio, Radio, Sombra, Tipografia } from '@/constants/tema';

export default function Visitas() {
  const [visitas, setVisitas] = useState<Visita[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => escucharVisitas(setVisitas, () => setError(true)), []);

  if (error) {
    return <Text style={[styles.vacio, styles.error]}>No se pudieron cargar las visitas.</Text>;
  }
  if (!visitas) {
    return <ActivityIndicator style={styles.pantalla} size="large" color={Colores.primario} />;
  }

  return (
    <FlatList
      style={styles.pantalla}
      contentContainerStyle={styles.lista}
      data={visitas}
      keyExtractor={(v) => v.id}
      renderItem={({ item }) => (
        <View style={styles.tarjeta}>
          <Text style={styles.titulo}>{item.pacienteNombre} - {item.motivo}</Text>
          <Text style={styles.texto}>{item.predio}</Text>
          <Text style={styles.texto}>{item.fecha?.toLocaleString('es-CL')}</Text>
        </View>
      )}
      ListEmptyComponent={<Text style={styles.vacio}>Aún no hay visitas.</Text>}
    />
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: Colores.fondo },
  lista: { padding: Espacio.m, gap: Espacio.m },
  tarjeta: {
    backgroundColor: Colores.tarjeta, padding: Espacio.m, borderRadius: Radio.m,
    gap: Espacio.xs, ...Sombra,
  },
  titulo: { ...Tipografia.subtitulo, color: Colores.texto },
  texto: { ...Tipografia.cuerpo, color: Colores.textoSecundario },
  vacio: { ...Tipografia.cuerpo, padding: Espacio.l, textAlign: 'center', color: Colores.textoSecundario },
  error: { color: Colores.alerta },
});
