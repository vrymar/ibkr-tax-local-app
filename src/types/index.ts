export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'CHF' | 'PLN' | 'CAD' | 'JPY' | string;

export interface UploadState {
  fileName: string;
  xmlText: string;
}

export interface RawLot {
  symbol: string;
  currency: CurrencyCode;
  assetCategory: string;
  subCategory: string;
  tradeDate: string;
  openDateTime?: string;
  holdingPeriodDateTime?: string;
  quantity: number;
  tradePrice: number;
  proceeds: number;
  cost: number;
  fifoPnlRealized: number;
  buySell: string;
  openCloseIndicator: string;
  notes?: string;
  transactionID?: string;
  ibCommission?: number;
  description?: string;
}

export interface RawCorporateAction {
  symbol: string;
  currency: CurrencyCode;
  reportDate: string;
  dateTime?: string;
  actionDescription: string;
  quantity: number;
  value: number;
  proceeds: number;
  transactionID?: string;
  type?: string;
}

export interface RawStockGrantActivity {
  symbol: string;
  currency: CurrencyCode;
  reportDate: string;
  awardDate?: string;
  vestingDate?: string;
  activityDescription: string;
  quantity: number;
  price: number;
  value: number;
}

export interface RawCashTransaction {
  symbol: string;
  currency: CurrencyCode;
  reportDate: string;
  settleDate?: string;
  description: string;
  type: string;
  amount: number;
  transactionID?: string;
  code?: string;
}

export interface ParsedIbkrReport {
  lots: RawLot[];
  corporateActions: RawCorporateAction[];
  stockGrantActivities: RawStockGrantActivity[];
  cashTransactions: RawCashTransaction[];
  warnings: string[];
}

export interface SaleEvent {
  kind: 'sale';
  id: string;
  symbol: string;
  currency: CurrencyCode;
  assetCategory: string;
  subCategory: string;
  saleDate: string;
  acquisitionDate?: string;
  quantity: number;
  unitPrice: number;
  proceeds: number;
  cost: number;
  realizedPnl: number;
  commission: number;
  holdingType?: string;
  description?: string;
}

export interface RsuVestingEvent {
  kind: 'rsu-vesting';
  id: string;
  symbol: string;
  currency: CurrencyCode;
  reportDate: string;
  awardDate?: string;
  vestingDate?: string;
  quantity: number;
  price: number;
  value: number;
}

export interface RsuWithholdingEvent {
  kind: 'rsu-withholding';
  id: string;
  symbol: string;
  currency: CurrencyCode;
  reportDate: string;
  awardDate?: string;
  vestingDate?: string;
  quantity: number;
  price: number;
  value: number;
}

export interface CorporateActionEvent {
  kind: 'corporate-action';
  id: string;
  symbol: string;
  currency: CurrencyCode;
  reportDate: string;
  description: string;
  quantity: number;
  value: number;
  proceeds: number;
  type?: string;
}

export interface DividendEvent {
  kind: 'dividend';
  id: string;
  symbol: string;
  currency: CurrencyCode;
  reportDate: string;
  settleDate?: string;
  description: string;
  grossAmount: number;
  taxAmount: number;
}

export type TaxDomainEvent = SaleEvent | RsuVestingEvent | RsuWithholdingEvent | CorporateActionEvent | DividendEvent;

export interface FxRateRecord {
  date: string;
  requestedDate: string;
  currency: CurrencyCode;
  rate: number;
  source: 'NBU' | 'OVERRIDE';
}

export interface UserSettings {
  pdfoRate: number;
  militaryRate: number;
  dividendPdfoRate: number;
}

export interface SaleTaxLine {
  event: SaleEvent;
  saleRate: FxRateRecord;
  acquisitionRate: FxRateRecord;
  incomeUah: number;
  expenseUah: number;
  profitUah: number;
}

export interface RsuTaxLine {
  event: RsuVestingEvent | RsuWithholdingEvent;
  rate: FxRateRecord;
  amountUah: number;
}

export interface DividendTaxLine {
  event: DividendEvent;
  rate: FxRateRecord;
  grossAmountUah: number;
  taxAmountUah: number;
  netAmountUah: number;
  pdfoUah: number;
  militaryUah: number;
}

export interface TaxSummary {
  totalSalesIncomeUah: number;
  totalSalesExpenseUah: number;
  totalSalesProfitUah: number;
  totalSalesTaxableBaseUah: number;
  totalSalesPdfoUah: number;
  totalSalesMilitaryUah: number;
  totalRsuIncomeUah: number;
  totalWithholdingUah: number;
  totalDividendIncomeUah: number;
  totalDividendTaxableBaseUah: number;
  totalDividendTaxUah: number;
  totalDividendNetUah: number;
  totalDividendPdfoUah: number;
  totalDividendMilitaryUah: number;
  totalOverallProfitUah: number;
  totalTaxableBaseUah: number;
  pdfoUah: number;
  militaryUah: number;
}

export interface TaxComputationResult {
  sales: SaleTaxLine[];
  rsuVestings: RsuTaxLine[];
  rsuWithholdings: RsuTaxLine[];
  dividends: DividendTaxLine[];
  corporateActions: CorporateActionEvent[];
  fxRates: FxRateRecord[];
  warnings: string[];
  summary: TaxSummary;
}
