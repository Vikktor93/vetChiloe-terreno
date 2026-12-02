import { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import { Colores, Espacio, Radio, Tipografia } from '@/constants/tema';
import { escucharVisitas, type Visita } from '@/services/visitas';

export default function Visitas() {
  const [visitas, setVisitas] = useState<Visita[]>([]);
  const [error, setError] = useState(false);

  useEffect(() => escucharVisitas(setVisitas, undefined, () => setError(true)), []);

  return (
    <FlatList
      style={styles.lista}
      contentContainerStyle={styles.contenido}
      data={visitas}
      keyExtractor={(v) => v.id}
      renderItem={({ item }) => (
        <View style={styles.tarjeta}>
          <Text style={styles.titulo}>
            {item.pacienteNombre} - {item.motivo}
          </Text>
          <Text style={styles.texto}>{item.predio}</Text>
          <Text style={styles.fecha}>{item.fecha?.toLocaleString('es-CL')}</Text>
        </View>
      )}
      ListEmptyComponent={
        <Text style={styles.vacio}>
          {error ? 'No se pudieron cargar las visitas. Revisa tu conexión.' : 'Aún no hay visitas.'}
        </Text>
      }
    />
  );
}

const styles = StyleSheet.create({
  lista: { flex: 1, backgroundColor: Colores.fondo },
  contenido: { padding: Espacio.m, gap: Espacio.s },
  tarjeta: {
    backgroundColor: Colores.tarjeta,
    padding: Espacio.m,
    borderRadius: Radio.m,
    gap: Espacio.xs,
  },
  titulo: { ...Tipografia.subtitulo, color: Colores.primario },
  texto: { ...Tipografia.cuerpo, color: Colores.texto },
  fecha: { ...Tipografia.etiqueta, color: Colores.textoSecundario },
  vacio: { ...Tipografia.cuerpo, color: Colores.textoSecundario, textAlign: 'center', marginTop: Espacio.xl },
});
