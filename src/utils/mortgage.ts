import {
  AmortizationYear,
  AppState,
  CalculatorInputs,
  MoiTier,
  MortgageResult,
  RegionBenchmark,
  RentVsBuyInputs,
  RentVsBuyPoint,
  RentVsBuyResult,
  SavedScenario,
  ScriptTone,
} from '../types';

export const STORAGE_KEY = 'freedom_door_state_v1';

export const REGION_BENCHMARKS: RegionBenchmark[] = [
  { id: 'taipei-zhongshan', name: '台北市 中山區', unitPriceWan: 98 },
  { id: 'newtaipei-banqiao', name: '新北市 板橋區', unitPriceWan: 66 },
  { id: 'hsinchu-east', name: '新竹市 東區', unitPriceWan: 58 },
  { id: 'taichung-xitun', name: '台中市 西屯區', unitPriceWan: 48 },
  { id: 'taoyuan-qingpu', name: '桃園市 青埔特區', unitPriceWan: 46 },
  { id: 'kaohsiung-zuoying', name: '高雄市 左營區', unitPriceWan: 38 },
  { id: 'newtaipei-tamsui', name: '新北市 淡水區', unitPriceWan: 34 },
];

export const DEFAULT_SCENARIOS: SavedScenario[] = [
  {
    id: 'scenario-a',
    label: 'A 板橋套房',
    price: 1180,
    downPayment: 236,
    loanRatio: 80,
    rate: 2.19,
    years: 30,
    graceYears: 0,
  },
  {
    id: 'scenario-b',
    label: 'B 新莊兩房',
    price: 1350,
    downPayment: 270,
    loanRatio: 80,
    rate: 2.19,
    years: 30,
    graceYears: 3,
  },
  {
    id: 'scenario-c',
    label: 'C 青埔三房',
    price: 1520,
    downPayment: 304,
    loanRatio: 80,
    rate: 1.78,
    years: 40,
    graceYears: 5,
  },
];

export const DEFAULT_STATE: AppState = {
  inputs: {
    income: 90000,
    living: 34000,
    savings: 220,
    support: 80,
    price: 1350,
    downPayment: 270,
    loanRatio: 80,
    rate: 2.19,
    years: 30,
    graceYears: 3,
  },
  scenarios: DEFAULT_SCENARIOS,
  family: {
    parentFund: 650,
    parentGift: 80,
    tone: 'warm',
    customScript: null,
  },
  rentVsBuy: {
    monthlyRent: 24000,
    rentGrowth: 2.0,
    homePrice: 1350,
    homeGrowth: 2.5,
    investReturn: 6.0,
  },
  reflection: {
    anxietyBefore: 8,
    anxietyAfter: 4,
    willingness: 'ready',
    draftNote: '',
    journal: [
      {
        id: 'seed-1',
        date: '初次試算範例',
        anxietyBefore: 8,
        anxietyAfter: 4,
        willingness: 'ready',
        stressScore: 46,
        note: '看清寬限期結束後的月付金後，決定先比較 30 年與 40 年方案。',
      },
    ],
  },
};

export function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

export function formatCurrency(amount: number): string {
  const rounded = Math.round(amount);
  const abs = Math.abs(rounded).toLocaleString('zh-TW');
  return rounded < 0 ? `-NT$ ${abs}` : `NT$ ${abs}`;
}

export function formatWan(wan: number, digits = 0): string {
  const fixed = digits > 0 ? Number(wan.toFixed(digits)) : Math.round(wan);
  return `${fixed.toLocaleString('zh-TW', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })} 萬`;
}

/**
 * 內政部房貸負擔率分級
 * ≤30% 可合理負擔、30–40% 略低、40–50% 偏低、>50% 過低
 */
