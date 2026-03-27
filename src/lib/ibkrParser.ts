import type {
  ParsedIbkrReport,
  RawCashTransaction,
  RawCorporateAction,
  RawLot,
  RawStockGrantActivity,
} from '../types';
import { parseIbkrDate, parseNumber } from './utils';

function attr(element: Element, name: string): string {
  return element.getAttribute(name) ?? '';
}

function parseLot(element: Element): RawLot {
  const quantity = Math.abs(parseNumber(attr(element, 'quantity')));
  const cost = Math.abs(parseNumber(attr(element, 'cost')));
  const fifoPnlRealized = parseNumber(attr(element, 'fifoPnlRealized'));
  const rawProceeds = parseNumber(attr(element, 'proceeds'));
  const proceeds = Math.abs(rawProceeds || cost + fifoPnlRealized);
  return {
    symbol: attr(element, 'symbol'),
    currency: attr(element, 'currency') || 'USD',
    assetCategory: attr(element, 'assetCategory'),
    subCategory: attr(element, 'subCategory'),
    tradeDate: parseIbkrDate(attr(element, 'tradeDate')) ?? parseIbkrDate(attr(element, 'dateTime')) ?? '',
    openDateTime: parseIbkrDate(attr(element, 'openDateTime')),
    holdingPeriodDateTime: parseIbkrDate(attr(element, 'holdingPeriodDateTime')),
    quantity,
    tradePrice: parseNumber(attr(element, 'tradePrice')),
    proceeds,
    cost,
    fifoPnlRealized,
    buySell: attr(element, 'buySell'),
    openCloseIndicator: attr(element, 'openCloseIndicator'),
    notes: attr(element, 'notes'),
    transactionID: attr(element, 'transactionID'),
    ibCommission: Math.abs(parseNumber(attr(element, 'ibCommission'))),
    description: attr(element, 'description'),
  };
}

function parseCorporateAction(element: Element): RawCorporateAction {
  return {
    symbol: attr(element, 'symbol'),
    currency: attr(element, 'currency') || 'USD',
    reportDate: parseIbkrDate(attr(element, 'reportDate')) ?? parseIbkrDate(attr(element, 'dateTime')) ?? '',
    dateTime: parseIbkrDate(attr(element, 'dateTime')),
    actionDescription: attr(element, 'actionDescription') || attr(element, 'description'),
    quantity: parseNumber(attr(element, 'quantity')),
    value: parseNumber(attr(element, 'value')),
    proceeds: parseNumber(attr(element, 'proceeds')),
    transactionID: attr(element, 'transactionID'),
    type: attr(element, 'type'),
  };
}

function parseStockGrant(element: Element): RawStockGrantActivity {
  return {
    symbol: attr(element, 'symbol'),
    currency: attr(element, 'currency') || 'USD',
    reportDate: parseIbkrDate(attr(element, 'reportDate')) ?? '',
    awardDate: parseIbkrDate(attr(element, 'awardDate')),
    vestingDate: parseIbkrDate(attr(element, 'vestingDate')),
    activityDescription: attr(element, 'activityDescription'),
    quantity: parseNumber(attr(element, 'quantity')),
    price: parseNumber(attr(element, 'price')),
    value: parseNumber(attr(element, 'value')),
  };
}

function parseCashTransaction(element: Element): RawCashTransaction {
  return {
    symbol: attr(element, 'symbol'),
    currency: attr(element, 'currency') || 'USD',
    reportDate: parseIbkrDate(attr(element, 'reportDate')) ?? parseIbkrDate(attr(element, 'dateTime')) ?? '',
    settleDate: parseIbkrDate(attr(element, 'settleDate')) ?? parseIbkrDate(attr(element, 'dateTime')),
    description: attr(element, 'description'),
    type: attr(element, 'type'),
    amount: parseNumber(attr(element, 'amount')),
    transactionID: attr(element, 'transactionID'),
    code: attr(element, 'code'),
  };
}

export function parseIbkrXml(xmlText: string): ParsedIbkrReport {
  const parser = new DOMParser();
  const xml = parser.parseFromString(xmlText, 'application/xml');
  const parseErrors = xml.getElementsByTagName('parsererror');

  if (parseErrors.length > 0) {
    throw new Error('Не вдалося розпарсити XML. Перевір файл IBKR Flex Query.');
  }

  const warnings: string[] = [];

  const lots = Array.from(xml.querySelectorAll('Trades > Lot')).map(parseLot);
  const corporateActions = Array.from(xml.querySelectorAll('CorporateActions > CorporateAction')).map(parseCorporateAction);
  const stockGrantActivities = Array.from(xml.querySelectorAll('StockGrantActivities > StockGrantActivity')).map(parseStockGrant);
  const cashTransactions = Array.from(xml.querySelectorAll('CashTransactions > CashTransaction')).map(parseCashTransaction);

  if (lots.length === 0) warnings.push('У файлі не знайдено секцію Trades > Lot.');
  if (stockGrantActivities.length === 0) warnings.push('У файлі не знайдено StockGrantActivities.');
  if (corporateActions.length === 0) warnings.push('У файлі не знайдено CorporateActions.');
  if (cashTransactions.length === 0) warnings.push('У файлі не знайдено CashTransactions.');

  return {
    lots,
    corporateActions,
    stockGrantActivities,
    cashTransactions,
    warnings,
  };
}
