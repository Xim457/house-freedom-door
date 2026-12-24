import { useMemo, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { CalculatorInputs, MortgageResult } from '../../types';
import { formatCurrency, formatWan } from '../../utils/mortgage';

interface UnzipPageProps {
  inputs: CalculatorInputs;
  mortgage: MortgageResult;
}

export function UnzipPage({ inputs, mortgage }: UnzipPageProps) {
  const safeIncome = Math.max(1, inputs.income);
  const mortgagePct = Math.min(100, Math.max(0, (mortgage.monthlyPayment / safeIncome) * 100));
  const livingPct = Math.min(100 - mortgagePct, Math.max(0, (inputs.living / safeIncome) * 100));
  const leftPct = Math.max(0, 100 - mortgagePct - livingPct);

  const mortgageYuanPer100 = Math.round(mortgagePct);
  const livingYuanPer100 = Math.round(livingPct);
  const leftYuanPer100 = Math.max(0, 100 - mortgageYuanPer100 - livingYuanPer100);

  // Pick up to 7 representative milestone years from the actual amortization schedule
  const chartBars = useMemo(() => {
    const sch = mortgage.schedule;
    if (sch.length === 0) return [];
    const totalYears = sch.length;
    const rawIndices = [
      1,
      mortgage.graceYearsActual > 0 ? Math.min(totalYears, mortgage.graceYearsActual + 1) : Math.max(2, Math.round(totalYears * 0.16)),
      Math.round(totalYears * 0.33),
      Math.round(totalYears * 0.5),
      Math.round(totalYears * 0.66),
      Math.round(totalYears * 0.83),
      totalYears,
    ];
    const uniqueYears = Array.from(new Set(rawIndices.filter((y) => y >= 1 && y <= totalYears))).sort((a, b) => a - b);
    return uniqueYears.map((y) => sch[y - 1]);
  }, [mortgage.schedule, mortgage.graceYearsActual]);

  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const activeBar =
    chartBars.find((b) => b.year === selectedYear) ??
    chartBars.find((b) => !b.isGrace) ??
    chartBars[0];

  const maxMonthlyBar = useMemo(
    () => Math.max(10000, ...chartBars.map((b) => b.monthlyPrincipal + b.monthlyInterest)),
    [chartBars]
  );

  const explainers = [
    {
      id: 'grace',
      title: '寬限期結束後，月付金會跳多少？',
      body:
        mortgage.graceYearsActual > 0
          ? `以你目前設定試算：前 ${mortgage.graceYearsActual} 年寬限期只繳利息約 ${formatCurrency(mortgage.graceMonthlyPayment)}／月，但第 ${mortgage.graceYearsActual + 1} 年起本金必須在剩餘 ${inputs.years - mortgage.graceYearsActual} 年內攤還，月付金將跳升至 ${formatCurrency(mortgage.monthlyPayment)}（增加 ${formatCurrency(mortgage.monthlyPayment - mortgage.graceMonthlyPayment)}）。建議把試算基準直接設在「寬限期後」才不會誤判壓力。`
          : `你目前未啟用寬限期，從第 1 個月起即採本息平均攤還，每月固定 ${formatCurrency(mortgage.monthlyPayment)}，優點是不會面臨寬限期結束後的現金流跳升，也能少付一些總利息。`,
    },
    {
      id: 'rule333',
      title: '內政部分級與 333 法則還適用台灣嗎？',
      body: `內政部定義房貸負擔率 ≤30% 為「可合理負擔」、30–40% 為「略低」、40–50% 為「偏低」、>50% 為「過低」。你目前為 ${mortgage.burdenRatio.toFixed(1)}%（${mortgage.moiTier.label}）。除了比例本身，更重要的是扣掉房貸與生活費後，手邊是否保有 6 個月以上的緊急預備金。`,
    },
    {
      id: 'hidden',
      title: '頭期款之外，還要預留哪些隱形成本？',
      body: `以房屋總價 ${formatWan(inputs.price)} 計算，包含仲介費（1–2%）、契稅、代書規費與基本家電裝潢，建議再準備約 5%–8% 現金（約 ${formatWan(Math.round(inputs.price * 0.05))} 至 ${formatWan(Math.round(inputs.price * 0.08))}）。不要把所有存款都壓進頭期款。`,
    },
    {
      id: 'hike',
      title: '央行升息一碼（0.25%）會多付多少錢？',
      body: `以你目前貸款 ${formatWan(mortgage.loanAmountWan)}、${inputs.years} 年期（寬限期 ${mortgage.graceYearsActual} 年）計算，若年利率由 ${inputs.rate}% 升至 ${(inputs.rate + 0.25).toFixed(2)}%，每月還款約增加 ${formatCurrency(mortgage.rateHikeMonthlyDiff)}，換算每天約多 ${Math.round(mortgage.rateHikeMonthlyDiff / 30)} 元。`,
    },
  ];

  const chartHeight = 110;
  const baselineY = 128;

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 items-stretch">
        {/* Stacked Bar Card: 每賺 100 元，X 元繳房貸 */}
        <article className="bg-white rounded-xl p-4 md:p-5 border border-[#C4C6CF]/40 shadow-sm flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-1">
            <span className="text-[12px] font-bold text-[#43474E]">日常現金流體感</span>
            <h1 className="font-headline text-[22px] font-bold text-[#022448] leading-snug">
              每賺 100 元，<span className="text-[#A43B2C] tabular-nums">{mortgageYuanPer100} 元</span>繳房貸
            </h1>
            <p className="text-[13px] text-[#43474E] mt-1">
              以月收 {formatCurrency(inputs.income)} 換算寬限期後本息平均攤還支出
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <div
              className="w-full h-10 rounded-lg overflow-hidden flex gap-0.5 bg-[#F6F3EF]"
              role="img"
              aria-label={`每 100 元收入分配：${mortgageYuanPer100} 元房貸，${livingYuanPer100} 元生活費，${leftYuanPer100} 元結餘`}
            >
              {mortgagePct > 0 && (
                <div
                  style={{ width: `${mortgagePct}%` }}
                  className="bg-[#022448] flex items-center justify-center transition-all duration-200 overflow-hidden"
                >
                  {mortgagePct >= 14 && (
                    <span className="text-[12px] font-bold text-white tabular-nums whitespace-nowrap">
                      {mortgageYuanPer100}元
                    </span>
                  )}
                </div>
              )}
              {livingPct > 0 && (
                <div
                  style={{ width: `${livingPct}%` }}
                  className="bg-[#A43B2C] flex items-center justify-center transition-all duration-200 overflow-hidden"
                >
                  {livingPct >= 14 && (
                    <span className="text-[12px] font-bold text-white tabular-nums whitespace-nowrap">
                      {livingYuanPer100}元
                    </span>
                  )}
                </div>
              )}
              {leftPct > 0 && (
                <div
                  style={{ width: `${leftPct}%` }}
                  className="bg-[#1F6F54] flex items-center justify-center transition-all duration-200 overflow-hidden"
                >
                  {leftPct >= 14 && (
                    <span className="text-[12px] font-bold text-white tabular-nums whitespace-nowrap">
                      {leftYuanPer100}元
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2 pt-1 text-[12px] text-[#43474E]">
              <div className="flex flex-col gap-0.5">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#022448] shrink-0" />
                  <span className="font-bold text-[#1C1C1A] tabular-nums">房貸 {mortgage.burdenRatio.toFixed(0)}%</span>
                </div>
                <span className="font-mono text-[11px] tabular-nums pl-4">{formatCurrency(mortgage.monthlyPayment)}</span>
              </div>
              <div className="flex flex-col gap-0.5">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#A43B2C] shrink-0" />
                  <span className="font-bold text-[#1C1C1A] tabular-nums">生活 {Math.round(livingPct)}%</span>
                </div>
                <span className="font-mono text-[11px] tabular-nums pl-4">{formatCurrency(inputs.living)}</span>
              </div>
              <div className="flex flex-col gap-0.5">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#1F6F54] shrink-0" />
                  <span className="font-bold text-[#1C1C1A] tabular-nums">結餘 {Math.round(leftPct)}%</span>
                </div>
                <span className="font-mono text-[11px] tabular-nums pl-4">{formatCurrency(mortgage.moneyLeft)}</span>
              </div>
            </div>
          </div>

          <div className="rounded-lg bg-[#F6F3EF] px-3 py-2 text-[12px] text-[#43474E] flex items-center justify-between gap-2">
            <span>內政部負擔率分級</span>
            <span className="font-bold text-[#022448]">{mortgage.moiTier.fullLabel}</span>
          </div>
        </article>

        {/* N-Year Amortization Stacked Bar Chart */}
        <article className="bg-white rounded-xl p-4 md:p-5 border border-[#C4C6CF]/40 shadow-sm flex flex-col gap-3">
          <div className="flex flex-col">
            <h2 className="font-headline text-[16px] font-bold text-[#022448]">
              {inputs.years} 年本金與利息攤還趨勢
            </h2>
            <span className="text-[12px] text-[#43474E] tabular-nums">
              貸款 {formatWan(mortgage.loanAmountWan)} ・ 利率 {inputs.rate}% ・ 寬限期 {mortgage.graceYearsActual} 年
            </span>
          </div>

          <div className="w-full">
            <svg
              viewBox="0 0 336 156"
              className="w-full h-44 overflow-visible"
              role="img"
              aria-label={`${inputs.years} 年房貸本金與利息攤還圖表`}
            >
              {/* Grid lines */}
              <line x1="36" y1="18" x2="326" y2="18" stroke="#E5E2DE" strokeDasharray="3 3" />
              <line x1="36" y1="73" x2="326" y2="73" stroke="#E5E2DE" strokeDasharray="3 3" />
              <line x1="36" y1={baselineY} x2="326" y2={baselineY} stroke="#C4C6CF" />

              {/* Y-axis labels */}
              <text x="30" y="22" textAnchor="end" fill="#43474E" fontSize="10" className="tabular-nums">
                {(maxMonthlyBar / 10000).toFixed(1)}萬
              </text>
              <text x="30" y="77" textAnchor="end" fill="#43474E" fontSize="10" className="tabular-nums">
                {(maxMonthlyBar / 20000).toFixed(1)}萬
              </text>
              <text x="30" y={baselineY + 3} textAnchor="end" fill="#43474E" fontSize="10">
                0
              </text>

              {chartBars.map((bar, idx) => {
                const slotW = (326 - 44) / Math.max(1, chartBars.length);
                const x = 44 + idx * slotW + slotW / 2 - 12;
                const principalH = (bar.monthlyPrincipal / maxMonthlyBar) * chartHeight;
                const interestH = (bar.monthlyInterest / maxMonthlyBar) * chartHeight;
                const isSelected = activeBar?.year === bar.year;

                return (
                  <g
                    key={bar.year}
                    className="cursor-pointer"
                    onClick={() => setSelectedYear(bar.year)}
                  >
                    <rect
                      x={x - 6}
                      y="10"
                      width="36"
                      height="136"
                      rx="6"
                      fill={isSelected ? '#EBF1FF' : 'transparent'}
                    />
                    {principalH > 0 && (
                      <rect
                        x={x}
                        y={baselineY - principalH}
                        width="24"
                        height={Math.max(2, principalH)}
                        rx="2"
                        fill="#022448"
                      />
                    )}
                    {interestH > 0 && (
                      <rect
                        x={x}
                        y={baselineY - principalH - interestH}
                        width="24"
                        height={Math.max(2, interestH)}
                        rx="2"
                        fill="#A43B2C"
                      />
                    )}
                    <text
                      x={x + 12}
                      y="144"
                      textAnchor="middle"
                      fill={isSelected ? '#022448' : '#43474E'}
                      fontWeight={isSelected ? '700' : '400'}
                      fontSize="10"
                    >
                      第{bar.year}年
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {activeBar && (
            <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#F6F3EF] text-[12px] text-[#1C1C1A] tabular-nums">
              <span className="font-bold text-[#022448]">
                第 {activeBar.year} 年{activeBar.isGrace ? '（寬限期）' : ''}
              </span>
              <span className="text-[#43474E]">
                月還本 {formatCurrency(activeBar.monthlyPrincipal)} · 月繳息 {formatCurrency(activeBar.monthlyInterest)}
              </span>
            </div>
          )}

          <div className="flex items-center justify-between pt-2 border-t border-[#C4C6CF]/30 text-[12px]">
            <div className="flex items-center gap-4 text-[#43474E]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#022448]" />
                償還本金
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#A43B2C]" />
                支付利息
              </span>
            </div>
            <span className="font-mono font-bold text-[#A43B2C] tabular-nums">
              總利息約 {formatWan(mortgage.totalInterestWan)}
            </span>
          </div>
        </article>
      </div>

      {/* Collapsible 3-Minute Explainer Cards */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-[16px] font-bold text-[#022448]">3 分鐘白話拆解</h2>
          <span className="text-[12px] text-[#43474E]">點擊展開重點說明</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-start">
          {explainers.map((item, idx) => (
            <details
              key={item.id}
              open={idx === 0}
              className="group bg-white rounded-xl border border-[#C4C6CF]/40 shadow-sm overflow-hidden"
            >
              <summary className="flex items-center justify-between gap-3 p-4 cursor-pointer hover:bg-[#F6F3EF] transition-colors">
                <span className="font-headline text-[15px] font-bold text-[#022448] leading-snug">
                  {item.title}
                </span>
                <ChevronDown
                  className="w-5 h-5 text-[#43474E] shrink-0 transition-transform duration-150 group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <div className="px-4 pb-4 pt-2 border-t border-[#C4C6CF]/30">
                <p className="text-[14px] text-[#43474E] leading-relaxed tabular-nums">{item.body}</p>
              </div>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
