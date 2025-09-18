import { openDatabase, type SQLResultSet, type SQLResultSetRowList } from 'expo-sqlite';

import type { Company, EarningEntry, FuelLog } from '../types';
import { todayIso } from '../utils/format';
import { createId } from '../utils/id';

type CompanyInsert = {
  name: string;
  defaultFeePerDelivery: number;
  colorHex: string;
  notes?: string;
};

type EarningInsert = {
  companyId: string;
  deliveriesCount: number;
  feePerDelivery: number;
  totalAmount: number;
  entryDate: string;
  notes?: string;
};

type FuelInsert = {
  amountSpent: number;
  liters: number;
  currentKm: number;
  kmPerLiter: number;
  costPerKm: number;
  refuelDate: string;
  stationName?: string;
};

type Row = Record<string, unknown>;

const db = openDatabase('appmotoboy.db');

let initialized = false;

function execute(sql: string, params: (string | number | null)[] = []): Promise<SQLResultSet> {
  return new Promise((resolve, reject) => {
    db.transaction(
      (tx) => {
        tx.executeSql(
          sql,
          params,
          (_tx, result) => {
            resolve(result);
            return true;
          },
          (_tx, error) => {
            reject(error);
            return false;
          },
        );
      },
      (error) => reject(error),
    );
  });
}

export async function initializeDatabase(): Promise<void> {
  if (initialized) {
    return;
  }

  await new Promise<void>((resolve, reject) => {
    db.transaction(
      (tx) => {
        tx.executeSql(`
          CREATE TABLE IF NOT EXISTS companies (
            id TEXT PRIMARY KEY NOT NULL,
            name TEXT NOT NULL,
            default_fee_per_delivery REAL NOT NULL,
            color_hex TEXT NOT NULL,
            notes TEXT,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
          );
        `);
        tx.executeSql(`
          CREATE TABLE IF NOT EXISTS earnings_entries (
            id TEXT PRIMARY KEY NOT NULL,
            company_id TEXT NOT NULL,
            deliveries_count INTEGER NOT NULL,
            fee_per_delivery REAL NOT NULL,
            total_amount REAL NOT NULL,
            entry_date TEXT NOT NULL,
            notes TEXT,
            created_at TEXT NOT NULL,
            FOREIGN KEY (company_id) REFERENCES companies(id)
          );
        `);
        tx.executeSql(`
          CREATE TABLE IF NOT EXISTS fuel_logs (
            id TEXT PRIMARY KEY NOT NULL,
            amount_spent REAL NOT NULL,
            liters REAL NOT NULL,
            current_km REAL NOT NULL,
            km_per_liter REAL NOT NULL,
            cost_per_km REAL NOT NULL,
            refuel_date TEXT NOT NULL,
            station_name TEXT
          );
        `);
      },
      (error) => reject(error),
      () => resolve(),
    );
  });

  initialized = true;
}

function mapCompany(row: Row): Company {
  return {
    id: String(row.id),
    name: String(row.name),
    defaultFeePerDelivery: Number(row.default_fee_per_delivery ?? 0),
    colorHex: String(row.color_hex ?? '#38bdf8'),
    notes: row.notes ? String(row.notes) : undefined,
    createdAt: String(row.created_at ?? todayIso()),
    updatedAt: String(row.updated_at ?? todayIso()),
  };
}

function mapEarning(row: Row): EarningEntry {
  return {
    id: String(row.id),
    companyId: String(row.company_id),
    deliveriesCount: Number(row.deliveries_count ?? 0),
    feePerDelivery: Number(row.fee_per_delivery ?? 0),
    totalAmount: Number(row.total_amount ?? 0),
    entryDate: String(row.entry_date ?? todayIso()),
    notes: row.notes ? String(row.notes) : undefined,
    createdAt: String(row.created_at ?? todayIso()),
  };
}

function mapFuel(row: Row): FuelLog {
  return {
    id: String(row.id),
    amountSpent: Number(row.amount_spent ?? 0),
    liters: Number(row.liters ?? 0),
    currentKm: Number(row.current_km ?? 0),
    kmPerLiter: Number(row.km_per_liter ?? 0),
    costPerKm: Number(row.cost_per_km ?? 0),
    refuelDate: String(row.refuel_date ?? todayIso()),
    stationName: row.station_name ? String(row.station_name) : undefined,
  };
}

function rowsToArray<T>(rows: SQLResultSetRowList, mapper: (row: Row) => T): T[] {
  const result: T[] = [];
  for (let i = 0; i < rows.length; i += 1) {
    result.push(mapper(rows.item(i)));
  }
  return result;
}

export async function fetchCompanies(): Promise<Company[]> {
  const result = await execute('SELECT * FROM companies ORDER BY created_at DESC');
  return rowsToArray(result.rows, mapCompany);
}

export async function fetchEarnings(): Promise<EarningEntry[]> {
  const result = await execute('SELECT * FROM earnings_entries ORDER BY entry_date DESC');
  return rowsToArray(result.rows, mapEarning);
}

export async function fetchFuelLogs(): Promise<FuelLog[]> {
  const result = await execute('SELECT * FROM fuel_logs ORDER BY refuel_date DESC');
  return rowsToArray(result.rows, mapFuel);
}

export async function insertCompany(input: CompanyInsert): Promise<Company> {
  const now = todayIso();
  const company: Company = {
    id: createId('cmp'),
    name: input.name,
    defaultFeePerDelivery: input.defaultFeePerDelivery,
    colorHex: input.colorHex,
    notes: input.notes,
    createdAt: now,
    updatedAt: now,
  };

  await execute(
    `INSERT INTO companies (id, name, default_fee_per_delivery, color_hex, notes, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      company.id,
      company.name,
      company.defaultFeePerDelivery,
      company.colorHex,
      company.notes ?? null,
      company.createdAt,
      company.updatedAt,
    ],
  );

  return company;
}

export async function insertEarning(input: EarningInsert): Promise<EarningEntry> {
  const entry: EarningEntry = {
    id: createId('earn'),
    ...input,
    notes: input.notes,
    createdAt: todayIso(),
  };

  await execute(
    `INSERT INTO earnings_entries (id, company_id, deliveries_count, fee_per_delivery, total_amount, entry_date, notes, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      entry.id,
      entry.companyId,
      entry.deliveriesCount,
      entry.feePerDelivery,
      entry.totalAmount,
      entry.entryDate,
      entry.notes ?? null,
      entry.createdAt,
    ],
  );

  return entry;
}

export async function insertFuelLog(input: FuelInsert): Promise<FuelLog> {
  const log: FuelLog = {
    id: createId('fuel'),
    amountSpent: input.amountSpent,
    liters: input.liters,
    currentKm: input.currentKm,
    kmPerLiter: input.kmPerLiter,
    costPerKm: input.costPerKm,
    refuelDate: input.refuelDate,
    stationName: input.stationName,
  };

  await execute(
    `INSERT INTO fuel_logs (id, amount_spent, liters, current_km, km_per_liter, cost_per_km, refuel_date, station_name)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      log.id,
      log.amountSpent,
      log.liters,
      log.currentKm,
      log.kmPerLiter,
      log.costPerKm,
      log.refuelDate,
      log.stationName ?? null,
    ],
  );

  return log;
}
