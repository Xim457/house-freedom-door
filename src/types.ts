export type TabId = 'calculator' | 'unzip' | 'compare' | 'family' | 'rent-vs-buy' | 'me';

export interface CalculatorInputs {
  income: number; // 月收入（元）
  living: number; // 每月生活費（元）
  savings: number; // 現有存款（萬元）
  support: number; // 家人支持（萬元）
  price: number; // 房屋總價（萬元）
  downPayment: number; // 頭期款（萬元）
  loanRatio: number; // 貸款成數（%）
  rate: number; // 年利率（%）
  years: number; // 貸款年限（年）
  graceYears: number; // 寬限期（年）
}

export interface SavedScenario {
  id: string;
  label: string; // e.g., 'A 板橋套房'
  price: number; // 萬元
  downPayment: number; // 萬元
  loanRatio: number; // %
  rate: number; // %
  years: number; // 年
  graceYears: number; // 年
}

export type ScriptTone = 'warm' | 'data' | 'decline';

export interface FamilyState {
  parentFund: number; // 父母退休準備金（萬元）
  parentGift: number; // 預計資助（萬元）
  tone: ScriptTone;
  customScript: string | null; // null 代表依最新數字自動產生
}

export interface RentVsBuyInputs {
  monthlyRent: number; // 目前月租金（元）
  rentGrowth: number; // 租金年漲幅（%）
  homePrice: number; // 房屋總價（萬元）
  homeGrowth: number; // 房價年成長（%）
  investReturn: number; // 投資年報酬率（%）
}

export type FamilyTalkWillingness = 'ready' | 'prepare' | 'solo';

export interface JournalEntry {
  id: string;
  date: string; // YYYY-MM-DD HH:mm
  anxietyBefore: number;
  anxietyAfter: number;
  willingness: FamilyTalkWillingness;
  stressScore: number;
  note: string;
}

export interface ReflectionState {
  anxietyBefore: number; // 1-10
  anxietyAfter: number; // 1-10
  willingness: FamilyTalkWillingness;
  draftNote: string;
  journal: JournalEntry[];
}

export interface AppState {
  inputs: CalculatorInputs;
  scenarios: SavedScenario[];
  family: FamilyState;
  rentVsBuy: RentVsBuyInputs;
  reflection: ReflectionState;
}

export type MoiTierKey = 'affordable' | 'slightly_low' | 'low' | 'very_low';

export interface MoiTier {
  key: MoiTierKey;
  label: string; // 可合理負擔 | 略低 | 偏低 | 過低
  fullLabel: string; // 內政部分級完整說明
  rangeText: string; // ≤30% | 30–40% | 40–50% | >50%
  summary: string;
  tone: 'success' | 'warning' | 'caution' | 'danger';
}

export interface AmortizationYear {
  year: number;
  isGrace: boolean;
  monthlyPayment: number;
  monthlyPrincipal: number;
  monthlyInterest: number;
  yearlyPrincipal: number;
  yearlyInterest: number;
  remainingBalance: number;
}

export interface MortgageResult {
  loanAmountYuan: number;
  loanAmountWan: number;
  downPaymentWan: number;
  graceYearsActual: number;
  repayMonths: number;
  graceMonthlyPayment: number;
  monthlyPayment: number; // 寬限期後本息平均攤還月付金
  totalInterestYuan: number;
  totalInterestWan: number;
  totalPaidYuan: number;
  burdenRatio: number; // 寬限期後房貸負擔率（%）
  graceBurdenRatio: number; // 寬限期內房貸負擔率（%）
  moneyLeft: number; // 每月可用結餘（元）
  maxPriceBy30Wan: number; // 依內政部 30% 可合理負擔推算
  maxPriceBy40Wan: number; // 依 40% 負擔上限推算
  maxPriceByCashWan: number; // 依現有自備款推算
  recommendedMaxPriceWan: number; // 綜合可負擔總價上限
  stressScore: number; // 0-100
  moiTier: MoiTier;
  cashShortfallWan: number; // 頭期款缺口（萬元，>0 表示缺錢）
  closingCostEstWan: number; // 預估交易與裝潢隱形成本（約總價 6%）
  rateHikeMonthlyDiff: number; // 升息一碼（0.25%）每月增加金額
  schedule: AmortizationYear[];
}

export interface RentVsBuyPoint {
  year: number;
  buyNetWorthWan: number; // 買房淨資產（萬元）
  rentNetWorthWan: number; // 租屋＋投資淨資產（萬元）
  houseValueWan: number;
  remainingLoanWan: number;
  monthlyRent: number;
  buyMonthlyOutflow: number;
  cumulativeRentWan: number;
}

export interface RentVsBuyResult {
  points: RentVsBuyPoint[];
  crossoverYear: number | null; // 買房淨資產超過租屋投資的年份
  buy20Wan: number;
  rent20Wan: number;
  initialCashWan: number;
  buyMonthlyPayment: number;
}

export interface RegionBenchmark {
  id: string;
  name: string;
  unitPriceWan: number; // 萬元／坪
}
