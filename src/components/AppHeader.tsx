import { DoorOpen } from 'lucide-react';
import { TabId } from '../types';

const TAB_TITLES: Record<TabId, string> = {
  calculator: '壓力試算',
  unzip: '壓力解壓縮',
  compare: '方案比較',
  family: '世代對話',
  'rent-vs-buy': '租買對決',
  me: '心理狀態',
};

interface AppHeaderProps {
  activeTab: TabId;
  onLogoClick: () => void;
}

export function AppHeader({ activeTab, onLogoClick }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-20 bg-[#FCF9F5]/95 backdrop-blur-md border-b border-[#C4C6CF]/40">
      <div className="mx-auto w-full max-w-5xl px-4 md:px-6 h-14 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onLogoClick}
          className="flex items-center gap-2.5 text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#022448] rounded-md shrink-0 whitespace-nowrap"
        >
          <span
            className="w-8 h-8 rounded-md bg-[#022448] text-white flex items-center justify-center shrink-0 transition-transform duration-150 group-active:scale-95"
            aria-hidden="true"
          >
            <DoorOpen className="w-[18px] h-[18px]" strokeWidth={2} />
          </span>
          <span className="flex flex-col">
            <span className="font-headline text-[16px] font-bold text-[#022448] leading-tight whitespace-nowrap">
              購屋能力自由門
            </span>
            <span className="text-[11px] text-[#43474E] leading-tight hidden sm:inline whitespace-nowrap">
              看清數字，拿回選擇權
            </span>
          </span>
        </button>

        <span
          className={`text-[12px] font-bold px-2.5 py-1 rounded-md shrink-0 whitespace-nowrap ${
            activeTab === 'calculator' || activeTab === 'family' || activeTab === 'me'
              ? 'bg-[#FFEDEA] text-[#A43B2C]'
              : 'bg-[#EBF1FF] text-[#022448]'
          }`}
        >
          {TAB_TITLES[activeTab]}
        </span>
      </div>
    </header>
  );
}
