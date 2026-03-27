import type { TaxComputationResult } from '../types';
import { buildResultTableSections } from './tableView';
import { downloadTextFile, toCsv } from './utils';

export function exportResultJson(result: TaxComputationResult): void {
  downloadTextFile(
    'ibkr-tax-report.json',
    JSON.stringify(buildResultTableSections(result), null, 2),
    'application/json;charset=utf-8',
  );
}

export function exportSalesCsv(result: TaxComputationResult): void {
  const sections = buildResultTableSections(result);
  const rows = sections.flatMap((section, index) => {
    const sectionRows = [[section.title], section.headers, ...section.rows];
    return index < sections.length - 1 ? [...sectionRows, []] : sectionRows;
  });

  downloadTextFile('ibkr-podatkovi-ryadky.csv', toCsv(rows), 'text/csv;charset=utf-8');
}

export function exportSummaryTxt(result: TaxComputationResult): void {
  const text = buildResultTableSections(result)
    .map((section) => [section.title, section.headers.join('\t'), ...section.rows.map((row) => row.join('\t'))].join('\n'))
    .join('\n\n');

  downloadTextFile('ibkr-podatkovyi-pidsumok.txt', text, 'text/plain;charset=utf-8');
}
