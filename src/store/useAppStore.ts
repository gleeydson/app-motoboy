import { create } from 'zustand';

import {
  fetchCompanies,
  fetchEarnings,
  fetchFuelLogs,
  initializeDatabase,
  insertCompany,
  insertEarning,
  insertFuelLog,
} from '../database';
import type { Company, DailyMetric, EarningEntry, FuelLog } from '../types';
import { todayIso } from '../utils/format';

type AddCompanyInput = {
  name: string;
  defaultFeePerDelivery: number;
  colorHex: string;
  notes?: string;
};

type RecordEarningInput = {
  companyId: string;
  deliveriesCount: number;
  feePerDelivery?: number;
  entryDate?: string;
  notes?: string;
};

type RecordFuelInput = {
  amountSpent: number;
  liters: number;
  currentKm: number;
  refuelDate?: string;
  stationName?: string;
};

type AppState = {
  companies: Company[];
  earnings: EarningEntry[];
  fuelLogs: FuelLog[];
  loading: boolean;
  hydrated: boolean;
  error: string | null;
  hydrate: () => Promise<void>;
  addCompany: (input: AddCompanyInput) => Promise<Company>;
  recordEarning: (input: RecordEarningInput) => Promise<EarningEntry>;
  recordFuel: (input: RecordFuelInput) => Promise<FuelLog>;
  getDailyMetrics: (dayIso: string) => DailyMetric;
  clearError: () => void;
};

function normalizeDate(iso?: string): string {
  const date = iso ? new Date(iso) : new Date();
  const midnight = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
  );
  return midnight.toISOString();
}

function summariseDay(
  entries: EarningEntry[],
  fuels: FuelLog[],
  dayIso: string,
): DailyMetric {
  const target = normalizeDate(dayIso);
  const dayEarnings = entries.filter(
    (entry) => normalizeDate(entry.entryDate) === target,
  );
  const dayFuel = fuels.filter(
    (log) => normalizeDate(log.refuelDate) === target,
  );

  const totalEarnings = dayEarnings.reduce(
    (sum, entry) => sum + entry.totalAmount,
    0,
  );
  const totalDeliveries = dayEarnings.reduce(
    (sum, entry) => sum + entry.deliveriesCount,
    0,
  );
  const fuelCost = dayFuel.reduce(
    (sum, log) => sum + log.amountSpent,
    0,
  );

  return {
    entryDate: target,
    totalEarnings,
    totalDeliveries,
    fuelCost,
    netIncome: totalEarnings - fuelCost,
  };
}

export const useAppStore = create<AppState>((set, get) => ({
  companies: [],
  earnings: [],
  fuelLogs: [],
  loading: false,
  hydrated: false,
  error: null,
  hydrate: async () => {
    const { hydrated, loading } = get();
    if (hydrated || loading) {
      return;
    }

    set({ loading: true, error: null });

    try {
      await initializeDatabase();
      const [companies, earnings, fuelLogs] = await Promise.all([
        fetchCompanies(),
        fetchEarnings(),
        fetchFuelLogs(),
      ]);

      set({ companies, earnings, fuelLogs, hydrated: true, loading: false });
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
      throw error;
    }
  },
  addCompany: async (input) => {
    const company = await insertCompany(input);
    set((state) => ({ companies: [company, ...state.companies] }));
    return company;
  },
  recordEarning: async (input) => {
    const { companies } = get();
    const company = companies.find((item) => item.id === input.companyId);
    if (!company) {
      throw new Error('Empresa não encontrada');
    }

    const fee = input.feePerDelivery ?? company.defaultFeePerDelivery;
    const entry = await insertEarning({
      companyId: input.companyId,
      deliveriesCount: input.deliveriesCount,
      feePerDelivery: fee,
      totalAmount: fee * input.deliveriesCount,
      entryDate: input.entryDate ?? todayIso(),
      notes: input.notes,
    });

    set((state) => ({ earnings: [entry, ...state.earnings] }));
    return entry;
  },
  recordFuel: async (input) => {
    const liters = input.liters;
    const kmPerLiter = liters > 0 ? input.currentKm / liters : 0;
    const costPerKm = input.currentKm > 0 ? input.amountSpent / input.currentKm : 0;

    const log = await insertFuelLog({
      amountSpent: input.amountSpent,
      liters,
      currentKm: input.currentKm,
      kmPerLiter,
      costPerKm,
      refuelDate: input.refuelDate ?? todayIso(),
      stationName: input.stationName,
    });

    set((state) => ({ fuelLogs: [log, ...state.fuelLogs] }));
    return log;
  },
  getDailyMetrics: (dayIso) => {
    const { earnings, fuelLogs } = get();
    return summariseDay(earnings, fuelLogs, dayIso);
  },
  clearError: () => set({ error: null }),
}));

export type { AppState };