export function getMoiTier(burdenRatio: number): MoiTier {
  if (burdenRatio <= 30) {
    return {
      key: 'affordable',
      label: '可合理負擔',
      fullLabel: '可合理負擔（≤30%）',
      rangeText: '≤ 30%',
      summary: '符合內政部合理負擔基準，房貸壓力輕盈，仍有充足空間累積緊急預備金。',
      tone: 'success',
    };
  }
  if (burdenRatio <= 40) {
    return {
      key: 'slightly_low',
      label: '略低',
      fullLabel: '負擔能力略低（30–40%）',
      rangeText: '30%–40%',
      summary: '屬於多數都會區常見購屋區間，建議留意寬限期後的現金流與生活預備金。',
      tone: 'warning',
    };
  }
  if (burdenRatio <= 50) {
    return {
      key: 'low',
      label: '偏低',
      fullLabel: '負擔能力偏低（40–50%）',
      rangeText: '40%–50%',
      summary: '房貸佔收入比例偏高，生活彈性受壓縮，可評估拉長貸款年限或調整總價帶。',
      tone: 'caution',
    };
  }
  return {
    key: 'very_low',
    label: '過低',
    fullLabel: '負擔能力過低（>50%）',
    rangeText: '> 50%',
    summary: '超過一半收入需用於房貸，財務風險偏高，強烈建議下修預算、提高頭期款或先租後買。',
    tone: 'danger',
  };
}

/**
 * 本息平均攤還月付金公式（不含寬限期，傳入實際攤還月數與月利率）
 */
export function calcMonthlyAmortization(principalYuan: number, monthlyRate: number, months: number): number {
  if (principalYuan <= 0 || months <= 0) return 0;
  if (monthlyRate <= 0) return principalYuan / months;
  const factor = Math.pow(1 + monthlyRate, months);
  return (principalYuan * monthlyRate * factor) / (factor - 1);
}

/**
 * 由月付金上限反推最高可貸本金
 */
export function calcMaxLoanFromMonthly(maxMonthlyYuan: number, monthlyRate: number, months: number): number {
  if (maxMonthlyYuan <= 0 || months <= 0) return 0;
  if (monthlyRate <= 0) return maxMonthlyYuan * months;
  const factor = Math.pow(1 + monthlyRate, months);
  return (maxMonthlyYuan * (factor - 1)) / (monthlyRate * factor);
}

