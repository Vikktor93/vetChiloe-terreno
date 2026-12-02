import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Colores } from '@/constants/tema';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: Colores.tarjeta },
          headerTintColor: Colores.texto,
          headerShadowVisible: false,
        }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="paciente/[id]" options={{ title: 'Ficha del Paciente' }} />
        <Stack.Screen
          name="visita/nueva"
          options={{
            title: 'Registrar visita',
            // Sube desde abajo: es una tarea corta que se completa y se cierra
            presentation: 'modal',
            animation: 'slide_from_bottom',
            contentStyle: { backgroundColor: Colores.fondo },
          }}
        />
      </Stack>
    </>
  );
}
