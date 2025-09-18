import { Link } from 'expo-router';
import { useCallback, useEffect } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { SectionCard, SectionTitle, MutedText, ValueText } from '../src/components/Section';
import { useAppStore } from '../src/store/useAppStore';
import { formatCurrency, formatDateLabel, todayIso } from '../src/utils/format';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    gap: 16,
  },
  link: {
    color: '#38bdf8',
    fontWeight: '600',
  },
  pill: {
    alignSelf: 'flex-start',
    backgroundColor: '#1e293b',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    padding: 24,
  },
  retry: {
    backgroundColor: '#38bdf8',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryText: {
    color: '#0f172a',
    fontWeight: '700',
  },
});

export default function HomeScreen() {
  const hydrate = useAppStore((state) => state.hydrate);
  const hydrated = useAppStore((state) => state.hydrated);
  const loading = useAppStore((state) => state.loading);
  const error = useAppStore((state) => state.error);
  const clearError = useAppStore((state) => state.clearError);

  const getDailyMetrics = useAppStore((state) => state.getDailyMetrics);
  const companies = useAppStore((state) => state.companies);
  const earnings = useAppStore((state) => state.earnings);
  const fuelLogs = useAppStore((state) => state.fuelLogs);

  useEffect(() => {
    hydrate().catch(() => {
      // erro tratado via estado
    });
  }, [hydrate]);

  const retry = useCallback(() => {
    clearError();
    hydrate().catch(() => undefined);
  }, [clearError, hydrate]);

  if (!hydrated || loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#38bdf8" />
        <MutedText>Carregando dados...</MutedText>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <SectionTitle>Algo deu errado</SectionTitle>
        <MutedText>{error}</MutedText>
        <Pressable style={styles.retry} onPress={retry}>
          <Text style={styles.retryText}>Tentar novamente</Text>
        </Pressable>
      </View>
    );
  }

  const today = todayIso();
  const metrics = getDailyMetrics(today);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <SectionCard>
        <View style={styles.pill}>
          <MutedText>{formatDateLabel(metrics.entryDate)}</MutedText>
        </View>
        <SectionTitle>Ganhos do dia</SectionTitle>
        <ValueText>{formatCurrency(metrics.totalEarnings)}</ValueText>
        <MutedText>{metrics.totalDeliveries} entregas</MutedText>
        <Link href="/logbook/new" style={styles.link}>
          Registrar entregas
        </Link>
      </SectionCard>

      <SectionCard>
        <SectionTitle>Combustível</SectionTitle>
        <ValueText>{formatCurrency(metrics.fuelCost)}</ValueText>
        <MutedText>Custo por km baseado em abastecimentos do dia.</MutedText>
        <Link href="/fuel/new" style={styles.link}>
          Registrar abastecimento
        </Link>
      </SectionCard>

      <SectionCard>
        <SectionTitle>Empresas cadastradas</SectionTitle>
        {companies.length === 0 ? (
          <MutedText>Nenhuma empresa cadastrada ainda.</MutedText>
        ) : (
          companies.map((company) => (
            <View key={company.id}>
              <Text style={styles.link}>{company.name}</Text>
              <MutedText>
                {formatCurrency(company.defaultFeePerDelivery)} por entrega padrão
              </MutedText>
            </View>
          ))
        )}
        <Link href="/companies/new" style={styles.link}>
          Adicionar empresa
        </Link>
      </SectionCard>

      <SectionCard>
        <SectionTitle>Histórico recente</SectionTitle>
        {earnings.length === 0 ? (
          <MutedText>Nenhum registro de entregas.</MutedText>
        ) : (
          earnings.slice(0, 3).map((entry) => (
            <View key={entry.id}>
              <Text style={styles.link}>
                {formatCurrency(entry.totalAmount)} • {entry.deliveriesCount} entregas
              </Text>
              <MutedText>{formatDateLabel(entry.entryDate)}</MutedText>
            </View>
          ))
        )}
        <Link href="/reports" style={styles.link}>
          Ver relatórios
        </Link>
      </SectionCard>

      <SectionCard>
        <SectionTitle>Combustível recente</SectionTitle>
        {fuelLogs.length === 0 ? (
          <MutedText>Nenhum abastecimento registrado.</MutedText>
        ) : (
          fuelLogs.slice(0, 3).map((log) => (
            <View key={log.id}>
              <Text style={styles.link}>{formatCurrency(log.amountSpent)}</Text>
              <MutedText>
                {log.liters.toFixed(1)} L • {log.kmPerLiter.toFixed(1)} km/L
              </MutedText>
            </View>
          ))
        )}
      </SectionCard>
    </ScrollView>
  );
}
