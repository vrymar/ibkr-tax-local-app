export function parseNumber(value: string | null | undefined): number {
  if (!value) return 0;
  const normalized = value.replace(/,/g, '').trim();
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function parseIbkrDate(value: string | null | undefined): string | undefined {
  if (!value) return undefined;
  const datePart = value.split(';')[0]?.trim();
  const slashMatch = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(datePart);
  if (slashMatch) {
    const [, dd, mm, yyyy] = slashMatch;
    return `${yyyy}-${mm}-${dd}`;
  }
  const dashMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(datePart);
  if (dashMatch) return datePart;
  return undefined;
}

export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function round6(value: number): number {
  return Math.round((value + Number.EPSILON) * 1_000_000) / 1_000_000;
}

export function formatNumber(value: number, digits = 2): string {
  return new Intl.NumberFormat('uk-UA', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}

export function uniq<T>(items: T[]): T[] {
  return Array.from(new Set(items));
}

export function toCsv(rows: Array<Array<string | number>>): string {
  return rows
    .map((row) =>
      row
        .map((cell) => {
          const text = String(cell ?? '');
          if (/[";,\n]/.test(text)) {
            return `"${text.replace(/"/g, '""')}"`;
          }
          return text;
        })
        .join(';'),
    )
    .join('\n');
}

export function downloadTextFile(fileName: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}
