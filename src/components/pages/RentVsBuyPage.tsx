import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { CalculatorInputs, RentVsBuyInputs, RentVsBuyResult } from '../../types';
import { formatCurrency, formatWan } from '../../utils/mortgage';

interface RentVsBuyPageProps {
  inputs: RentVsBuyInputs;
  calcInputs: CalculatorInputs;
  result: RentVsBuyResult;
  onUpdate: (patch: Partial<RentVsBuyInputs>) => void;
  onSyncPrice: () => void;
}

export function RentVsBuyPage({
  inputs,
  calcInputs,
  result,
  onUpdate,
  onSyncPrice,
}: RentVsBuyPageProps) {
  const [inspectYear, setInspectYear] = useState<number>(20);
  const points = result.points;
  const maxVal = Math.max(
    400,
    ...points.map((p) => Math.max(p.buyNetWorthWan, p.rentNetWorthWan))
  );
  const minVal = Math.min(
    0,
    ...points.map((p) => Math.min(p.buyNetWorthWan, p.rentNetWorthWan))
  );
  const ySpan = Math.max(100, maxVal - minVal);

  const chartLeft = 42;
  const chartRight = 324;
  const chartTop = 18;
  const chartBottom = 136;
  const plotW = chartRight - chartLeft;
  const plotH = chartBottom - chartTop;

  const xOf = (year: number) => chartLeft + (year / 20) * plotW;
  const yOf = (val: number) => chartBottom - ((val - minVal) / ySpan) * plotH;

  const buyPointsStr = points.map((p) => `${xOf(p.year).toFixed(1)},${yOf(p.buyNetWorthWan).toFixed(1)}`).join(' ');
  const rentPointsStr = points.map((p) => `${xOf(p.year).toFixed(1)},${yOf(p.rentNetWorthWan).toFixed(1)}`).join(' ');

  const yTicks = [0, 0.33, 0.66, 1].map((t) => Math.round((minVal + t * ySpan) / 100) * 100);
  const crossoverPt =
    result.crossoverYear !== null ? points[result.crossoverYear] : null;
  const inspectedPt = points[inspectYear] ?? points[20];

  const crossoverLabel =
    result.crossoverYear !== null
      ? `第 ${result.crossoverYear} 年黃金交叉`
      : result.buy20Wan >= result.rent20Wan
        ? '買房 20 年淨值領先'
        : '租屋＋投資 20 年領先';

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6 items-start">
      {/* 20-Year Net-Worth Two-Line Chart Card */}
      <article className="md:col-span-7 bg-white rounded-xl p-4 md:p-5 border border-[#C4C6CF]/40 shadow-sm flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-[16px] font-bold text-[#022448]">20 年淨資產走勢對比</h1>
          <p className="text-[12px] text-[#43474E]">
            起始資金皆為頭期款 {formatWan(result.initialCashWan)}；扣除房貸負債與持有稅修，差額投入複利投資
          </p>
        </div>

        {/* SVG Two-Line Chart */}
        <div className="w-full">
          <svg
            viewBox="0 0 340 164"
            className="w-full h-52 overflow-visible"
            role="img"
            aria-label="20 年買房與租屋投資淨資產雙線圖"
          >
            {yTicks.map((tick) => {
              const y = yOf(tick);
              return (
                <g key={tick}>
                  <line
                    x1={chartLeft}
                    y1={y}
                    x2={chartRight}
                    y2={y}
                    stroke={tick === yTicks[0] ? '#C4C6CF' : '#E5E2DE'}
                    strokeDasharray={tick === yTicks[0] ? undefined : '3 3'}
                  />
                  <text
                    x={chartLeft - 6}
                    y={y + 3}
                    textAnchor="end"
                    fill="#43474E"
                    fontSize="10"
                    className="tabular-nums"
                  >
                    {tick}萬
                  </text>
                </g>
              );
            })}

            {/* X-axis labels */}
            {[0, 5, 10, 15, 20].map((yr) => (
              <text
                key={yr}
                x={xOf(yr)}
                y="152"
                textAnchor="middle"
                fill="#43474E"
                fontSize="10"
              >
                {yr}年
              </text>
            ))}

            {/* Inspection guide line */}
            <line
              x1={xOf(inspectYear)}
              y1={chartTop}
              x2={xOf(inspectYear)}
              y2={chartBottom}
              stroke="#022448"
              strokeOpacity="0.2"
              strokeDasharray="2 2"
            />

            {/* Rent + Invest Line */}
            <polyline
              fill="none"
              stroke="#A43B2C"
              strokeWidth="2.5"
              strokeDasharray="5 3"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={rentPointsStr}
            />

            {/* Buy Net Worth Line */}
            <polyline
              fill="none"
              stroke="#022448"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={buyPointsStr}
            />

            {/* Golden Crossover Marker */}
            {crossoverPt && (
              <circle
                cx={xOf(crossoverPt.year)}
                cy={yOf(crossoverPt.buyNetWorthWan)}
                r="5"
                fill="#FFFFFF"
                stroke="#1F6F54"
                strokeWidth="2.5"
              />
            )}

            {/* Inspected year markers */}
            <circle
              cx={xOf(inspectedPt.year)}
              cy={yOf(inspectedPt.buyNetWorthWan)}
              r="4"
              fill="#022448"
            />
            <circle
              cx={xOf(inspectedPt.year)}
              cy={yOf(inspectedPt.rentNetWorthWan)}
              r="4"
              fill="#A43B2C"
            />
          </svg>
        </div>

        {/* Interactive Year Scrubber */}
        <div className="flex flex-col gap-1.5 px-3 py-2.5 rounded-lg bg-[#F6F3EF]">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
            <span className="font-bold text-[#022448]">拖曳檢視第 {inspectYear} 年資產</span>
            <span className="font-mono text-[#43474E] tabular-nums">
              買 {formatWan(inspectedPt.buyNetWorthWan)} · 租 {formatWan(inspectedPt.rentNetWorthWan)} · 月租 {formatCurrency(inspectedPt.monthlyRent)}
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={20}
            value={inspectYear}
            onChange={(e) => setInspectYear(Number(e.target.value))}
            aria-label="檢視年份 0 到 20 年"
            className="w-full accent-[#022448] cursor-pointer"
          />
        </div>

        {/* Legend & Crossover */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#C4C6CF]/30 text-[12px]">
          <div className="flex items-center gap-4 text-[#1C1C1A]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3.5 h-0.5 bg-[#022448] inline-block" />
              買房淨資產
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3.5 h-0.5 bg-[#A43B2C] inline-block" />
              租屋＋投資
            </span>
          </div>
          <span className="font-bold text-[#022448]">{crossoverLabel}</span>
        </div>

        {/* 20-Year Result Comparison Cards */}
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3.5 rounded-lg bg-[#EBF1FF] flex flex-col gap-0.5">
            <span className="text-[12px] font-bold text-[#022448]">20 年後買房淨資產</span>
            <span className="font-headline text-[20px] font-bold text-[#022448] tabular-nums">
              {formatWan(result.buy20Wan)}
            </span>
            <span className="text-[11px] text-[#43474E] tabular-nums">
              市值 {formatWan(points[20].houseValueWan)} − 餘貸 {formatWan(points[20].remainingLoanWan)}
            </span>
          </div>
          <div className="p-3.5 rounded-lg bg-[#FFEDEA] flex flex-col gap-0.5">
            <span className="text-[12px] font-bold text-[#A43B2C]">20 年後租屋＋投資</span>
            <span className="font-headline text-[20px] font-bold text-[#A43B2C] tabular-nums">
              {formatWan(result.rent20Wan)}
            </span>
            <span className="text-[11px] text-[#43474E] tabular-nums">
              累計租金支出約 {formatWan(points[20].cumulativeRentWan)}
            </span>
          </div>
        </div>
      </article>

      {/* Rent vs Buy Assumptions Card */}
      <article className="md:col-span-5 bg-white rounded-xl p-4 md:p-5 border border-[#C4C6CF]/40 shadow-sm flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-headline text-[16px] font-bold text-[#022448]">假設參數設定</h2>
          <span className="text-[12px] text-[#43474E]">調整後即時重繪</span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <label htmlFor="rvb-rent" className="flex flex-col gap-1">
            <span className="text-[12px] font-bold text-[#1C1C1A]">目前月租金（元）</span>
            <input
              id="rvb-rent"
              type="number"
              inputMode="numeric"
              value={inputs.monthlyRent}
              onChange={(e) => onUpdate({ monthlyRent: Math.max(0, Number(e.target.value) || 0) })}
              className="w-full rounded-md bg-[#F6F3EF] border border-[#C4C6CF]/70 px-3 py-2.5 font-mono text-[14px] text-[#1C1C1A] tabular-nums focus:bg-white focus:border-[#022448] focus:ring-1 focus:ring-[#022448] focus:outline-none"
            />
          </label>

          <label htmlFor="rvb-rent-g" className="flex flex-col gap-1">
            <span className="text-[12px] font-bold text-[#1C1C1A]">租金年漲幅（%）</span>
            <input
              id="rvb-rent-g"
              type="number"
              step="0.1"
              inputMode="decimal"
              value={inputs.rentGrowth}
              onChange={(e) => onUpdate({ rentGrowth: Number(e.target.value) || 0 })}
              className="w-full rounded-md bg-[#F6F3EF] border border-[#C4C6CF]/70 px-3 py-2.5 font-mono text-[14px] text-[#1C1C1A] tabular-nums focus:bg-white focus:border-[#022448] focus:ring-1 focus:ring-[#022448] focus:outline-none"
            />
          </label>

          <label htmlFor="rvb-price" className="flex flex-col gap-1">
            <span className="text-[12px] font-bold text-[#1C1C1A]">房屋總價（萬元）</span>
            <input
              id="rvb-price"
              type="number"
              inputMode="numeric"
              value={inputs.homePrice}
              onChange={(e) => onUpdate({ homePrice: Math.max(100, Number(e.target.value) || 0) })}
              className="w-full rounded-md bg-[#F6F3EF] border border-[#C4C6CF]/70 px-3 py-2.5 font-mono text-[14px] text-[#1C1C1A] tabular-nums focus:bg-white focus:border-[#022448] focus:ring-1 focus:ring-[#022448] focus:outline-none"
            />
          </label>

          <label htmlFor="rvb-home-g" className="flex flex-col gap-1">
            <span className="text-[12px] font-bold text-[#1C1C1A]">房價年成長（%）</span>
            <input
              id="rvb-home-g"
              type="number"
              step="0.1"
              inputMode="decimal"
              value={inputs.homeGrowth}
              onChange={(e) => onUpdate({ homeGrowth: Number(e.target.value) || 0 })}
              className="w-full rounded-md bg-[#F6F3EF] border border-[#C4C6CF]/70 px-3 py-2.5 font-mono text-[14px] text-[#1C1C1A] tabular-nums focus:bg-white focus:border-[#022448] focus:ring-1 focus:ring-[#022448] focus:outline-none"
            />
          </label>

          <label htmlFor="rvb-inv" className="col-span-2 flex flex-col gap-1">
            <span className="text-[12px] font-bold text-[#1C1C1A]">
              租屋差額投資年報酬率（%，如台股大盤 ETF）
            </span>
            <input
              id="rvb-inv"
              type="number"
              step="0.1"
              inputMode="decimal"
              value={inputs.investReturn}
              onChange={(e) => onUpdate({ investReturn: Number(e.target.value) || 0 })}
              className="w-full rounded-md bg-[#F6F3EF] border border-[#C4C6CF]/70 px-3 py-2.5 font-mono text-[14px] text-[#1C1C1A] tabular-nums focus:bg-white focus:border-[#022448] focus:ring-1 focus:ring-[#022448] focus:outline-none"
            />
          </label>
        </div>

        {inputs.homePrice !== calcInputs.price && (
          <button
            type="button"
            onClick={onSyncPrice}
            className="self-start inline-flex items-center gap-1.5 text-[12px] font-bold text-[#022448] px-3 py-1.5 rounded-md bg-[#EBF1FF] hover:bg-[#dce6ff] transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>同步「試算」頁總價（{formatWan(calcInputs.price)}）</span>
          </button>
        )}

        <p className="text-[12px] text-[#43474E] leading-relaxed pt-2 border-t border-[#C4C6CF]/30">
          模型沿用「試算」頁之貸款成數（{calcInputs.loanRatio}%）、利率（{calcInputs.rate}%）、年限（{calcInputs.years} 年）與寬限期（{calcInputs.graceYears} 年），並納入每年約 0.4% 持有稅費與修繕成本。
        </p>
      </article>
    </div>
  );
}
