import { useState } from 'react';
import { Check, Leaf, RotateCcw, Trash2 } from 'lucide-react';
import { FamilyTalkWillingness, ReflectionState } from '../../types';

interface MePageProps {
  reflection: ReflectionState;
  currentStressScore: number;
  onUpdate: (patch: Partial<ReflectionState>) => void;
  onSaveEntry: (stressScore: number) => void;
  onDeleteEntry: (id: string) => void;
  onResetAll: () => void;
}

const WILLINGNESS_OPTIONS: {
  id: FamilyTalkWillingness;
  title: string;
  desc: string;
}[] = [
  {
    id: 'ready',
    title: '願意主動開啟對話',
    desc: '帶著整理好的試算表，這週找時間跟父母聊聊',
  },
  {
    id: 'prepare',
    title: '先自己多比較幾個方案再說',
    desc: '等方向更明確後，再與家人交換意見',
  },
  {
    id: 'solo',
    title: '暫時傾向靠自己獨立規劃',
    desc: '先累積自備款或選擇租屋投資，不急著向家裡開口',
  },
];

const WILLINGNESS_LABEL: Record<FamilyTalkWillingness, string> = {
  ready: '願意主動對話',
  prepare: '再多比較方案',
  solo: '傾向獨立規劃',
};

export function MePage({
  reflection,
  currentStressScore,
  onUpdate,
  onSaveEntry,
  onDeleteEntry,
  onResetAll,
}: MePageProps) {
  const [savedToast, setSavedToast] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const diff = reflection.anxietyBefore - reflection.anxietyAfter;

  const deltaStyle =
    diff > 0
      ? 'bg-[#D3F2E5] text-[#0B3D2C]'
      : diff === 0
        ? 'bg-[#EBF1FF] text-[#022448]'
        : 'bg-[#FFE8C7] text-[#573000]';

  const deltaText =
    diff > 0
      ? `你的焦慮感下降了 ${diff} 分。當模糊的恐懼變成具體可調整的數字，壓力自然會鬆開。`
      : diff === 0
        ? '焦慮分數持平。建議到「比較」或「租買」看看不同總價與租屋選項，幫自己留出更多彈性。'
        : '看清數字後反而覺得更有壓力是正常的，代表你正誠實面對現況。試著把總價調低或延長年限看看。';

  const handleSave = () => {
    onSaveEntry(currentStressScore);
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 2400);
  };

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 items-start">
        {/* Anxiety Scale Before & After Card */}
        <article className="bg-white rounded-xl p-4 md:p-5 border border-[#C4C6CF]/40 shadow-sm flex flex-col gap-4">
          <div>
            <h1 className="font-headline text-[16px] font-bold text-[#022448]">
              買房焦慮指數變化（1–10 分）
            </h1>
            <p className="text-[12px] text-[#43474E] mt-0.5">數字化之後，感受一下自己的心理壓力</p>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-bold text-[#1C1C1A]">試算前：對買房的焦慮感</span>
              <span className="font-headline text-[16px] font-bold text-[#A43B2C] tabular-nums">
                {reflection.anxietyBefore} / 10
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={10}
              value={reflection.anxietyBefore}
              onChange={(e) => onUpdate({ anxietyBefore: Number(e.target.value) })}
              aria-label="試算前焦慮分數 1 到 10"
              className="w-full accent-[#A43B2C] cursor-pointer"
            />
            <div className="flex justify-between text-[12px] text-[#43474E]">
              <span>1 平靜</span>
              <span>5 有點在意</span>
              <span>10 非常焦慮</span>
            </div>
          </div>

          <div className="flex flex-col gap-1.5 pt-3 border-t border-[#C4C6CF]/30">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-bold text-[#1C1C1A]">試算後：現在的焦慮感</span>
              <span className="font-headline text-[16px] font-bold text-[#022448] tabular-nums">
                {reflection.anxietyAfter} / 10
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={10}
              value={reflection.anxietyAfter}
              onChange={(e) => onUpdate({ anxietyAfter: Number(e.target.value) })}
              aria-label="試算後焦慮分數 1 到 10"
              className="w-full accent-[#022448] cursor-pointer"
            />
            <div className="flex justify-between text-[12px] text-[#43474E]">
              <span>1 平靜</span>
              <span>5 有點在意</span>
              <span>10 非常焦慮</span>
            </div>
          </div>

          <div className={`p-3.5 rounded-lg flex items-start gap-2.5 text-[13px] leading-relaxed ${deltaStyle}`}>
            <Leaf className="w-[18px] h-[18px] shrink-0 mt-0.5" aria-hidden="true" />
            <p>{deltaText}</p>
          </div>
        </article>

        {/* Willingness to Talk with Family Card */}
        <article className="bg-white rounded-xl p-4 md:p-5 border border-[#C4C6CF]/40 shadow-sm flex flex-col gap-4">
          <div>
            <h2 className="font-headline text-[16px] font-bold text-[#022448]">和家人討論買房的意願</h2>
            <p className="text-[12px] text-[#43474E] mt-0.5">選擇最貼近你現在狀態的選項，沒有標準答案</p>
          </div>

          <div className="flex flex-col gap-2.5" role="radiogroup" aria-label="與家人討論意願">
            {WILLINGNESS_OPTIONS.map((opt) => {
              const checked = reflection.willingness === opt.id;
              return (
                <label
                  key={opt.id}
                  className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                    checked
                      ? 'border-[#022448] bg-[#EBF1FF]'
                      : 'border-[#C4C6CF]/60 bg-[#F6F3EF] hover:bg-[#F0EDE9]'
                  }`}
                >
                  <input
                    type="radio"
                    name="family-talk"
                    value={opt.id}
                    checked={checked}
                    onChange={() => onUpdate({ willingness: opt.id })}
                    className="mt-1 accent-[#022448]"
                  />
                  <span className="flex flex-col">
                    <span className={`text-[13px] font-bold ${checked ? 'text-[#022448]' : 'text-[#1C1C1A]'}`}>
                      {opt.title}
                    </span>
                    <span className="text-[12px] text-[#43474E] mt-0.5">{opt.desc}</span>
                  </span>
                </label>
              );
            })}
          </div>

          <label htmlFor="reflection-note" className="flex flex-col gap-1">
            <span className="text-[12px] font-bold text-[#1C1C1A]">一句話給自己的備忘（選填）</span>
            <input
              id="reflection-note"
              type="text"
              maxLength={120}
              value={reflection.draftNote}
              onChange={(e) => onUpdate({ draftNote: e.target.value })}
              placeholder="例如：先存滿 6 個月預備金再開始看房"
              className="w-full rounded-md bg-[#F6F3EF] border border-[#C4C6CF]/70 px-3 py-2.5 text-[14px] text-[#1C1C1A] focus:bg-white focus:border-[#022448] focus:ring-1 focus:ring-[#022448] focus:outline-none"
            />
          </label>

          <button
            type="button"
            onClick={handleSave}
            className={`w-full min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg font-bold text-[14px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#022448] ${
              savedToast ? 'bg-[#1F6F54] text-white' : 'bg-[#022448] text-white hover:bg-[#1E3A5F]'
            }`}
          >
            {savedToast ? (
              <>
                <Check className="w-[18px] h-[18px]" aria-hidden="true" />
                <span>已紀錄今日狀態</span>
              </>
            ) : (
              <span>紀錄今日心理筆記</span>
            )}
          </button>
        </article>
      </div>

      {/* Saved Journal History */}
      <article className="bg-white rounded-xl p-4 md:p-5 border border-[#C4C6CF]/40 shadow-sm flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-headline text-[16px] font-bold text-[#022448]">心理筆記紀錄（僅存於本機）</h2>
            <p className="text-[12px] text-[#43474E]">所有試算條件與紀錄皆透過 localStorage 保存在你的裝置</p>
          </div>
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1 text-[12px] font-bold text-[#43474E] px-2.5 py-1.5 rounded-md hover:bg-[#FFEDEA] hover:text-[#A43B2C] transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              重設所有資料
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="text-[12px] font-bold text-[#43474E] px-2.5 py-1.5 rounded-md bg-[#F0EDE9]"
              >
                取消
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetAll();
                  setConfirmReset(false);
                }}
                className="text-[12px] font-bold text-white px-2.5 py-1.5 rounded-md bg-[#A43B2C]"
              >
                確認重設
              </button>
            </div>
          )}
        </div>

        {reflection.journal.length === 0 ? (
          <p className="text-[13px] text-[#43474E] py-4 text-center bg-[#F6F3EF] rounded-lg">
            尚未有任何紀錄，點擊上方按鈕即可留下今天的焦慮變化。
          </p>
        ) : (
          <div className="divide-y divide-[#C4C6CF]/30">
            {reflection.journal.map((entry) => (
              <div key={entry.id} className="py-3 flex items-start justify-between gap-3">
                <div className="flex flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-2 text-[12px] text-[#43474E] tabular-nums">
                    <span className="font-mono">{entry.date}</span>
                    <span aria-hidden="true">·</span>
                    <span>焦慮 {entry.anxietyBefore} → {entry.anxietyAfter} 分</span>
                    <span aria-hidden="true">·</span>
                    <span>壓力指數 {entry.stressScore}</span>
                    <span aria-hidden="true">·</span>
                    <span>{WILLINGNESS_LABEL[entry.willingness]}</span>
                  </div>
                  {entry.note && <p className="text-[14px] text-[#1C1C1A]">{entry.note}</p>}
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteEntry(entry.id)}
                  aria-label="刪除此筆筆記"
                  className="p-1.5 rounded-md text-[#43474E] hover:text-[#A43B2C] hover:bg-[#FFEDEA] transition-colors shrink-0"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        )}
      </article>
    </div>
  );
}
