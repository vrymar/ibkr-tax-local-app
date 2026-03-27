import type { DividendTaxLine, SaleTaxLine, TaxComputationResult } from '../types';
import { aggregateSaleLines } from './saleAggregation';
import { formatNumber } from './utils';

export interface TableSection {
  title: string;
  headers: string[];
  rows: string[][];
}

const SALES_TITLE = 'Продажі';
const DIVIDENDS_TITLE = 'Дивіденди';
const EMPTY_CELL = '-';

const SALES_HEADERS = [
  'Тікер',
  'Дата продажу',
  'Дата придбання',
  'Кількість',
  'Сума продажу, дол. США',
  'Сума придбання, дол. США',
  'Фінрезультат FIFO, дол. США',
  'Курс продажу',
  'Курс купівлі',
  'Дохід, грн',
  'Витрати, грн',
  'Прибуток, грн',
];

const DIVIDEND_HEADERS = [
  'Тікер',
  'Дата виплати',
  'Нараховано, дол. США',
  'Утриманий податок, дол. США',
  'Чиста сума, дол. США',
  'Курс НБУ',
  'Нараховано, грн',
];

function compareDatesDesc(left?: string, right?: string): number {
  const leftValue = left ?? '';
  const rightValue = right ?? '';
  return rightValue.localeCompare(leftValue);
}

function withRowCount(title: string, rowCount: number): string {
  return `${title} (${rowCount})`;
}

export function buildSalesTableSection(lines: SaleTaxLine[]): TableSection {
  const rows = aggregateSaleLines(lines)
    .sort((left, right) => compareDatesDesc(left.saleDate, right.saleDate))
    .map((line) => [
      line.symbol,
      line.saleDate,
      line.acquisitionDate || EMPTY_CELL,
      formatNumber(line.quantity, 2),
      formatNumber(line.proceeds),
      formatNumber(line.cost),
      formatNumber(line.realizedPnl),
      formatNumber(line.saleRate, 2),
      formatNumber(line.acquisitionRate, 2),
      formatNumber(line.incomeUah),
      formatNumber(line.expenseUah),
      formatNumber(line.profitUah),
    ]);

  return {
    title: withRowCount(SALES_TITLE, rows.length),
    headers: SALES_HEADERS,
    rows,
  };
}

export function buildDividendsTableSection(lines: DividendTaxLine[]): TableSection {
  const rows = [...lines]
    .sort((left, right) => compareDatesDesc(left.event.settleDate ?? left.event.reportDate, right.event.settleDate ?? right.event.reportDate))
    .map((line) => [
      line.event.symbol || EMPTY_CELL,
      line.event.settleDate ?? EMPTY_CELL,
      formatNumber(line.event.grossAmount),
      formatNumber(line.event.taxAmount),
      formatNumber(line.event.grossAmount - line.event.taxAmount),
      formatNumber(line.rate.rate, 2),
      formatNumber(line.grossAmountUah),
    ]);

  return {
    title: withRowCount(DIVIDENDS_TITLE, rows.length),
    headers: DIVIDEND_HEADERS,
    rows,
  };
}

export function buildResultTableSections(result: TaxComputationResult): TableSection[] {
  const sections = [buildSalesTableSection(result.sales)];

  if (result.dividends.length > 0) {
    sections.push(buildDividendsTableSection(result.dividends));
  }

  return sections;
}
