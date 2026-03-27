import type { DividendTaxLine, SaleTaxLine } from '../types';
import { buildDividendsTableSection, buildSalesTableSection } from '../lib/tableView';

interface SalesTableProps {
  lines: SaleTaxLine[];
}

export function SalesTable({ lines }: SalesTableProps) {
  const section = buildSalesTableSection(lines);

  return (
    <section className="panel">
      <h2>{section.title}</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              {section.headers.map((header) => (
                <th key={header}>{header}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {section.rows.map((row, rowIndex) => (
              <tr key={`${row[0]}-${row[1]}-${rowIndex}`}>
                {row.map((cell, cellIndex) => (
                  <td key={`${cellIndex}-${section.headers[cellIndex]}`}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

interface DividendsTableProps {
  lines: DividendTaxLine[];
}

export function DividendsTable({ lines }: DividendsTableProps) {
  const section = buildDividendsTableSection(lines);

  return (
    <section className="panel">
      <h2>{section.title}</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              {section.headers.map((header) => (
                <th key={header}>{header}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {section.rows.map((row, rowIndex) => (
              <tr key={`${row[0]}-${row[1]}-${rowIndex}`}>
                {row.map((cell, cellIndex) => (
                  <td key={`${cellIndex}-${section.headers[cellIndex]}`}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
