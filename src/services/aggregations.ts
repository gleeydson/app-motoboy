import type { Company, EarningEntry, FuelLog } from '../types';

type TotalsByCompany = {
  companyId: string;
  name: string;
  totalEarnings: number;
  deliveries: number;
};

type PeriodSummary = {
  totalEarnings: number;
  totalDeliveries: number;
  fuelCost: number;
  netIncome: number;
};

export function calculateTotalsByCompany(
  companies: Company[],
  entries: EarningEntry[],
): TotalsByCompany[] {
  return companies.map((company) => {
    const companyEntries = entries.filter((entry) => entry.companyId === company.id);
    const totalEarnings = companyEntries.reduce((sum, entry) => sum + entry.totalAmount, 0);
    const deliveries = companyEntries.reduce((sum, entry) => sum + entry.deliveriesCount, 0);

    return {
      companyId: company.id,
      name: company.name,
      totalEarnings,
      deliveries,
    };
  });
}

export function calculatePeriodSummary(
  entries: EarningEntry[],
  fuelLogs: FuelLog[],
  startDateIso: string,
  endDateIso: string,
): PeriodSummary {
  const start = new Date(startDateIso).getTime();
  const end = new Date(endDateIso).getTime();

  const entriesInPeriod = entries.filter((entry) => {
    const time = new Date(entry.entryDate).getTime();
    return time >= start && time <= end;
  });

  const fuelsInPeriod = fuelLogs.filter((log) => {
    const time = new Date(log.refuelDate).getTime();
    return time >= start && time <= end;
  });

  const totalEarnings = entriesInPeriod.reduce((sum, entry) => sum + entry.totalAmount, 0);
  const totalDeliveries = entriesInPeriod.reduce((sum, entry) => sum + entry.deliveriesCount, 0);
  const fuelCost = fuelsInPeriod.reduce((sum, log) => sum + log.amountSpent, 0);

  return {
    totalEarnings,
    totalDeliveries,
    fuelCost,
    netIncome: totalEarnings - fuelCost,
  };
}

export type { PeriodSummary, TotalsByCompany };
