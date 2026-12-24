/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { AppHeader } from './components/AppHeader';
import { BottomNav } from './components/BottomNav';
import { CalculatorPage } from './components/pages/CalculatorPage';
import { ComparePage } from './components/pages/ComparePage';
import { FamilyPage } from './components/pages/FamilyPage';
import { MePage } from './components/pages/MePage';
import { RentVsBuyPage } from './components/pages/RentVsBuyPage';
import { UnzipPage } from './components/pages/UnzipPage';
import { useAppState } from './hooks/useAppState';
import { TabId } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('calculator');
  const {
    state,
    mortgage,
    rentVsBuyResult,
    generatedScript,
    updateInput,
    saveScenario,
    loadScenario,
    deleteScenario,
    resetScenarios,
    updateFamily,
    selectFamilyTone,
    syncGiftFromCalc,
    updateRentVsBuy,
    syncPriceToRentVsBuy,
    updateReflection,
    addJournalEntry,
    deleteJournalEntry,
    resetAllData,
  } = useAppState();

  const handleTabChange = (tab: TabId) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FCF9F5] text-[#1C1C1A]">
      <AppHeader activeTab={activeTab} onLogoClick={() => handleTabChange('calculator')} />

      <main className="flex-1 mx-auto w-full max-w-5xl px-4 md:px-6 pt-4 md:pt-6 pb-24">
        {activeTab === 'calculator' && (
          <CalculatorPage
            inputs={state.inputs}
            mortgage={mortgage}
            scenarios={state.scenarios}
            onUpdateInput={updateInput}
            onSaveScenario={saveScenario}
            onGoToCompare={() => handleTabChange('compare')}
          />
        )}

        {activeTab === 'unzip' && (
          <UnzipPage inputs={state.inputs} mortgage={mortgage} />
        )}

        {activeTab === 'compare' && (
          <ComparePage
            inputs={state.inputs}
            mortgage={mortgage}
            scenarios={state.scenarios}
            onLoadScenario={(scenario) => {
              loadScenario(scenario);
              handleTabChange('calculator');
            }}
            onDeleteScenario={deleteScenario}
            onResetScenarios={resetScenarios}
          />
        )}

        {activeTab === 'family' && (
          <FamilyPage
            family={state.family}
            calcInputs={state.inputs}
            generatedScript={generatedScript}
            onUpdateFamily={updateFamily}
            onSelectTone={selectFamilyTone}
            onSyncGiftFromCalc={syncGiftFromCalc}
          />
        )}

        {activeTab === 'rent-vs-buy' && (
          <RentVsBuyPage
            inputs={state.rentVsBuy}
            calcInputs={state.inputs}
            result={rentVsBuyResult}
            onUpdate={updateRentVsBuy}
            onSyncPrice={syncPriceToRentVsBuy}
          />
        )}

        {activeTab === 'me' && (
          <MePage
            reflection={state.reflection}
            currentStressScore={mortgage.stressScore}
            onUpdate={updateReflection}
            onSaveEntry={addJournalEntry}
            onDeleteEntry={deleteJournalEntry}
            onResetAll={resetAllData}
          />
        )}
      </main>

      <BottomNav activeTab={activeTab} onChange={handleTabChange} />
    </div>
  );
}