export function calculateMortgage(inputs: CalculatorInputs): MortgageResult {
  const income = Math.max(1000, Number(inputs.income) || 0);
  const living = Math.max(0, Number(inputs.living) || 0);
  const savings = Math.max(0, Number(inputs.savings) || 0);
  const support = Math.max(0, Number(inputs.support) || 0);
  const price = Math.max(100, Number(inputs.price) || 0);
  const loanRatio = clamp(Number(inputs.loanRatio) || 0, 10, 90);
  const annualRate = clamp(Number(inputs.rate) || 0, 0, 15);
  const years = clamp(Math.round(Number(inputs.years) || 30), 5, 45);
  const graceYearsActual = clamp(Math.round(Number(inputs.graceYears) || 0), 0, Math.min(10, years - 1));

  const loanAmountWan = price * (loanRatio / 100);
  const downPaymentWan = Math.max(0, price - loanAmountWan);
  const loanAmountYuan = loanAmountWan * 10000;
  const monthlyRate = annualRate / 100 / 12;
  const repayMonths = (years - graceYearsActual) * 12;

  const graceMonthlyPayment = Math.round(loanAmountYuan * monthlyRate);
  const exactRepayMonthly = calcMonthlyAmortization(loanAmountYuan, monthlyRate, repayMonths);
  const monthlyPayment = Math.round(exactRepayMonthly);

  // 逐年攤還明細
  const schedule: AmortizationYear[] = [];
  let balance = loanAmountYuan;
  let totalInterestYuan = 0;

  for (let y = 1; y <= years; y++) {
    const isGrace = y <= graceYearsActual;
    let yearlyPrincipal = 0;
    let yearlyInterest = 0;

    for (let m = 1; m <= 12; m++) {
      if (balance <= 0.01) break;
      const interest = balance * monthlyRate;
      const payment = isGrace ? interest : Math.min(balance + interest, exactRepayMonthly);
      const principal = Math.max(0, payment - interest);
      yearlyInterest += interest;
      yearlyPrincipal += principal;
      balance = Math.max(0, balance - principal);
    }

    totalInterestYuan += yearlyInterest;
    schedule.push({
      year: y,
      isGrace,
      monthlyPayment: Math.round((yearlyPrincipal + yearlyInterest) / 12),
      monthlyPrincipal: Math.round(yearlyPrincipal / 12),
      monthlyInterest: Math.round(yearlyInterest / 12),
      yearlyPrincipal: Math.round(yearlyPrincipal),
      yearlyInterest: Math.round(yearlyInterest),
      remainingBalance: Math.round(balance),
    });
  }

  const burdenRatio = (monthlyPayment / income) * 100;
  const graceBurdenRatio = (graceMonthlyPayment / income) * 100;
  const moneyLeft = Math.round(income - living - monthlyPayment);

  // 最高可負擔總價：依 30%（內政部合理基準）與 40%（實務上限）推算
  const maxLoan30 = calcMaxLoanFromMonthly(income * 0.3, monthlyRate, repayMonths);
  const maxLoan40 = calcMaxLoanFromMonthly(income * 0.4, monthlyRate, repayMonths);
  const maxPriceBy30Wan = Math.round(maxLoan30 / 10000 / (loanRatio / 100));
  const maxPriceBy40Wan = Math.round(maxLoan40 / 10000 / (loanRatio / 100));
  const cashAvailableWan = savings + support;
  const downRatio = Math.max(0.1, (100 - loanRatio) / 100);
  const maxPriceByCashWan = Math.round(cashAvailableWan / downRatio);
  const recommendedMaxPriceWan = Math.min(maxPriceBy40Wan, maxPriceByCashWan > 0 ? maxPriceByCashWan : maxPriceBy40Wan);

  // 自備款缺口與隱形成本（約 6%）
  const cashShortfallWan = Math.max(0, Math.round(downPaymentWan - cashAvailableWan));
  const closingCostEstWan = Math.round(price * 0.06);

  // 升息一碼（+0.25%）每月增加金額
  const hikedMonthly = calcMonthlyAmortization(loanAmountYuan, (annualRate + 0.25) / 100 / 12, repayMonths);
  const rateHikeMonthlyDiff = Math.max(0, Math.round(hikedMonthly - exactRepayMonthly));

  // 財務壓力指數 0–100
  // 基礎：房貸負擔率權重（30%->30分, 40%->48分, 50%->68分, >65%->90分）
  let burdenComponent = 0;
  if (burdenRatio <= 30) {
    burdenComponent = burdenRatio * 1.0;
  } else if (burdenRatio <= 40) {
    burdenComponent = 30 + (burdenRatio - 30) * 1.8;
  } else if (burdenRatio <= 50) {
    burdenComponent = 48 + (burdenRatio - 40) * 2.0;
  } else {
    burdenComponent = 68 + Math.min(28, (burdenRatio - 50) * 1.4);
  }

  // 每月現金流餘裕調整
  let bufferAdj = 0;
  if (moneyLeft < 0) {
    bufferAdj = 18;
  } else if (moneyLeft < 10000) {
    bufferAdj = 10;
  } else if (moneyLeft < 20000) {
    bufferAdj = 3;
  } else if (moneyLeft >= 35000) {
    bufferAdj = -8;
  } else {
    bufferAdj = -4;
  }

  // 自備款準備度調整
  let cashAdj = 0;
  if (cashShortfallWan > 0) {
    cashAdj = Math.min(20, 6 + Math.round(cashShortfallWan / 15));
  } else if (cashAvailableWan < downPaymentWan + closingCostEstWan) {
    cashAdj = 5;
  }

  // 寬限期跳升風險提醒（輕微加權）
  const graceAdj = graceYearsActual > 0 && monthlyPayment - graceMonthlyPayment > 15000 ? 3 : 0;

  const stressScore = clamp(Math.round(burdenComponent + bufferAdj + cashAdj + graceAdj), 0, 100);

  return {
    loanAmountYuan,
    loanAmountWan: Math.round(loanAmountWan),
    downPaymentWan: Math.round(downPaymentWan),
    graceYearsActual,
    repayMonths,
    graceMonthlyPayment,
    monthlyPayment,
    totalInterestYuan: Math.round(totalInterestYuan),
    totalInterestWan: Math.round(totalInterestYuan / 10000),
    totalPaidYuan: Math.round(loanAmountYuan + totalInterestYuan),
    burdenRatio,
    graceBurdenRatio,
    moneyLeft,
    maxPriceBy30Wan,
    maxPriceBy40Wan,
    maxPriceByCashWan,
    recommendedMaxPriceWan,
    stressScore,
    moiTier: getMoiTier(burdenRatio),
    cashShortfallWan,
    closingCostEstWan,
    rateHikeMonthlyDiff,
    schedule,
  };
}

