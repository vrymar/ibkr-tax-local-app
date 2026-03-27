import type {
  CorporateActionEvent,
  DividendEvent,
  DividendTaxLine,
  FxRateRecord,
  RsuTaxLine,
  RsuVestingEvent,
  RsuWithholdingEvent,
  SaleEvent,
  SaleTaxLine,
  TaxComputationResult,
  TaxSummary,
  UserSettings,
} from '../types';
import { getFxRate } from './fxService';
import { round2 } from './utils';

async function computeSaleLine(event: SaleEvent): Promise<{ line: SaleTaxLine; rates: FxRateRecord[] }> {
  const saleRate = await getFxRate(event.currency, event.saleDate);
  const acquisitionDate = event.acquisitionDate ?? event.saleDate;
  const acquisitionRate = await getFxRate(event.currency, acquisitionDate);

  const incomeUah = round2(event.proceeds * saleRate.rate);
  const expenseUah = round2(event.cost * acquisitionRate.rate);
  const profitUah = round2(incomeUah - expenseUah);

  return {
    line: {
      event,
      saleRate,
      acquisitionRate,
      incomeUah,
      expenseUah,
      profitUah,
    },
    rates: [saleRate, acquisitionRate],
  };
}

async function computeRsuLine(event: RsuVestingEvent | RsuWithholdingEvent): Promise<{ line: RsuTaxLine; rate: FxRateRecord }> {
  const effectiveDate = event.vestingDate ?? event.reportDate;
  const rate = await getFxRate(event.currency, effectiveDate);
  return {
    line: {
      event,
      rate,
      amountUah: round2(event.value * rate.rate),
    },
    rate,
  };
}

async function computeDividendLine(
  event: DividendEvent,
  settings: UserSettings,
): Promise<{ line: DividendTaxLine; rate: FxRateRecord }> {
  const effectiveDate = event.settleDate ?? event.reportDate;
  const rate = await getFxRate(event.currency, effectiveDate);
  const grossAmountUah = round2(event.grossAmount * rate.rate);
  const taxAmountUah = round2(event.taxAmount * rate.rate);
  const netAmountUah = round2(grossAmountUah - taxAmountUah);

  return {
    line: {
      event,
      rate,
      grossAmountUah,
      taxAmountUah,
      netAmountUah,
      pdfoUah: round2(grossAmountUah * settings.dividendPdfoRate),
      militaryUah: round2(grossAmountUah * settings.militaryRate),
    },
    rate,
  };
}

function summarize(
  sales: SaleTaxLine[],
  rsuVestings: RsuTaxLine[],
  rsuWithholdings: RsuTaxLine[],
  dividends: DividendTaxLine[],
  settings: UserSettings,
): TaxSummary {
  const totalSalesIncomeUah = round2(sales.reduce((sum, line) => sum + line.incomeUah, 0));
  const totalSalesExpenseUah = round2(sales.reduce((sum, line) => sum + line.expenseUah, 0));
  const totalSalesProfitUah = round2(sales.reduce((sum, line) => sum + line.profitUah, 0));
  const totalRsuIncomeUah = round2(rsuVestings.reduce((sum, line) => sum + line.amountUah, 0));
  const totalWithholdingUah = round2(rsuWithholdings.reduce((sum, line) => sum + line.amountUah, 0));
  const totalDividendIncomeUah = round2(dividends.reduce((sum, line) => sum + line.grossAmountUah, 0));
  const totalDividendTaxableBaseUah = totalDividendIncomeUah;
  const totalDividendTaxUah = round2(dividends.reduce((sum, line) => sum + line.taxAmountUah, 0));
  const totalDividendNetUah = round2(dividends.reduce((sum, line) => sum + line.netAmountUah, 0));
  const totalDividendPdfoUah = round2(dividends.reduce((sum, line) => sum + line.pdfoUah, 0));
  const totalDividendMilitaryUah = round2(dividends.reduce((sum, line) => sum + line.militaryUah, 0));
  const totalOverallProfitUah = round2(totalSalesProfitUah + totalDividendIncomeUah);

  const salesTaxableBaseUah = Math.max(totalSalesProfitUah, 0);
  const totalSalesPdfoUah = round2(salesTaxableBaseUah * settings.pdfoRate);
  const totalSalesMilitaryUah = round2(salesTaxableBaseUah * settings.militaryRate);
  const totalTaxableBaseUah = round2(salesTaxableBaseUah + totalDividendTaxableBaseUah);

  return {
    totalSalesIncomeUah,
    totalSalesExpenseUah,
    totalSalesProfitUah,
    totalSalesTaxableBaseUah: salesTaxableBaseUah,
    totalSalesPdfoUah,
    totalSalesMilitaryUah,
    totalRsuIncomeUah,
    totalWithholdingUah,
    totalDividendIncomeUah,
    totalDividendTaxableBaseUah,
    totalDividendTaxUah,
    totalDividendNetUah,
    totalDividendPdfoUah,
    totalDividendMilitaryUah,
    totalOverallProfitUah,
    totalTaxableBaseUah,
    pdfoUah: totalSalesPdfoUah,
    militaryUah: round2(totalSalesMilitaryUah + totalDividendMilitaryUah),
  };
}

export async function computeTaxes(params: {
  sales: SaleEvent[];
  rsuVestings: RsuVestingEvent[];
  rsuWithholdings: RsuWithholdingEvent[];
  dividends: DividendEvent[];
  corporateActions: CorporateActionEvent[];
  settings: UserSettings;
  baseWarnings?: string[];
}): Promise<TaxComputationResult> {
  const warnings = [...(params.baseWarnings ?? [])];
  const saleResults = await Promise.all(params.sales.map((event) => computeSaleLine(event)));
  const sales = saleResults.map((item) => item.line);
  const dividendResults = await Promise.all(params.dividends.map((event) => computeDividendLine(event, params.settings)));

  const rsuVestings: RsuTaxLine[] = [];
  const rsuWithholdings: RsuTaxLine[] = [];
  if (params.rsuVestings.length > 0) {
    warnings.push('RSU Vesting знайдено в XML, але в звіті ця категорія вимкнена за замовчуванням.');
    await Promise.all(params.rsuVestings.map((event) => computeRsuLine(event)));
  }
  if (params.rsuWithholdings.length > 0) {
    warnings.push('RSU Withholding знайдено в XML, але ці рядки не віднімаються з оподатковуваного доходу.');
    await Promise.all(params.rsuWithholdings.map((event) => computeRsuLine(event)));
  }
  if (params.corporateActions.length > 0) {
    warnings.push('Corporate actions знайдено в XML, але вони приховані з інтерфейсу та не впливають на підсумки.');
  }

  const fxRatesMap = new Map<string, FxRateRecord>();
  for (const rate of saleResults.flatMap((item) => item.rates)) {
    fxRatesMap.set(`${rate.currency}|${rate.date}|${rate.requestedDate}`, rate);
  }
  for (const rate of dividendResults.map((item) => item.rate)) {
    fxRatesMap.set(`${rate.currency}|${rate.date}|${rate.requestedDate}`, rate);
  }

  const dividends = dividendResults.map((item) => item.line);

  return {
    sales,
    rsuVestings,
    rsuWithholdings,
    dividends,
    corporateActions: [],
    fxRates: Array.from(fxRatesMap.values()).sort((a, b) => a.requestedDate.localeCompare(b.requestedDate)),
    warnings,
    summary: summarize(sales, rsuVestings, rsuWithholdings, dividends, params.settings),
  };
}
