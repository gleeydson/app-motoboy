import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Alert, Button, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { useAppStore } from '../../src/store/useAppStore';
import { formatCurrency } from '../../src/utils/format';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    gap: 16,
  },
  label: {
    color: '#cbd5f5',
    fontWeight: '600',
  },
  field: {
    backgroundColor: '#1e293b',
    borderRadius: 8,
    padding: 12,
    color: '#f8fafc',
  },
  group: {
    gap: 8,
  },
  previewBox: {
    backgroundColor: '#0f172a',
    borderRadius: 12,
    padding: 16,
    gap: 6,
  },
  previewValue: {
    color: '#38bdf8',
    fontWeight: '700',
    fontSize: 18,
  },
  muted: {
    color: '#94a3b8',
  },
});

export default function NewFuelScreen() {
  const recordFuel = useAppStore((state) => state.recordFuel);
  const [amountSpent, setAmountSpent] = useState('');
  const [liters, setLiters] = useState('');
  const [currentKm, setCurrentKm] = useState('');
  const [stationName, setStationName] = useState('');
  const [saving, setSaving] = useState(false);

  const preview = useMemo(() => {
    const amount = Number(amountSpent.replace(',', '.'));
    const litersValue = Number(liters.replace(',', '.'));
    const kmValue = Number(currentKm.replace(',', '.'));

    return {
      kmPerLiter: litersValue > 0 && !Number.isNaN(kmValue) ? kmValue / litersValue : 0,
      costPerKm: kmValue > 0 && !Number.isNaN(amount) ? amount / kmValue : 0,
    };
  }, [amountSpent, liters, currentKm]);

  const handleSave = async () => {
    if (saving) {
      return;
    }

    const amount = Number(amountSpent.replace(',', '.'));
    const litersValue = Number(liters.replace(',', '.'));
    const kmValue = Number(currentKm.replace(',', '.'));

    if ([amountSpent, liters, currentKm].some((value) => !value)) {
      Alert.alert('Informe valor, litros e quilometragem atual');
      return;
    }

    if ([amount, litersValue, kmValue].some((value) => Number.isNaN(value))) {
      Alert.alert('Verifique os valores informados');
      return;
    }

    try {
      setSaving(true);
      await recordFuel({
        amountSpent: amount,
        liters: litersValue,
        currentKm: kmValue,
        stationName: stationName || undefined,
      });

      router.back();
    } catch (error) {
      Alert.alert('Erro ao salvar', (error as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.group}>
        <Text style={styles.label}>Valor abastecido (R$)</Text>
        <TextInput
          style={styles.field}
          value={amountSpent}
          onChangeText={setAmountSpent}
          keyboardType="decimal-pad"
          placeholder="50,00"
          placeholderTextColor="#64748b"
        />
      </View>

      <View style={styles.group}>
        <Text style={styles.label}>Litros abastecidos</Text>
        <TextInput
          style={styles.field}
          value={liters}
          onChangeText={setLiters}
          keyboardType="decimal-pad"
          placeholder="5"
          placeholderTextColor="#64748b"
        />
      </View>

      <View style={styles.group}>
        <Text style={styles.label}>KM total rodado desde último abastecimento</Text>
        <TextInput
          style={styles.field}
          value={currentKm}
          onChangeText={setCurrentKm}
          keyboardType="decimal-pad"
          placeholder="120"
          placeholderTextColor="#64748b"
        />
      </View>

      <View style={styles.group}>
        <Text style={styles.label}>Posto (opcional)</Text>
        <TextInput
          style={styles.field}
          value={stationName}
          onChangeText={setStationName}
          placeholder="Posto exemplo"
          placeholderTextColor="#64748b"
        />
      </View>

      <View style={styles.previewBox}>
        <Text style={styles.muted}>Previsão</Text>
        <Text style={styles.previewValue}>{preview.kmPerLiter.toFixed(1)} km/L</Text>
        <Text style={styles.previewValue}>{formatCurrency(preview.costPerKm || 0)} por km</Text>
      </View>

      <Button
        title={saving ? 'Salvando...' : 'Salvar abastecimento'}
        color="#38bdf8"
        onPress={handleSave}
        disabled={saving}
      />
    </ScrollView>
  );
}
