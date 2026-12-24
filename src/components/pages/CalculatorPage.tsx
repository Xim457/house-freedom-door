import { useState } from 'react';
import { BookmarkPlus, Check } from 'lucide-react';
import { CalculatorInputs, MortgageResult, SavedScenario } from '../../types';
import { formatCurrency, formatWan } from '../../utils/mortgage';

interface CalculatorPageProps {
  inputs: CalculatorInputs;
  mortgage: MortgageResult;
  scenarios: SavedScenario[];
  onUpdateInput: (key: keyof CalculatorInputs, value: number) => void;
  onSaveScenario: (label: string, replaceId?: string) => void;
  onGoToCompare: () => void;
}

const TOTAL_ARC = 282.74;

export function CalculatorPage({
  inputs,
  mortgage,
  scenarios,
  onUpdateInput,
  onSaveScenario,
  onGoToCompare,
}: CalculatorPageProps) {
  const [showSaveForm, setShowSaveForm] = useState(false);
  const [scenarioName, setScenarioName] = useState('');
  const [replaceId, setReplaceId] = useState<string>('');
  const [justSaved, setJustSaved] = useState(false);

  const offset = TOTAL_ARC * (1 - mortgage.stressScore / 100);

  const stressColor =
    mortgage.stressScore <= 35
      ? '#1F6F54'
      : mortgage.stressScore <= 60
        ? '#A65E00'
        : '#A43B2C';

  const stressBadgeClass =
    mortgage.stressScore <= 35
      ? 'bg-[#D3F2E5] text-[#0B3D2C]'
      : mortgage.stressScore <= 60
        ? 'bg-[#FFE8C7] text-[#573000]'
        : 'bg-[#FFDAD4] text-[#640C04]';

  const stressBadgeText =
    mortgage.stressScore <= 35
      ? '低壓力・舒適區間'
      : mortgage.stressScore <= 60
        ? '中等壓力・尚可負擔'
        : '高壓力・建議調整條件';

  const moiClass =
    mortgage.moiTier.tone === 'success'
      ? 'text-[#1F6F54]'
      : mortgage.moiTier.tone === 'warning'
        ? 'text-[#A65E00]'
        : 'text-[#A43B2C]';

  const handleOpenSave = () => {
    const defaultLabel = `${String.fromCharCode(65 + Math.min(2, scenarios.length))} ${inputs.price}萬・${inputs.years}年`;
    setScenarioName(defaultLabel);
    setReplaceId(scenarios.length >= 3 ? scenarios[scenarios.length - 1].id : '');
    setShowSaveForm(true);
  };

  const handleConfirmSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveScenario(scenarioName, scenarios.length >= 3 ? replaceId || scenarios[2].id : undefined);
    setShowSaveForm(false);
    setJustSaved(true);
    window.setTimeout(() => setJustSaved(false), 2600);
  };

  const renderNumberField = (
    id: string,
    label: string,
    fieldKey: keyof CalculatorInputs,
    step = 1
  ) => (
    <label htmlFor={id} className="flex flex-col gap-1">
      <span className="text-[12px] font-bold text-[#1C1C1A]">{label}</span>
      <input
        id={id}
        type="number"
        step={step}
        inputMode={step < 1 ? 'decimal' : 'numeric'}
        value={Number.isFinite(inputs[fieldKey]) ? inputs[fieldKey] : ''}
        onChange={(e) => {
          const val = e.target.value === '' ? 0 : Number(e.target.value);
          onUpdateInput(fieldKey, val);
        }}
        className="w-full rounded-md bg-[#F6F3EF] border border-[#C4C6CF]/70 px-3 py-2.5 font-mono text-[14px] text-[#1C1C1A] tabular-nums focus:bg-white focus:border-[#022448] focus:ring-1 focus:ring-[#022448] focus:outline-none transition-colors"
      />
    </label>
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6 items-start">
      {/* Left column on desktop: Stress Index Gauge + 4 KPIs + MOI bar */}
      <div className="md:col-span-5 flex flex-col gap-4">
        {/* Stress Index Gauge Card */}
        <article className="bg-white rounded-xl p-4 md:p-5 border border-[#C4C6CF]/40 shadow-sm flex flex-col items-center gap-2.5">
          <div className="w-full flex items-center justify-between gap-2">
            <h1 className="font-headline text-[16px] font-bold text-[#1C1C1A]">購屋壓力指數</h1>
            <span className={`text-[12px] font-bold px-2.5 py-0.5 rounded-full whitespace-nowrap ${stressBadgeClass}`}>
              {stressBadgeText}
            </span>
          </div>

          <div className="relative w-56 h-32 flex flex-col items-center justify-end mt-1">
            <svg viewBox="0 0 220 120" className="w-full h-full overflow-visible" role="img" aria-label={`購屋壓力指數 ${mortgage.stressScore} 分，滿分 100`}>
              <path
                d="M 20 105 A 90 90 0 0 1 200 105"
                fill="none"
                stroke="#E5E2DE"
                strokeWidth="16"
                strokeLinecap="round"
              />
              <path
                d="M 20 105 A 90 90 0 0 1 200 105"
                fill="none"
                stroke={stressColor}
                strokeWidth="16"
                strokeLinecap="round"
                strokeDasharray={TOTAL_ARC}
                strokeDashoffset={offset.toFixed(1)}
                style={{ transition: 'stroke-dashoffset 240ms cubic-bezier(0.2, 0, 0, 1), stroke 200ms ease-out' }}
              />
            </svg>
            <div className="absolute bottom-1 flex items-baseline gap-1">
              <span className="font-display text-[36px] leading-none font-bold text-[#022448] tabular-nums">
                {mortgage.stressScore}
              </span>
              <span className="text-[12px] text-[#43474E]">/ 100</span>
            </div>
          </div>

          <p className="text-[13px] text-[#43474E] text-center leading-relaxed max-w-xs">
            {mortgage.moiTier.summary}
          </p>

          {/* 內政部房貸負擔率分級尺規 */}
          <div className="w-full pt-2 mt-1 border-t border-[#C4C6CF]/30">
            <div className="flex items-center justify-between text-[12px] mb-1.5">
              <span className="text-[#43474E]">內政部房貸負擔率分級</span>
              <span className={`font-bold ${moiClass}`}>{mortgage.moiTier.label}（{mortgage.moiTier.rangeText}）</span>
            </div>
            <div className="grid grid-cols-4 gap-1 text-center text-[11px]">
              {[
                { key: 'affordable', text: '≤30% 合理', activeBg: 'bg-[#D3F2E5] text-[#0B3D2C] font-bold' },
                { key: 'slightly_low', text: '30–40% 略低', activeBg: 'bg-[#FFE8C7] text-[#573000] font-bold' },
                { key: 'low', text: '40–50% 偏低', activeBg: 'bg-[#FFEDEA] text-[#A43B2C] font-bold' },
                { key: 'very_low', text: '>50% 過低', activeBg: 'bg-[#FFDAD4] text-[#640C04] font-bold' },
              ].map((tier) => (
                <div
                  key={tier.key}
                  className={`py-1 rounded-md transition-colors ${
                    mortgage.moiTier.key === tier.key
                      ? tier.activeBg
                      : 'bg-[#F0EDE9] text-[#43474E]'
                  }`}
                >
                  {tier.text}
                </div>
              ))}
            </div>
          </div>
        </article>

        {/* 4 KPI Cards Grid */}
        <section aria-label="關鍵試算指標" className="grid grid-cols-2 gap-3 items-stretch">
          <article className="bg-white rounded-xl p-3.5 border border-[#C4C6CF]/40 shadow-sm flex flex-col justify-between gap-1">
            <span className="text-[12px] font-bold text-[#43474E]">每月房貸支出</span>
            <span className="font-headline text-[18px] font-bold text-[#022448] tabular-nums">
              {formatCurrency(mortgage.monthlyPayment)}
            </span>
            <span className="text-[12px] text-[#43474E] tabular-nums">
              {mortgage.graceYearsActual > 0
                ? `寬限期月繳 ${formatCurrency(mortgage.graceMonthlyPayment)}`
                : '本息平均攤還'}
            </span>
          </article>

          <article className="bg-white rounded-xl p-3.5 border border-[#C4C6CF]/40 shadow-sm flex flex-col justify-between gap-1">
            <span className="text-[12px] font-bold text-[#43474E]">房貸負擔率</span>
            <span className={`font-headline text-[18px] font-bold tabular-nums ${moiClass}`}>
              {mortgage.burdenRatio.toFixed(1)}%
            </span>
            <span className="text-[12px] text-[#43474E]">
              內政部評級：{mortgage.moiTier.label}
            </span>
          </article>

          <article className="bg-white rounded-xl p-3.5 border border-[#C4C6CF]/40 shadow-sm flex flex-col justify-between gap-1">
            <span className="text-[12px] font-bold text-[#43474E]">每月可用結餘</span>
            <span
              className={`font-headline text-[18px] font-bold tabular-nums ${
                mortgage.moneyLeft >= 0 ? 'text-[#1F6F54]' : 'text-[#A43B2C]'
              }`}
            >
              {formatCurrency(mortgage.moneyLeft)}
            </span>
            <span className="text-[12px] text-[#43474E]">扣房貸與生活費後</span>
          </article>

          <article className="bg-white rounded-xl p-3.5 border border-[#C4C6CF]/40 shadow-sm flex flex-col justify-between gap-1">
            <span className="text-[12px] font-bold text-[#43474E]">最高可負擔總價</span>
            <span className="font-headline text-[18px] font-bold text-[#022448] tabular-nums">
              {formatWan(mortgage.maxPriceBy40Wan)}
            </span>
            <span className="text-[12px] text-[#43474E] tabular-nums">
              30% 合理線：{formatWan(mortgage.maxPriceBy30Wan)}
            </span>
          </article>
        </section>

        {mortgage.cashShortfallWan > 0 && (
          <div className="rounded-lg bg-[#FFE8C7] text-[#573000] px-3.5 py-2.5 text-[13px] leading-relaxed">
            頭期款尚缺 <span className="font-mono font-bold tabular-nums">{formatWan(mortgage.cashShortfallWan)}</span>（現有存款加家人支持共 {formatWan(inputs.savings + inputs.support)}），建議預留約 {formatWan(mortgage.closingCostEstWan)} 規費裝潢金。
          </div>
        )}
      </div>

      {/* Right column on desktop: Inputs + Save Scenario */}
      <div className="md:col-span-7 flex flex-col gap-4">
        {/* Group 1: Income & Savings */}
        <article className="bg-white rounded-xl p-4 md:p-5 border border-[#C4C6CF]/40 shadow-sm flex flex-col gap-3.5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-headline text-[16px] font-bold text-[#022448]">個人收支與自備款</h2>
            <span className="text-[12px] text-[#43474E]">即時連動試算</span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {renderNumberField('in-income', '月收入（元）', 'income', 1000)}
            {renderNumberField('in-living', '每月生活費（元）', 'living', 1000)}
            {renderNumberField('in-savings', '現有存款（萬元）', 'savings', 10)}
            {renderNumberField('in-support', '家人支持（萬元）', 'support', 10)}
          </div>
        </article>

        {/* Group 2: Home & Mortgage */}
        <article className="bg-white rounded-xl p-4 md:p-5 border border-[#C4C6CF]/40 shadow-sm flex flex-col gap-3.5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-headline text-[16px] font-bold text-[#022448]">目標房屋與貸款條件</h2>
            <span className="text-[12px] text-[#43474E]">本息平均攤還・總貸款 {formatWan(mortgage.loanAmountWan)}</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {renderNumberField('in-price', '房屋總價（萬元）', 'price', 10)}
            {renderNumberField('in-down', '頭期款（萬元）', 'downPayment', 10)}
            {renderNumberField('in-ratio', '貸款成數（%）', 'loanRatio', 1)}
            {renderNumberField('in-rate', '年利率（%）', 'rate', 0.01)}
            {renderNumberField('in-years', '貸款年限（年）', 'years', 1)}
            {renderNumberField('in-grace', '寬限期（年）', 'graceYears', 1)}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#C4C6CF]/30 text-[12px] text-[#43474E]">
            <span className="tabular-nums">總利息約 {formatWan(mortgage.totalInterestWan)} · 預估規費裝潢 {formatWan(mortgage.closingCostEstWan)}</span>
            <span className="tabular-nums">升息一碼（+0.25%）月增約 {formatCurrency(mortgage.rateHikeMonthlyDiff)}</span>
          </div>
        </article>

        {/* Save Action */}
        {!showSaveForm ? (
          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              onClick={handleOpenSave}
              className="flex-1 min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#022448] text-white font-bold text-[14px] hover:bg-[#1E3A5F] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#022448]"
            >
              {justSaved ? (
                <>
                  <Check className="w-[18px] h-[18px]" aria-hidden="true" />
                  <span>已儲存至「比較」方案</span>
                </>
              ) : (
                <>
                  <BookmarkPlus className="w-[18px] h-[18px]" aria-hidden="true" />
                  <span>儲存為比較方案</span>
                </>
              )}
            </button>

            {justSaved && (
              <button
                type="button"
                onClick={onGoToCompare}
                className="min-h-[46px] px-4 py-3 rounded-lg bg-[#EBF1FF] text-[#022448] font-bold text-[14px] hover:bg-[#dce6ff] transition-colors whitespace-nowrap"
              >
                前往比較
              </button>
            )}
          </div>
        ) : (
          <form
            onSubmit={handleConfirmSave}
            className="bg-white rounded-xl p-4 border border-[#022448]/30 shadow-sm flex flex-col gap-3"
          >
            <div className="flex flex-col gap-1">
              <label htmlFor="scenario-name" className="text-[12px] font-bold text-[#022448]">
                方案名稱
              </label>
              <input
                id="scenario-name"
                type="text"
                maxLength={14}
                value={scenarioName}
                onChange={(e) => setScenarioName(e.target.value)}
                placeholder="例如：B 新莊兩房"
                className="w-full rounded-md bg-[#F6F3EF] border border-[#C4C6CF]/70 px-3 py-2 text-[14px] text-[#1C1C1A] focus:bg-white focus:border-[#022448] focus:outline-none"
                autoFocus
              />
            </div>

            {scenarios.length >= 3 && (
              <div className="flex flex-col gap-1">
                <span className="text-[12px] text-[#43474E]">比較表最多 3 個方案，選擇要覆蓋的欄位：</span>
                <div className="grid grid-cols-3 gap-2">
                  {scenarios.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setReplaceId(s.id)}
                      className={`px-2 py-1.5 rounded-md text-[12px] font-bold truncate transition-colors ${
                        replaceId === s.id
                          ? 'bg-[#022448] text-white'
                          : 'bg-[#F0EDE9] text-[#43474E] hover:text-[#1C1C1A]'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowSaveForm(false)}
                className="px-4 py-2 rounded-md text-[13px] font-bold text-[#43474E] hover:bg-[#F0EDE9] transition-colors"
              >
                取消
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-md bg-[#022448] text-white text-[13px] font-bold hover:bg-[#1E3A5F] transition-colors"
              >
                確認儲存
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
