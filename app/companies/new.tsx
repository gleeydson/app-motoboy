import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Button, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { useAppStore } from '../../src/store/useAppStore';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    gap: 16,
  },
  field: {
    backgroundColor: '#1e293b',
    borderRadius: 8,
    padding: 12,
    color: '#f8fafc',
  },
  label: {
    color: '#cbd5f5',
    fontWeight: '600',
  },
  group: {
    gap: 8,
  },
});

export default function NewCompanyScreen() {
  const addCompany = useAppStore((state) => state.addCompany);
  const [name, setName] = useState('');
  const [fee, setFee] = useState('');
  const [color, setColor] = useState('#38bdf8');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (saving) {
      return;
    }

    const parsedFee = Number(fee.replace(',', '.'));
    if (!name || Number.isNaN(parsedFee)) {
      Alert.alert('Preencha todos os campos obrigatórios');
      return;
    }

    try {
      setSaving(true);
      await addCompany({
        name,
        defaultFeePerDelivery: parsedFee,
        colorHex: color,
        notes: notes || undefined,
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
        <Text style={styles.label}>Nome da empresa</Text>
        <TextInput
          style={styles.field}
          value={name}
          onChangeText={setName}
          placeholder="iFood, supermercado, farmácia..."
          placeholderTextColor="#64748b"
        />
      </View>

      <View style={styles.group}>
        <Text style={styles.label}>Valor padrão por entrega</Text>
        <TextInput
          style={styles.field}
          value={fee}
          onChangeText={setFee}
          keyboardType="decimal-pad"
          placeholder="7,50"
          placeholderTextColor="#64748b"
        />
      </View>

      <View style={styles.group}>
        <Text style={styles.label}>Cor de identificação (hex)</Text>
        <TextInput
          style={styles.field}
          value={color}
          onChangeText={setColor}
          autoCapitalize="none"
        />
      </View>

      <View style={styles.group}>
        <Text style={styles.label}>Observações</Text>
        <TextInput
          style={[styles.field, { minHeight: 100 }]}
          value={notes}
          onChangeText={setNotes}
          multiline
          placeholder="Meta de pedidos, horários, etc."
          placeholderTextColor="#64748b"
        />
      </View>

      <Button
        title={saving ? 'Salvando...' : 'Salvar empresa'}
        color="#38bdf8"
        onPress={handleSave}
        disabled={saving}
      />
    </ScrollView>
  );
}
