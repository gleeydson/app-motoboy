import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { VictoryAxis, VictoryBar, VictoryChart, VictoryPie, VictoryTheme } from 'victory-native';

import { SectionCard, SectionTitle, MutedText, ValueText } from '../../src/components/Section';
import { calculatePeriodSummary, calculateTotalsByCompany } from '../../src/services/aggregations';
import { useAppStore } from '../../src/store/useAppStore';
import { formatCurrency } from '../../src/utils/format';

const ranges = [7, 30, 90] as const;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    gap: 16,
  },
  rangeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  rangePill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#1e293b',
  },
  rangePillActive: {
    backgroundColor: '#38bdf8',
  },
  rangePillLabel: {
    color: '#cbd5f5',
    fontWeight: '600',
  },
  rangePillLabelActive: {
    color: '#0f172a',
  },
  chartContainer: {
    alignItems: 'center',
  },
  chartSpacer: {
    height: 12,
  },
});

function getRangeStart(days: number): string {
  const now = new Date();
  const start = new Date(now);
  start.setDate(now.getDate() - (days - 1));
  return start.toISOString();
}

export default function ReportsScreen() {
  const companies = useAppStore((state) => state.companies);
  const earnings = useAppStore((state) => state.earnings);
  const fuelLogs = useAppStore((state) => state.fuelLogs);
  const { width } = useWindowDimensions();

  const [days, setDays] = useState<(typeof ranges)[number]>(30);

  const { summary, totalsByCompany } = useMemo(() => {
    const totals = calculateTotalsByCompany(companies, earnings);

    if (!earnings.length && !fuelLogs.length) {
      return {
        summary: { totalEarnings: 0, totalDeliveries: 0, fuelCost: 0, netIncome: 0 },
        totalsByCompany: totals,
      };
    }

    const startDate = getRangeStart(days);
    const endDate = new Date().toISOString();

    return {
      summary: calculatePeriodSummary(earnings, fuelLogs, startDate, endDate),
      totalsByCompany: totals,
    };
  }, [companies, earnings, fuelLogs, days]);

  const pieData = totalsByCompany
    .filter((item) => item.totalEarnings > 0)
    .map((item) => ({ x: item.name, y: item.totalEarnings }));

  const barData = [
    { label: 'Ganhos', value: summary.totalEarnings },
    { label: 'Combustível', value: summary.fuelCost },
    { label: 'Lucro', value: summary.netIncome },
  ];

  const chartWidth = Math.min(width - 64, 360);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <SectionCard>
        <SectionTitle>Relatório Financeiro</SectionTitle>

        <View style={styles.rangeRow}>
          {ranges.map((range) => {
            const active = range === days;
            return (
              <Pressable
                key={range}
                style={[styles.rangePill, active && styles.rangePillActive]}
                onPress={() => setDays(range)}
              >
                <MutedText style={[styles.rangePillLabel, active && styles.rangePillLabelActive]}>
                  Últimos {range} dias
                </MutedText>
              </Pressable>
            );
          })}
        </View>

        <ValueText>{formatCurrency(summary.totalEarnings)}</ValueText>
        <MutedText>Entregas: {summary.totalDeliveries}</MutedText>
        <MutedText>Gasto combustível: {formatCurrency(summary.fuelCost)}</MutedText>
        <ValueText>Lucro estimado: {formatCurrency(summary.netIncome)}</ValueText>

        <View style={[styles.chartContainer, styles.chartSpacer]}>
          <VictoryChart
            theme={VictoryTheme.material}
            domainPadding={{ x: 40, y: [10, 20] }}
            padding={{ top: 20, bottom: 50, left: 60, right: 40 }}
            width={chartWidth}
            height={240}
          >
            <VictoryAxis
              style={{
                axis: { stroke: '#1e293b' },
                tickLabels: { fill: '#cbd5f5', fontSize: 12 },
              }}
            />
            <VictoryAxis
              dependentAxis
              tickFormat={(tick) => formatCurrency(Number(tick))}
              style={{
                axis: { stroke: '#1e293b' },
                grid: { stroke: '#1e293b', strokeDasharray: '4,4' },
                tickLabels: { fill: '#94a3b8', fontSize: 11 },
              }}
            />
            <VictoryBar
              data={barData}
              x="label"
              y="value"
              barRatio={0.6}
              style={{ data: { fill: '#38bdf8' } }}
              labels={({ datum }) => formatCurrency(Number(datum.value))}
              animate={{ duration: 400 }}
            />
          </VictoryChart>
        </View>
      </SectionCard>

      <SectionCard>
        <SectionTitle>Totais por empresa</SectionTitle>
        {totalsByCompany.length === 0 ? (
          <MutedText>Cadastre uma empresa e registre entregas para ver os dados.</MutedText>
        ) : (
          <>
            <View>
              {totalsByCompany.map((item) => (
                <View key={item.companyId}>
                  <ValueText>{item.name}</ValueText>
                  <MutedText>
                    {formatCurrency(item.totalEarnings)} • {item.deliveries} entregas
                  </MutedText>
                </View>
              ))}
            </View>
            {pieData.length > 0 ? (
              <View style={styles.chartContainer}>
                <VictoryPie
                  data={pieData}
                  width={chartWidth}
                  height={260}
                  colorScale="qualitative"
                  innerRadius={50}
                  padAngle={1}
                  labels={({ datum }) => `${datum.x}: ${formatCurrency(Number(datum.y))}`}
                  style={{
                    labels: { fill: '#f8fafc', fontSize: 12 },
                  }}
                />
              </View>
            ) : (
              <MutedText>Sem valores de ganhos para gerar o gráfico.</MutedText>
            )}
          </>
        )}
      </SectionCard>
    </ScrollView>
  );
}
