import { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { escucharVisitas, Visita } from '@/services/visitas';
import { Colores, Espacio, Tipografia } from '@/constants/tema';

export default function VisitasScreen() {
  const [visitas, setVisitas] = useState<Visita[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const unsubscribe = escucharVisitas((lista) => {
      setVisitas(lista);
      setCargando(false);
    });
    return () => unsubscribe();
  }, []);

  const formatearFecha = (visita: Visita) => {
    if (!visita.fecha || typeof visita.fecha.toDate !== 'function') {
      return 'Recién registrada';
    }
    return visita.fecha.toDate().toLocaleString('es-CL', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (cargando) {
    return (
      <View style={styles.centrado}>
        <ActivityIndicator size="large" color={Colores.primario} />
      </View>
    );
  }

  if (visitas.length === 0) {
    return (
      <View style={styles.centrado}>
        <Text style={styles.vacioTitulo}>Sin visitas registradas</Text>
        <Text style={styles.vacioSubtitulo}>
          Abre la ficha de un paciente para registrar la primera visita.
        </Text>
      </View>
    );
  }

  return (
    <FlatList
      data={visitas}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.lista}
      renderItem={({ item }) => (
        <View style={styles.tarjeta}>
          <View style={styles.encabezado}>
            <Text style={styles.paciente}>{item.nombre}</Text>
            <Text style={styles.fecha}>{formatearFecha(item)}</Text>
          </View>
          <Text style={styles.predio}>Predio: {item.predio}</Text>
          <Text style={styles.motivo}>Motivo: {item.motivo}</Text>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  centrado: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Espacio.l,
    backgroundColor: Colores.fondo,
  },
  vacioTitulo: {
    ...Tipografia.subtitulo,
    color: Colores.texto,
    marginBottom: Espacio.xs,
  },
  vacioSubtitulo: {
    ...Tipografia.cuerpo,
    color: Colores.textoSecundario,
    textAlign: 'center',
  },
  lista: {
    padding: Espacio.m,
    backgroundColor: Colores.fondo,
  },
  tarjeta: {
    backgroundColor: Colores.tarjeta,
    padding: Espacio.m,
    borderRadius: 12,
    marginBottom: Espacio.m,
    borderWidth: 1,
    borderColor: Colores.borde,
  },
  encabezado: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Espacio.xs,
    gap: Espacio.xs,
  },
  paciente: {
    ...Tipografia.subtitulo,
    color: Colores.texto,
    flex: 1,
  },
  fecha: {
    fontSize: 12,
    color: Colores.textoSecundario,
  },
  predio: {
    ...Tipografia.cuerpo,
    color: Colores.texto,
    marginBottom: 4,
  },
  motivo: {
    ...Tipografia.cuerpo,
    color: Colores.textoSecundario,
  },
});