import type { SaleTaxLine } from '../types';

export interface AggregatedSaleLine {
  key: string;
  symbol: string;
  currency: string;
  saleDate: string;
  acquisitionDate: string;
  quantity: number;
  proceeds: number;
  cost: number;
  realizedPnl: number;
  saleRate: number;
  acquisitionRate: number;
  incomeUah: number;
  expenseUah: number;
  profitUah: number;
}

export function aggregateSaleLines(lines: SaleTaxLine[]): AggregatedSaleLine[] {
  const groups = new Map<
    string,
    {
      key: string;
      symbol: string;
      currency: string;
      saleDate: string;
      acquisitionDates: string[];
      quantity: number;
      proceeds: number;
      cost: number;
      realizedPnl: number;
      saleRate: number;
      incomeUah: number;
      expenseUah: number;
      profitUah: number;
    }
  >();

  for (const line of lines) {
    const key = `${line.event.symbol}|${line.event.saleDate}|${line.event.currency}`;
    const existing = groups.get(key);

    if (existing) {
      if (line.event.acquisitionDate) {
        existing.acquisitionDates.push(line.event.acquisitionDate);
      }
      existing.quantity += line.event.quantity;
      existing.proceeds += line.event.proceeds;
      existing.cost += line.event.cost;
      existing.realizedPnl += line.event.realizedPnl;
      existing.incomeUah += line.incomeUah;
      existing.expenseUah += line.expenseUah;
      existing.profitUah += line.profitUah;
      continue;
    }

    groups.set(key, {
      key,
      symbol: line.event.symbol,
      currency: line.event.currency,
      saleDate: line.event.saleDate,
      acquisitionDates: line.event.acquisitionDate ? [line.event.acquisitionDate] : [],
      quantity: line.event.quantity,
      proceeds: line.event.proceeds,
      cost: line.event.cost,
      realizedPnl: line.event.realizedPnl,
      saleRate: line.saleRate.rate,
      incomeUah: line.incomeUah,
      expenseUah: line.expenseUah,
      profitUah: line.profitUah,
    });
  }

  return Array.from(groups.values()).map((group) => {
    const uniqueAcquisitionDates = Array.from(new Set(group.acquisitionDates)).sort();
    const acquisitionDate = uniqueAcquisitionDates[0] ?? '';

    return {
      key: group.key,
      symbol: group.symbol,
      currency: group.currency,
      saleDate: group.saleDate,
      acquisitionDate,
      quantity: group.quantity,
      proceeds: group.proceeds,
      cost: group.cost,
      realizedPnl: group.realizedPnl,
      saleRate: group.saleRate,
      acquisitionRate: group.cost === 0 ? 0 : group.expenseUah / group.cost,
      incomeUah: group.incomeUah,
      expenseUah: group.expenseUah,
      profitUah: group.profitUah,
    };
  });
}
