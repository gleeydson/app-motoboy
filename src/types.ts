export interface Company {
  id: string;
  name: string;
  defaultFeePerDelivery: number;
  colorHex: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface EarningEntry {
  id: string;
  companyId: string;
  deliveriesCount: number;
  feePerDelivery: number;
  totalAmount: number;
  entryDate: string;
  notes?: string;
  createdAt: string;
}

export interface FuelLog {
  id: string;
  amountSpent: number;
  liters: number;
  currentKm: number;
  kmPerLiter: number;
  costPerKm: number;
  refuelDate: string;
  stationName?: string;
}

export interface DailyMetric {
  entryDate: string;
  totalEarnings: number;
  totalDeliveries: number;
  fuelCost: number;
  netIncome: number;
}