/**
 * 20 年租屋投資 vs 買房淨資產模擬（逐月複利與本息攤還）
 */
export function calculateRentVsBuy(
  rvb: RentVsBuyInputs,
  calcInputs: CalculatorInputs
): RentVsBuyResult {
  const homePriceWan = Math.max(100, Number(rvb.homePrice) || 1350);
  const homePriceYuan = homePriceWan * 10000;
  const loanRatio = clamp(Number(calcInputs.loanRatio) || 80, 10, 90);
  const downPaymentYuan = homePriceYuan * (1 - loanRatio / 100);
  const initialLoanYuan = homePriceYuan * (loanRatio / 100);

  const annualRate = clamp(Number(calcInputs.rate) || 2.19, 0, 15);
  const loanYears = clamp(Math.round(Number(calcInputs.years) || 30), 5, 45);
  const graceYears = clamp(Math.round(Number(calcInputs.graceYears) || 0), 0, Math.min(10, loanYears - 1));
  const monthlyMortgageRate = annualRate / 100 / 12;
  const repayMonths = (loanYears - graceYears) * 12;
  const postGracePayment = calcMonthlyAmortization(initialLoanYuan, monthlyMortgageRate, repayMonths);

  const startRent = Math.max(1000, Number(rvb.monthlyRent) || 24000);
  const rentGrowthAnnual = clamp(Number(rvb.rentGrowth) || 0, -5, 15) / 100;
  const homeGrowthAnnual = clamp(Number(rvb.homeGrowth) || 0, -10, 15) / 100;
  const investAnnual = clamp(Number(rvb.investReturn) || 0, -10, 20) / 100;

  const monthlyHomeGrowth = Math.pow(1 + homeGrowthAnnual, 1 / 12) - 1;
  const monthlyInvestGrowth = Math.pow(1 + investAnnual, 1 / 12) - 1;

  // 公平比較：買方持有期間每年約 0.4% 房屋稅／管理修繕成本；
  // 租方起始擁有與頭期款相等之資金投入 ETF，每月將「買方總支出 - 租金」的差額投入（若租金較高，差額則由買方投入副帳戶）。
  let houseValue = homePriceYuan;
  let remainingLoan = initialLoanYuan;
  let buyerSidePortfolio = 0;
  let renterPortfolio = downPaymentYuan;
  let cumulativeRent = 0;

  const points: RentVsBuyPoint[] = [
    {
      year: 0,
      buyNetWorthWan: Math.round(downPaymentYuan / 10000),
      rentNetWorthWan: Math.round(renterPortfolio / 10000),
      houseValueWan: Math.round(houseValue / 10000),
      remainingLoanWan: Math.round(remainingLoan / 10000),
      monthlyRent: Math.round(startRent),
      buyMonthlyOutflow: Math.round(
        (graceYears > 0 ? remainingLoan * monthlyMortgageRate : postGracePayment) +
          (homePriceYuan * 0.004) / 12
      ),
      cumulativeRentWan: 0,
    },
  ];

  let crossoverYear: number | null = null;
  let prevDiffSign = points[0].buyNetWorthWan - points[0].rentNetWorthWan;

  for (let year = 1; year <= 20; year++) {
    const currentRent = startRent * Math.pow(1 + rentGrowthAnnual, year - 1);
    let lastBuyOutflow = 0;

    for (let m = 1; m <= 12; m++) {
      const monthIdx = (year - 1) * 12 + m;
      houseValue *= 1 + monthlyHomeGrowth;

      const maintenance = (houseValue * 0.004) / 12;
      let mortgageOutflow = 0;
      if (monthIdx <= loanYears * 12 && remainingLoan > 0.01) {
        const interest = remainingLoan * monthlyMortgageRate;
        if (monthIdx <= graceYears * 12) {
          mortgageOutflow = interest;
        } else {
          mortgageOutflow = Math.min(remainingLoan + interest, postGracePayment);
          const principal = Math.max(0, mortgageOutflow - interest);
          remainingLoan = Math.max(0, remainingLoan - principal);
        }
      }

      const buyOutflow = mortgageOutflow + maintenance;
      lastBuyOutflow = buyOutflow;
      cumulativeRent += currentRent;

      renterPortfolio *= 1 + monthlyInvestGrowth;
      buyerSidePortfolio *= 1 + monthlyInvestGrowth;

      const cashDiff = buyOutflow - currentRent;
      if (cashDiff >= 0) {
        renterPortfolio += cashDiff;
      } else {
        buyerSidePortfolio += -cashDiff;
      }
    }

    const buyNet = Math.round((houseValue - remainingLoan + buyerSidePortfolio) / 10000);
    const rentNet = Math.round(renterPortfolio / 10000);

    const diffSign = buyNet - rentNet;
    if (crossoverYear === null && prevDiffSign < 0 && diffSign >= 0) {
      crossoverYear = year;
    }
    prevDiffSign = diffSign;

    points.push({
      year,
      buyNetWorthWan: buyNet,
      rentNetWorthWan: rentNet,
      houseValueWan: Math.round(houseValue / 10000),
      remainingLoanWan: Math.round(remainingLoan / 10000),
      monthlyRent: Math.round(currentRent),
      buyMonthlyOutflow: Math.round(lastBuyOutflow),
      cumulativeRentWan: Math.round(cumulativeRent / 10000),
    });
  }

  return {
    points,
    crossoverYear,
    buy20Wan: points[20].buyNetWorthWan,
    rent20Wan: points[20].rentNetWorthWan,
    initialCashWan: Math.round(downPaymentYuan / 10000),
    buyMonthlyPayment: Math.round(postGracePayment),
  };
}

