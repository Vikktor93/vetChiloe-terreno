import { Colors } from '@/constants/tema';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { Tabs } from 'expo-router';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: Colors.surface },
        headerTintColor: Colors.text,
        headerTitleStyle: { fontSize: 16, fontWeight: '700' },
        sceneStyle: { backgroundColor: Colors.background },
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textSecondary,
        tabBarStyle: { backgroundColor: Colors.surface, borderTopColor: Colors.border },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Pacientes',
          headerTitle: 'vetChiloé Terreno',
          tabBarIcon: ({ color, size }) => <FontAwesome name="paw" size={size} color={color as string} />,
        }}
      />
      <Tabs.Screen
        name="visitas"
        options={{
          title: 'Visitas',
          tabBarIcon: ({ color, size }) => <FontAwesome name="clipboard" size={size} color={color as string} />,
        }}
      />
    </Tabs>
  );
}
