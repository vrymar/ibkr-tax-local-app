import type { CurrencyCode, FxRateRecord } from '../types';

const storageKey = 'ibkr-tax-local-fx-cache-v1';

type CacheMap = Record<string, FxRateRecord>;

function loadCache(): CacheMap {
  try {
    const raw = localStorage.getItem(storageKey);
    return raw ? (JSON.parse(raw) as CacheMap) : {};
  } catch {
    return {};
  }
}

function saveCache(cache: CacheMap): void {
  localStorage.setItem(storageKey, JSON.stringify(cache));
}

function makeKey(currency: string, date: string): string {
  return `${currency.toUpperCase()}|${date}`;
}

async function fetchNbuRate(currency: CurrencyCode, date: string): Promise<number> {
  const upperCurrency = currency.toUpperCase();
  if (upperCurrency === 'UAH') return 1;
  const normalizedDate = date.replace(/-/g, '');
  const url = `https://bank.gov.ua/NBUStatService/v1/statdirectory/exchange?valcode=${encodeURIComponent(upperCurrency)}&date=${normalizedDate}&json`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`NBU API HTTP ${response.status} for ${upperCurrency} ${date}`);
  }
  const data = (await response.json()) as Array<{ rate?: number }>;
  const rate = data[0]?.rate;
  if (!rate || !Number.isFinite(rate)) {
    throw new Error(`NBU API returned empty rate for ${upperCurrency} ${date}`);
  }
  return rate;
}

export async function getFxRate(currency: CurrencyCode, date: string): Promise<FxRateRecord> {
  const upperCurrency = currency.toUpperCase();
  if (upperCurrency === 'UAH') {
    return {
      currency: upperCurrency,
      requestedDate: date,
      date,
      rate: 1,
      source: 'OVERRIDE',
    };
  }

  const cache = loadCache();
  const cacheKey = makeKey(upperCurrency, date);
  const cached = cache[cacheKey];
  if (cached) {
    return cached;
  }

  const rate = await fetchNbuRate(upperCurrency, date);
  const record: FxRateRecord = {
    currency: upperCurrency,
    requestedDate: date,
    date,
    rate,
    source: 'NBU',
  };
  cache[cacheKey] = record;
  saveCache(cache);
  return record;
}
