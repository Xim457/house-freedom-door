import { ArrowLeftRight, Calculator, PieChart, Scale, User, Users } from 'lucide-react';
import { TabId } from '../types';

interface NavItem {
  id: TabId;
  label: string;
  Icon: typeof Calculator;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'calculator', label: '試算', Icon: Calculator },
  { id: 'unzip', label: '解壓縮', Icon: PieChart },
  { id: 'compare', label: '比較', Icon: ArrowLeftRight },
  { id: 'family', label: '世代', Icon: Users },
  { id: 'rent-vs-buy', label: '租買', Icon: Scale },
  { id: 'me', label: '我的', Icon: User },
];

interface BottomNavProps {
  activeTab: TabId;
  onChange: (tab: TabId) => void;
}

export function BottomNav({ activeTab, onChange }: BottomNavProps) {
  return (
    <nav
      aria-label="主導覽列"
      className="fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#C4C6CF]/50 pb-safe"
    >
      <div className="mx-auto w-full max-w-5xl px-1 md:px-6 pt-1.5 pb-1.5 grid grid-cols-6 gap-0.5 md:gap-2">
        {NAV_ITEMS.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChange(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`min-h-[46px] flex flex-col items-center justify-center gap-0.5 rounded-lg transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#022448] ${
                isActive ? 'text-[#022448]' : 'text-[#43474E] hover:text-[#022448]'
              }`}
            >
              <span
                className={`px-3 py-1 rounded-full flex items-center justify-center transition-colors duration-150 ${
                  isActive ? 'bg-[#EBF1FF]' : 'bg-transparent'
                }`}
              >
                <Icon
                  className="w-[18px] h-[18px]"
                  strokeWidth={isActive ? 2.4 : 1.9}
                  aria-hidden="true"
                />
              </span>
              <span className={`text-[12px] leading-tight whitespace-nowrap ${isActive ? 'font-bold' : 'font-medium'}`}>
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
