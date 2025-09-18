import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  Alert,
  Button,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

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
  companyCard: {
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#1f2937',
    borderWidth: 1,
    borderColor: '#1f2937',
  },
  companyCardSelected: {
    borderColor: '#38bdf8',
  },
  companyName: {
    color: '#f8fafc',
    fontWeight: '600',
  },
  muted: {
    color: '#94a3b8',
  },
  group: {
    gap: 8,
  },
});

export default function NewDeliveryScreen() {
  const companies = useAppStore((state) => state.companies);
  const recordEarning = useAppStore((state) => state.recordEarning);

  const [selectedCompanyId, setSelectedCompanyId] = useState<string | null>(null);
  const [deliveries, setDeliveries] = useState('');
  const [fee, setFee] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const selectedCompany = useMemo(
    () => companies.find((company) => company.id === selectedCompanyId) ?? null,
    [companies, selectedCompanyId],
  );

  const handleSave = async () => {
    if (saving) {
      return;
    }

    if (!selectedCompany) {
      Alert.alert('Selecione uma empresa antes de salvar');
      return;
    }

    const deliveriesCount = Number.parseInt(deliveries, 10);
    const overrideFee = fee ? Number(fee.replace(',', '.')) : undefined;

    if (!deliveries || Number.isNaN(deliveriesCount)) {
      Alert.alert('Informe o número de entregas');
      return;
    }

    try {
      setSaving(true);
      await recordEarning({
        companyId: selectedCompany.id,
        deliveriesCount,
        feePerDelivery: overrideFee,
        notes: notes || undefined,
      });
      router.back();
    } catch (error) {
      Alert.alert('Erro ao salvar', (error as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const buttonDisabled = saving || companies.length === 0;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.group}>
        <Text style={styles.label}>Empresa</Text>
        {companies.length === 0 ? (
          <Text style={styles.muted}>Cadastre uma empresa primeiro.</Text>
        ) : (
          companies.map((company) => (
            <Pressable
              key={company.id}
              style={[
                styles.companyCard,
                selectedCompanyId === company.id && styles.companyCardSelected,
              ]}
              onPress={() => setSelectedCompanyId(company.id)}
            >
              <Text style={styles.companyName}>{company.name}</Text>
              <Text style={styles.muted}>
                {formatCurrency(company.defaultFeePerDelivery)} por entrega
              </Text>
            </Pressable>
          ))
        )}
      </View>

      <View style={styles.group}>
        <Text style={styles.label}>Número de entregas</Text>
        <TextInput
          style={styles.field}
          value={deliveries}
          onChangeText={setDeliveries}
          keyboardType="numeric"
          placeholder="8"
          placeholderTextColor="#64748b"
        />
      </View>

      <View style={styles.group}>
        <Text style={styles.label}>Valor por entrega (opcional)</Text>
        <TextInput
          style={styles.field}
          value={fee}
          onChangeText={setFee}
          keyboardType="decimal-pad"
          placeholder={selectedCompany ? selectedCompany.defaultFeePerDelivery.toFixed(2) : '7,50'}
          placeholderTextColor="#64748b"
        />
      </View>

      <View style={styles.group}>
        <Text style={styles.label}>Observações</Text>
        <TextInput
          style={[styles.field, { minHeight: 100 }]}
          value={notes}
          onChangeText={setNotes}
          multiline
          placeholder="Períodos de pico, bônus, etc."
          placeholderTextColor="#64748b"
        />
      </View>

      <Button
        title={saving ? 'Salvando...' : 'Salvar entregas'}
        color="#38bdf8"
        onPress={handleSave}
        disabled={buttonDisabled}
      />
    </ScrollView>
  );
}
