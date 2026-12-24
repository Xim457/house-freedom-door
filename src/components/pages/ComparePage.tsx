import { useState } from 'react';
import { RotateCcw, Trash2, Upload } from 'lucide-react';
import { CalculatorInputs, MortgageResult, SavedScenario } from '../../types';
import { calculateMortgage, formatWan, REGION_BENCHMARKS } from '../../utils/mortgage';

interface ComparePageProps {
  inputs: CalculatorInputs;
  mortgage: MortgageResult;
  scenarios: SavedScenario[];
  onLoadScenario: (scenario: SavedScenario) => void;
  onDeleteScenario: (id: string) => void;
  onResetScenarios: () => void;
}

export function ComparePage({
  inputs,
  mortgage,
  scenarios,
  onLoadScenario,
  onDeleteScenario,
  onResetScenarios,
}: ComparePageProps) {
  const [budgetBasis, setBudgetBasis] = useState<'40' | '30'>('40');
  const activeBudgetWan = budgetBasis === '40' ? mortgage.maxPriceBy40Wan : mortgage.maxPriceBy30Wan;

  const evaluated = scenarios.map((s) => ({
    scenario: s,
    result: calculateMortgage({
      ...inputs,
      price: s.price,
      downPayment: s.downPayment,
      loanRatio: s.loanRatio,
      rate: s.rate,
      years: s.years,
      graceYears: s.graceYears,
    }),
  }));

  const getScoreBadge = (score: number) => {
    if (score <= 35) return 'bg-[#D3F2E5] text-[#0B3D2C]';
    if (score <= 60) return 'bg-[#FFE8C7] text-[#573000]';
    return 'bg-[#FFDAD4] text-[#640C04]';
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-6 items-start">
      {/* Saved Scenarios Table Card */}
      <article className="lg:col-span-7 bg-white rounded-xl p-4 md:p-5 border border-[#C4C6CF]/40 shadow-sm flex flex-col gap-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="font-headline text-[16px] font-bold text-[#022448]">
              已儲存方案比較（{scenarios.length} / 3）
            </h1>
            <p className="text-[12px] text-[#43474E] mt-0.5">
              以目前月收 {inputs.income.toLocaleString('zh-TW')} 元並排檢視各方案壓力
            </p>
          </div>
          {scenarios.length < 3 && (
            <button
              type="button"
              onClick={onResetScenarios}
              className="inline-flex items-center gap-1 text-[12px] font-bold text-[#022448] px-2.5 py-1.5 rounded-md bg-[#EBF1FF] hover:bg-[#dce6ff] transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              載入預設
            </button>
          )}
        </div>

        {evaluated.length === 0 ? (
          <div className="rounded-lg bg-[#F6F3EF] p-6 text-center flex flex-col items-center gap-2">
            <p className="text-[14px] text-[#43474E]">目前尚未儲存任何方案，請到「試算」頁點擊儲存或載入預設範例。</p>
            <button
              type="button"
              onClick={onResetScenarios}
              className="px-4 py-2 rounded-md bg-[#022448] text-white text-[13px] font-bold"
            >
              載入預設 3 方案
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto -mx-1 px-1">
            <table className="w-full text-left border-collapse min-w-[320px]">
              <thead>
                <tr className="border-b border-[#C4C6CF]/60">
                  <th className="py-2 pr-2 text-[12px] font-bold text-[#43474E] whitespace-nowrap">項目</th>
                  {evaluated.map(({ scenario }, idx) => (
                    <th
                      key={scenario.id}
                      className={`py-2 px-1.5 text-[12px] font-bold text-right whitespace-nowrap ${
                        idx === 1 ? 'text-[#A43B2C]' : 'text-[#022448]'
                      }`}
                    >
                      {scenario.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#C4C6CF]/30 text-[13px]">
                <tr>
                  <td className="py-2.5 pr-2 text-[#43474E] whitespace-nowrap">房屋總價</td>
                  {evaluated.map(({ scenario }) => (
                    <td key={scenario.id} className="py-2.5 px-1.5 text-right font-mono tabular-nums font-bold text-[#1C1C1A] whitespace-nowrap">
                      {formatWan(scenario.price)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-2 text-[#43474E] whitespace-nowrap">自備頭期</td>
                  {evaluated.map(({ scenario, result }) => (
                    <td key={scenario.id} className="py-2.5 px-1.5 text-right font-mono tabular-nums text-[#1C1C1A] whitespace-nowrap">
                      {formatWan(result.downPaymentWan)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-2 text-[#43474E] whitespace-nowrap">年限／利率</td>
                  {evaluated.map(({ scenario }) => (
                    <td key={scenario.id} className="py-2.5 px-1.5 text-right font-mono tabular-nums text-[#1C1C1A] whitespace-nowrap">
                      {scenario.years}年/{scenario.rate}%
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-2 text-[#43474E] whitespace-nowrap">寬限期</td>
                  {evaluated.map(({ scenario }) => (
                    <td key={scenario.id} className="py-2.5 px-1.5 text-right font-mono tabular-nums text-[#1C1C1A] whitespace-nowrap">
                      {scenario.graceYears > 0 ? `${scenario.graceYears} 年` : '無'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-2 text-[#43474E] whitespace-nowrap">每月房貸</td>
                  {evaluated.map(({ scenario, result }, idx) => (
                    <td
                      key={scenario.id}
                      className={`py-2.5 px-1.5 text-right font-mono tabular-nums font-bold whitespace-nowrap ${
                        idx === 1 ? 'text-[#A43B2C]' : 'text-[#022448]'
                      }`}
                    >
                      ${result.monthlyPayment.toLocaleString('zh-TW')}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-2 text-[#43474E] whitespace-nowrap">負擔率</td>
                  {evaluated.map(({ scenario, result }) => (
                    <td
                      key={scenario.id}
                      className={`py-2.5 px-1.5 text-right font-mono tabular-nums whitespace-nowrap ${
                        result.burdenRatio <= 30
                          ? 'text-[#1F6F54]'
                          : result.burdenRatio <= 40
                            ? 'text-[#A65E00]'
                            : 'text-[#A43B2C]'
                      }`}
                    >
                      {result.burdenRatio.toFixed(1)}%
                      <span className="block text-[11px] font-sans text-[#43474E]">{result.moiTier.label}</span>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-2 text-[#43474E] whitespace-nowrap">壓力指數</td>
                  {evaluated.map(({ scenario, result }) => (
                    <td key={scenario.id} className="py-2.5 px-1.5 text-right font-mono tabular-nums whitespace-nowrap">
                      <span className={`px-2 py-0.5 rounded font-bold text-[12px] ${getScoreBadge(result.stressScore)}`}>
                        {result.stressScore} 分
                      </span>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-2 text-[#43474E] whitespace-nowrap">操作</td>
                  {evaluated.map(({ scenario }) => (
                    <td key={scenario.id} className="py-2.5 px-1.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onLoadScenario(scenario)}
                          title={`帶入「${scenario.label}」到試算頁`}
                          className="p-1.5 rounded-md bg-[#EBF1FF] text-[#022448] hover:bg-[#dce6ff] transition-colors"
                          aria-label={`帶入${scenario.label}`}
                        >
                          <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteScenario(scenario.id)}
                          title={`刪除「${scenario.label}」`}
                          className="p-1.5 rounded-md bg-[#F6F3EF] text-[#43474E] hover:text-[#A43B2C] hover:bg-[#FFEDEA] transition-colors"
                          aria-label={`刪除${scenario.label}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </article>

      {/* Region Table: How many 坪 the budget buys */}
      <article className="lg:col-span-5 bg-white rounded-xl p-4 md:p-5 border border-[#C4C6CF]/40 shadow-sm flex flex-col gap-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="font-headline text-[16px] font-bold text-[#022448]">你的預算在各縣市能買幾坪？</h2>
            <p className="text-[12px] text-[#43474E] mt-0.5">
              以{budgetBasis === '40' ? ' 40% 負擔上限' : '內政部 30% 合理線'}推算總價
            </p>
          </div>
          <span className="font-mono text-[13px] font-bold px-2.5 py-1 rounded-md bg-[#FFEDEA] text-[#A43B2C] tabular-nums whitespace-nowrap shrink-0">
            {formatWan(activeBudgetWan)}
          </span>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-[#F0EDE9]" role="group" aria-label="切換可負擔基準">
          <button
            type="button"
            onClick={() => setBudgetBasis('30')}
            className={`flex-1 py-1.5 px-3 text-[12px] font-bold rounded-md transition-colors whitespace-nowrap ${
              budgetBasis === '30' ? 'bg-white text-[#022448] shadow-sm' : 'text-[#43474E] hover:text-[#022448]'
            }`}
          >
            30% 合理負擔
          </button>
          <button
            type="button"
            onClick={() => setBudgetBasis('40')}
            className={`flex-1 py-1.5 px-3 text-[12px] font-bold rounded-md transition-colors whitespace-nowrap ${
              budgetBasis === '40' ? 'bg-white text-[#022448] shadow-sm' : 'text-[#43474E] hover:text-[#022448]'
            }`}
          >
            40% 實務上限
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#C4C6CF]/60">
                <th className="py-2 pr-2 text-[12px] font-bold text-[#43474E]">生活圈</th>
                <th className="py-2 px-2 text-[12px] font-bold text-[#43474E] text-right">單價</th>
                <th className="py-2 pl-2 text-[12px] font-bold text-[#022448] text-right">可買坪數</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#C4C6CF]/30 text-[13px]">
              {REGION_BENCHMARKS.map((region) => {
                const ping = activeBudgetWan / region.unitPriceWan;
                const pingClass =
                  ping >= 35 ? 'text-[#1F6F54]' : ping < 18 ? 'text-[#A43B2C]' : 'text-[#022448]';
                return (
                  <tr key={region.id}>
                    <td className="py-2.5 pr-2 text-[#1C1C1A] font-medium whitespace-nowrap">{region.name}</td>
                    <td className="py-2.5 px-2 text-right font-mono tabular-nums text-[#43474E] whitespace-nowrap">
                      {region.unitPriceWan} 萬/坪
                    </td>
                    <td className={`py-2.5 pl-2 text-right font-mono tabular-nums font-bold whitespace-nowrap ${pingClass}`}>
                      {ping.toFixed(1)} 坪
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </article>
    </div>
  );
}
