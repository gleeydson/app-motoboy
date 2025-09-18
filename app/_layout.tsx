import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: '#0f172a' },
          headerTintColor: '#f8fafc',
          headerTitleStyle: { fontWeight: '600' },
          contentStyle: { backgroundColor: '#0b1120' },
        }}
      >
        <Stack.Screen name="index" options={{ title: 'Visão Geral' }} />
        <Stack.Screen name="companies/new" options={{ title: 'Nova Empresa' }} />
        <Stack.Screen name="logbook/new" options={{ title: 'Registrar Entregas' }} />
        <Stack.Screen name="fuel/new" options={{ title: 'Registrar Abastecimento' }} />
        <Stack.Screen name="reports/index" options={{ title: 'Relatórios' }} />
      </Stack>
    </SafeAreaProvider>
  );
}