/**
 * 依實際試算與父母退休金數字自動產生家庭對話腳本
 */
export function generateFamilyScript(
  tone: ScriptTone,
  inputs: CalculatorInputs,
  result: MortgageResult,
  parentFund: number,
  parentGift: number
): string {
  const safeFund = Math.max(1, parentFund);
  const giftPct = ((parentGift / safeFund) * 100).toFixed(1);
  const remainPct = Math.max(0, 100 - (parentGift / safeFund) * 100).toFixed(1);
  const priceText = inputs.price.toLocaleString('zh-TW');
  const incomeWan = (inputs.income / 10000).toFixed(1).replace(/\.0$/, '');
  const paymentWan = (result.monthlyPayment / 10000).toFixed(1);
  const gapWan = Math.max(0, Math.round(result.downPaymentWan - inputs.savings));

  if (tone === 'warm') {
    const gapLine =
      gapWan > 0
        ? `如果以總價 ${priceText} 萬的房子來說，靠我自己現有存款 ${inputs.savings.toLocaleString('zh-TW')} 萬大概還差 ${gapWan.toLocaleString('zh-TW')} 萬`
        : `目前靠我自己現有存款已經足夠支應頭期款，只是加上預估約 ${result.closingCostEstWan.toLocaleString('zh-TW')} 萬的規費與裝潢，手邊現金會偏緊`;

    return `爸媽，我最近把自己的收支和房貸壓力都試算過一遍，想跟你們分享目前的想法。${gapLine}，而寬限期後每月房貸大約 ${formatCurrency(result.monthlyPayment)}（佔月收 ${result.burdenRatio.toFixed(1)}%）。${
      parentGift > 0
        ? `如果考量你們協助 ${parentGift.toLocaleString('zh-TW')} 萬，我也算過會保留你們約 ${remainPct}% 的退休準備金，我不希望因為我買房影響到你們的晚年生活。`
        : '我不希望動用到你們的退休金，所以想先聽聽你們的看法。'
    }這週末吃飯時，我們可以一起看看這份試算數字嗎？`;
  }

  if (tone === 'data') {
    return `爸媽，我整理了目前購屋的實際現金流數據想跟你們討論：\n・目標總價：${priceText} 萬（頭期款 ${result.downPaymentWan.toLocaleString('zh-TW')} 萬，貸款 ${result.loanAmountWan.toLocaleString('zh-TW')} 萬／${inputs.years} 年期／利率 ${inputs.rate}%）\n・收支現況：月收約 ${incomeWan} 萬、寬限期後月還款 ${formatCurrency(result.monthlyPayment)}（約 ${paymentWan} 萬／月），負擔率 ${result.burdenRatio.toFixed(1)}%（內政部基準：${result.moiTier.label}）\n・財務壓力指數：${result.stressScore} / 100 分，每月生活後結餘約 ${formatCurrency(result.moneyLeft)}\n・父母資助評估：若協助 ${parentGift.toLocaleString('zh-TW')} 萬，約佔退休準備金 ${giftPct}%，資助後仍保有 ${remainPct}%。\n我把數字攤開整理好了，想先確認你們的退休安全底線，我們再一起做決定。`;
  }

  return `爸媽，謝謝你們一直替我擔心買房的事！我最近仔細試算了總價 ${priceText} 萬的月付金（寬限期後約 ${formatCurrency(result.monthlyPayment)}，負擔率 ${result.burdenRatio.toFixed(1)}%），也跑過 20 年租屋與買房的淨資產比較。我目前決定先靠自己的節奏穩定存款與投資，現階段不用動用你們的退休準備金，請你們安心把這 ${parentFund.toLocaleString('zh-TW')} 萬留給自己旅遊和照顧健康。等我的現金流更充裕，我會再隨時跟你們報平安！`;
}

export function loadAppState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      inputs: { ...DEFAULT_STATE.inputs, ...(parsed.inputs ?? {}) },
      scenarios:
        Array.isArray(parsed.scenarios) && parsed.scenarios.length > 0
          ? parsed.scenarios.slice(0, 3)
          : DEFAULT_SCENARIOS,
      family: { ...DEFAULT_STATE.family, ...(parsed.family ?? {}) },
      rentVsBuy: { ...DEFAULT_STATE.rentVsBuy, ...(parsed.rentVsBuy ?? {}) },
      reflection: {
        ...DEFAULT_STATE.reflection,
        ...(parsed.reflection ?? {}),
        journal: Array.isArray(parsed.reflection?.journal)
          ? parsed.reflection!.journal
          : DEFAULT_STATE.reflection.journal,
      },
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function saveAppState(state: AppState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // 忽略隱私模式或空間不足錯誤
  }
}
