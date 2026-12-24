import { useState } from 'react';
import { AlertTriangle, Check, Copy, RefreshCw, ShieldCheck } from 'lucide-react';
import { CalculatorInputs, FamilyState, ScriptTone } from '../../types';
import { copyTextSafely } from '../../utils/clipboard';
import { formatCurrency, formatWan } from '../../utils/mortgage';

interface FamilyPageProps {
  family: FamilyState;
  calcInputs: CalculatorInputs;
  generatedScript: string;
  onUpdateFamily: (patch: Partial<FamilyState>) => void;
  onSelectTone: (tone: ScriptTone) => void;
  onSyncGiftFromCalc: () => void;
}

const TONE_OPTIONS: { id: ScriptTone; label: string }[] = [
  { id: 'warm', label: '溫和報備型' },
  { id: 'data', label: '理性數據型' },
  { id: 'decline', label: '婉拒資助型' },
];

export function FamilyPage({
  family,
  calcInputs,
  generatedScript,
  onUpdateFamily,
  onSelectTone,
  onSyncGiftFromCalc,
}: FamilyPageProps) {
  const [copied, setCopied] = useState(false);

  const safeFund = Math.max(100, family.parentFund || 0);
  const safeGift = Math.min(safeFund, Math.max(0, family.parentGift || 0));
  const afterFund = safeFund - safeGift;
  const remainPct = (afterFund / safeFund) * 100;
  const isSafe = remainPct >= 70;
  const monthlyImpact = Math.round((safeGift * 10000) / 240); // 20 年退休期攤提概念

  const activeScript = family.customScript !== null ? family.customScript : generatedScript;

  const handleCopy = async () => {
    await copyTextSafely(activeScript);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6 items-start">
      {/* Parents' Retirement Fund Before/After Card */}
      <article className="md:col-span-6 bg-white rounded-xl p-4 md:p-5 border border-[#C4C6CF]/40 shadow-sm flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-[16px] font-bold text-[#022448]">
            父母退休準備金：資助前後對比
          </h1>
          <p className="text-[12px] text-[#43474E]">先確認長輩的退休安全底線，再談資助金額</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <label htmlFor="fam-fund" className="flex flex-col gap-1">
            <span className="text-[12px] font-bold text-[#1C1C1A]">父母退休金（萬元）</span>
            <input
              id="fam-fund"
              type="number"
              inputMode="numeric"
              value={family.parentFund}
              onChange={(e) =>
                onUpdateFamily({
                  parentFund: Math.max(0, e.target.value === '' ? 0 : Number(e.target.value)),
                })
              }
              className="w-full rounded-md bg-[#F6F3EF] border border-[#C4C6CF]/70 px-3 py-2.5 font-mono text-[14px] text-[#1C1C1A] tabular-nums focus:bg-white focus:border-[#022448] focus:ring-1 focus:ring-[#022448] focus:outline-none"
            />
          </label>
          <label htmlFor="fam-gift" className="flex flex-col gap-1">
            <span className="text-[12px] font-bold text-[#1C1C1A]">預計資助（萬元）</span>
            <input
              id="fam-gift"
              type="number"
              inputMode="numeric"
              value={family.parentGift}
              onChange={(e) =>
                onUpdateFamily({
                  parentGift: Math.max(0, e.target.value === '' ? 0 : Number(e.target.value)),
                })
              }
              className="w-full rounded-md bg-[#F6F3EF] border border-[#C4C6CF]/70 px-3 py-2.5 font-mono text-[14px] text-[#1C1C1A] tabular-nums focus:bg-white focus:border-[#022448] focus:ring-1 focus:ring-[#022448] focus:outline-none"
            />
          </label>
        </div>

        {family.parentGift !== calcInputs.support && (
          <button
            type="button"
            onClick={onSyncGiftFromCalc}
            className="self-start inline-flex items-center gap-1.5 text-[12px] font-bold text-[#022448] px-3 py-1.5 rounded-md bg-[#EBF1FF] hover:bg-[#dce6ff] transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>同步「試算」頁家人支持（{formatWan(calcInputs.support)}）</span>
          </button>
        )}

        {/* Before / After Horizontal Bars with 70% Safety Line */}
        <div className="flex flex-col gap-3 pt-1">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-[12px]">
              <span className="font-bold text-[#1C1C1A]">資助前退休準備</span>
              <span className="font-mono font-bold text-[#022448] tabular-nums">{formatWan(safeFund)}</span>
            </div>
            <div className="relative w-full h-6 rounded-md bg-[#F6F3EF] overflow-hidden">
              <div className="h-full bg-[#022448] rounded-md" style={{ width: '100%' }} />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-[12px]">
              <span className="font-bold text-[#1C1C1A]">資助後剩餘準備</span>
              <span
                className={`font-mono font-bold tabular-nums ${
                  isSafe ? 'text-[#1F6F54]' : 'text-[#A43B2C]'
                }`}
              >
                {formatWan(afterFund)}（{remainPct.toFixed(1)}%）
              </span>
            </div>
            <div className="relative w-full h-6 rounded-md bg-[#F6F3EF] overflow-hidden">
              <div
                className={`h-full rounded-md transition-all duration-200 ${
                  isSafe ? 'bg-[#A43B2C]' : 'bg-[#BA1A1A]'
                }`}
                style={{ width: `${Math.min(100, Math.max(0, remainPct))}%` }}
              />
              {/* 70% safety line */}
              <div
                aria-hidden="true"
                className="absolute top-0 bottom-0 w-0.5 bg-[#1F6F54]/80"
                style={{ left: '70%' }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-[#43474E]">
              <span>以 20 年退休期估算，資助額相當於每月減少 {formatCurrency(monthlyImpact)} 生活費</span>
              <span className="text-[#1F6F54] font-bold whitespace-nowrap ml-2">70% 安全線</span>
            </div>
          </div>
        </div>

        <div
          className={`p-3.5 rounded-lg flex items-start gap-2.5 text-[13px] leading-relaxed ${
            isSafe ? 'bg-[#D3F2E5] text-[#0B3D2C]' : 'bg-[#FFE8C7] text-[#573000]'
          }`}
        >
          {isSafe ? (
            <ShieldCheck className="w-[18px] h-[18px] shrink-0 mt-0.5" aria-hidden="true" />
          ) : (
            <AlertTriangle className="w-[18px] h-[18px] shrink-0 mt-0.5" aria-hidden="true" />
          )}
          <p className="tabular-nums">
            {isSafe
              ? `資助後父母仍保有 ${remainPct.toFixed(1)}% 退休準備金，高於建議安全水位（70%），較不致影響長輩晚年生活品質。`
              : `資助後退休準備金降至 ${remainPct.toFixed(1)}%，低於建議水位（70%），建議降低資助額或改以低總價方案代替。`}
          </p>
        </div>
      </article>

      {/* Editable Family Conversation Script Card */}
      <article className="md:col-span-6 bg-white rounded-xl p-4 md:p-5 border border-[#C4C6CF]/40 shadow-sm flex flex-col gap-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="font-headline text-[16px] font-bold text-[#022448]">家庭對話腳本（可自行編輯）</h2>
            <p className="text-[12px] text-[#43474E] mt-0.5">
              依你試算的房價、月付金與退休金比例自動產生
            </p>
          </div>
          {family.customScript !== null && (
            <button
              type="button"
              onClick={() => onUpdateFamily({ customScript: null })}
              className="inline-flex items-center gap-1 text-[12px] font-bold text-[#022448] px-2.5 py-1 rounded-md bg-[#EBF1FF] hover:bg-[#dce6ff] transition-colors whitespace-nowrap shrink-0"
            >
              <RefreshCw className="w-3 h-3" aria-hidden="true" />
              重新產生
            </button>
          )}
        </div>

        {/* Tone Selector Buttons */}
        <div className="flex flex-wrap gap-2" role="group" aria-label="選擇對話語氣">
          {TONE_OPTIONS.map((opt) => {
            const active = family.tone === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onSelectTone(opt.id)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-[13px] font-bold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#022448] text-white'
                    : 'bg-[#F0EDE9] text-[#43474E] hover:text-[#022448]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <label htmlFor="script-box" className="flex flex-col gap-1">
          <span className="sr-only">對話腳本內容</span>
          <textarea
            id="script-box"
            rows={8}
            value={activeScript}
            onChange={(e) => onUpdateFamily({ customScript: e.target.value })}
            className="w-full rounded-lg bg-[#F6F3EF] border border-[#C4C6CF]/70 p-3.5 text-[14px] text-[#1C1C1A] leading-relaxed focus:bg-white focus:border-[#022448] focus:ring-1 focus:ring-[#022448] focus:outline-none resize-y"
          />
        </label>

        <button
          type="button"
          onClick={handleCopy}
          className={`w-full min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg font-bold text-[14px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A43B2C] ${
            copied ? 'bg-[#1F6F54] text-white' : 'bg-[#A43B2C] text-white hover:opacity-95'
          }`}
        >
          {copied ? (
            <>
              <Check className="w-[18px] h-[18px]" aria-hidden="true" />
              <span>已複製對話腳本</span>
            </>
          ) : (
            <>
              <Copy className="w-[18px] h-[18px]" aria-hidden="true" />
              <span>複製對話腳本</span>
            </>
          )}
        </button>
      </article>
    </div>
  );
}
