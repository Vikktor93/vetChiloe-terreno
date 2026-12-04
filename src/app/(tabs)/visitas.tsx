import { useEffect, useState } from 'react';
import { FlatList, View, Text, StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import {
  Colores,
  Espaciado,
  Radios,
  Tamanos,
  Tipografia,
} from '@/constants/tema';
import { escucharVisitas, Visita } from '@/services/visitas';

export default function Visitas() {
  const [visitas, setVisitas] = useState<Visita[]>([]);

  useEffect(() => {
    const desuscribir = escucharVisitas(setVisitas);
    return () => desuscribir();
  }, []);

  return (
    <FlatList
      style={styles.pantalla}
      contentContainerStyle={
        visitas.length === 0 ? styles.contenedorVacio : styles.contenedorLista
      }
      data={visitas}
      keyExtractor={(v) => v.id}
      renderItem={({ item }) => (
        <View style={styles.tarjeta}>
          <Text style={styles.tituloTarjeta}>
            {item.pacienteNombre} — {item.motivo}
          </Text>
          <Text style={styles.predio}>{item.predio}</Text>
          {item.observaciones ? (
            <Text style={styles.texto}>{item.observaciones}</Text>
          ) : null}
          <Text style={styles.fecha}>
            {item.fecha
              ? item.fecha.toLocaleString('es-CL')
              : 'Guardando fecha...'}
          </Text>
        </View>
      )}
      ListEmptyComponent={
        <View style={styles.vacio}>
          <Ionicons
            name="map-outline"
            size={Tamanos.iconoPantalla}
            color={Colores.primario}
          />
          <Text style={styles.titulo}>Visitas a predios</Text>
          <Text style={styles.texto}>Aún no hay visitas registradas.</Text>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  pantalla: {
    flex: 1,
    backgroundColor: Colores.fondo,
  },
  contenedorVacio: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Espaciado.xl,
  },
  contenedorLista: {
    padding: Espaciado.xl,
    gap: Espaciado.md,
  },
  vacio: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: Espaciado.sm,
  },
  titulo: {
    fontSize: Tipografia.encabezado,
    fontWeight: 'bold',
    color: Colores.texto,
  },
  texto: {
    fontSize: Tipografia.cuerpo,
    color: Colores.textoSecundario,
  },
  tarjeta: {
    backgroundColor: Colores.tarjeta,
    padding: Espaciado.tarjeta,
    borderRadius: Radios.md,
    borderWidth: 1,
    borderColor: Colores.borde,
    gap: Espaciado.xs,
  },
  tituloTarjeta: {
    fontSize: Tipografia.subtitulo,
    fontWeight: 'bold',
    color: Colores.primario,
  },
  predio: {
    fontSize: Tipografia.cuerpo,
    fontWeight: '600',
    color: Colores.texto,
  },
  fecha: {
    fontSize: Tipografia.pequeno,
    color: Colores.textoSecundario,
    marginTop: Espaciado.xs,
  },
});