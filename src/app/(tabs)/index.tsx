import { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import TarjetaPaciente from '@/components/TarjetaPaciente';
import { obtenerPacientes, Paciente } from '@/services/api';
import { Colores, Espacio, Radio, Tipografia, TAMANO_TACTIL } from '@/constants/tema';

export default function Pacientes() {
  const [busqueda, setBusqueda] = useState('');
  const [pacientes, setPacientes] = useState<Paciente[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargarPacientes = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      const data = await obtenerPacientes();
      setPacientes(data);
    } catch (e: any) {
      setError(e?.message || 'No se pudieron cargar los pacientes');
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargarPacientes();
  }, [cargarPacientes]);

  const filtrados = pacientes.filter((p) =>
    p.nombre.toLowerCase().includes(busqueda.toLowerCase())
  );

  return (
    <View style={styles.contenedor}>
      <TextInput
        style={styles.buscador}
        placeholder="Buscar paciente…"
        value={busqueda}
        onChangeText={setBusqueda}
      />

      {cargando ? (
        <View style={styles.centrado}>
          <ActivityIndicator size="large" color={Colores.primario} />
        </View>
      ) : error ? (
        <View style={styles.centrado}>
          <Text style={styles.mensajeError}>No se pudieron cargar los pacientes</Text>
          <TouchableOpacity style={styles.botonReintentar} onPress={cargarPacientes}>
            <Text style={styles.textoBoton}>Reintentar</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filtrados}
          keyExtractor={(p) => p.id.toString()}
          renderItem={({ item }) => <TarjetaPaciente paciente={item} />}
          contentContainerStyle={{ gap: Espacio.m }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, padding: Espacio.m, backgroundColor: Colores.fondo },
  buscador: {
    minHeight: TAMANO_TACTIL,
    backgroundColor: Colores.tarjeta,
    borderRadius: Radio.m,
    borderWidth: 1,
    borderColor: Colores.borde,
    paddingHorizontal: Espacio.m,
    ...Tipografia.cuerpo,
    marginBottom: Espacio.m,
  },
  centrado: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Espacio.m,
    padding: Espacio.l,
  },
  mensajeError: {
    ...Tipografia.cuerpo,
    color: Colores.texto,
    textAlign: 'center',
  },
  botonReintentar: {
    minHeight: TAMANO_TACTIL,
    paddingHorizontal: Espacio.l,
    paddingVertical: Espacio.s,
    backgroundColor: Colores.primario,
    borderRadius: Radio.m,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textoBoton: {
    ...Tipografia.cuerpo,
    color: '#FFFFFF',
  },
});