import type {
  CorporateActionEvent,
  DividendEvent,
  ParsedIbkrReport,
  RsuVestingEvent,
  RsuWithholdingEvent,
  SaleEvent,
} from '../types';

export interface DomainEvents {
  saleEvents: SaleEvent[];
  rsuVestings: RsuVestingEvent[];
  rsuWithholdings: RsuWithholdingEvent[];
  dividends: DividendEvent[];
  corporateActions: CorporateActionEvent[];
  warnings: string[];
}

function normalizeText(value: string | undefined): string {
  return (value ?? '').trim().toLowerCase();
}

function isPaymentInLieuTransaction(type: string, description: string): boolean {
  const text = `${normalizeText(type)} ${normalizeText(description)}`;
  return text.includes('payment in lieu');
}

function isDividendTransaction(type: string, description: string): boolean {
  const text = `${normalizeText(type)} ${normalizeText(description)}`;
  return text.includes('dividend') && !text.includes('withholding') && !isPaymentInLieuTransaction(type, description);
}

function isDividendTaxTransaction(type: string, description: string): boolean {
  const text = `${normalizeText(type)} ${normalizeText(description)}`;
  return (text.includes('withholding tax') || (text.includes('dividend') && text.includes('tax'))) && !isPaymentInLieuTransaction(type, description);
}

function makeDividendKey(symbol: string, currency: string, reportDate: string): string {
  return `${symbol}|${currency}|${reportDate}`;
}

export function mapToDomainEvents(parsed: ParsedIbkrReport): DomainEvents {
  const warnings: string[] = [...parsed.warnings];

  const saleEvents = parsed.lots
    .filter((lot) => lot.buySell.toUpperCase() === 'SELL' && lot.openCloseIndicator.toUpperCase() === 'C')
    .map<SaleEvent>((lot, index) => ({
      kind: 'sale',
      id: lot.transactionID || `${lot.symbol}-${lot.tradeDate}-${index}`,
      symbol: lot.symbol,
      currency: lot.currency,
      assetCategory: lot.assetCategory,
      subCategory: lot.subCategory,
      saleDate: lot.tradeDate,
      acquisitionDate: lot.openDateTime || lot.holdingPeriodDateTime,
      quantity: lot.quantity,
      unitPrice: lot.tradePrice,
      proceeds: lot.proceeds,
      cost: lot.cost,
      realizedPnl: lot.fifoPnlRealized,
      commission: lot.ibCommission || 0,
      holdingType: lot.notes,
      description: lot.description,
    }));

  const rsuVestings = parsed.stockGrantActivities
    .filter((activity) => activity.activityDescription === 'Stock Award Vesting')
    .map<RsuVestingEvent>((activity, index) => ({
      kind: 'rsu-vesting',
      id: `vesting-${activity.symbol}-${activity.reportDate}-${index}`,
      symbol: activity.symbol,
      currency: activity.currency,
      reportDate: activity.reportDate,
      awardDate: activity.awardDate,
      vestingDate: activity.vestingDate,
      quantity: activity.quantity,
      price: activity.price,
      value: activity.value,
    }));

  const rsuWithholdings = parsed.stockGrantActivities
    .filter((activity) => activity.activityDescription === 'Stock Award Withholding')
    .map<RsuWithholdingEvent>((activity, index) => ({
      kind: 'rsu-withholding',
      id: `withholding-${activity.symbol}-${activity.reportDate}-${index}`,
      symbol: activity.symbol,
      currency: activity.currency,
      reportDate: activity.reportDate,
      awardDate: activity.awardDate,
      vestingDate: activity.vestingDate,
      quantity: Math.abs(activity.quantity),
      price: activity.price,
      value: Math.abs(activity.value),
    }));

  const corporateActions = parsed.corporateActions.map<CorporateActionEvent>((action, index) => ({
    kind: 'corporate-action',
    id: action.transactionID || `corp-${action.symbol}-${action.reportDate}-${index}`,
    symbol: action.symbol,
    currency: action.currency,
    reportDate: action.reportDate,
    description: action.actionDescription,
    quantity: action.quantity,
    value: action.value,
    proceeds: action.proceeds,
    type: action.type,
  }));

  const dividendTaxes = new Map<string, number>();
  parsed.cashTransactions
    .filter((transaction) => isDividendTaxTransaction(transaction.type, transaction.description))
    .forEach((transaction) => {
      const key = makeDividendKey(transaction.symbol, transaction.currency, transaction.reportDate);
      dividendTaxes.set(key, (dividendTaxes.get(key) ?? 0) + Math.abs(transaction.amount));
    });

  const dividends = parsed.cashTransactions
    .filter((transaction) => isDividendTransaction(transaction.type, transaction.description))
    .map<DividendEvent>((transaction, index) => {
      const key = makeDividendKey(transaction.symbol, transaction.currency, transaction.reportDate);
      return {
        kind: 'dividend',
        id: transaction.transactionID || `dividend-${transaction.symbol}-${transaction.reportDate}-${index}`,
        symbol: transaction.symbol,
        currency: transaction.currency,
        reportDate: transaction.reportDate,
        settleDate: transaction.settleDate,
        description: transaction.description,
        grossAmount: Math.abs(transaction.amount),
        taxAmount: dividendTaxes.get(key) ?? 0,
      };
    });

  parsed.lots.forEach((lot) => {
    const computedPnl = lot.proceeds - lot.cost;
    const delta = Math.abs(computedPnl - lot.fifoPnlRealized);
    if (delta > 0.02) {
      warnings.push(
        `Розбіжність PnL у лоті ${lot.symbol} ${lot.tradeDate}: IBKR fifoPnlRealized=${lot.fifoPnlRealized}, computed=${computedPnl.toFixed(2)}.`,
      );
    }
  });

  return {
    saleEvents,
    rsuVestings,
    rsuWithholdings,
    dividends,
    corporateActions,
    warnings,
  };
}
