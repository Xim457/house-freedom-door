import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AppState,
  CalculatorInputs,
  FamilyState,
  JournalEntry,
  RentVsBuyInputs,
  SavedScenario,
  ScriptTone,
} from '../types';
import {
  calculateMortgage,
  calculateRentVsBuy,
  clamp,
  DEFAULT_SCENARIOS,
  DEFAULT_STATE,
  generateFamilyScript,
  loadAppState,
  saveAppState,
  STORAGE_KEY,
} from '../utils/mortgage';

export function useAppState() {
  const [state, setState] = useState<AppState>(() => loadAppState());

  useEffect(() => {
    saveAppState(state);
  }, [state]);

  const mortgage = useMemo(() => calculateMortgage(state.inputs), [state.inputs]);

  const rentVsBuyResult = useMemo(
    () => calculateRentVsBuy(state.rentVsBuy, state.inputs),
    [state.rentVsBuy, state.inputs]
  );

  const generatedScript = useMemo(
    () =>
      generateFamilyScript(
        state.family.tone,
        state.inputs,
        mortgage,
        state.family.parentFund,
        state.family.parentGift
      ),
    [state.family.tone, state.inputs, mortgage, state.family.parentFund, state.family.parentGift]
  );

  const updateInput = useCallback((key: keyof CalculatorInputs, rawValue: number) => {
    setState((prev) => {
      const next = { ...prev.inputs };
      const val = Number.isFinite(rawValue) ? rawValue : 0;

      if (key === 'price') {
        const price = Math.max(100, val);
        next.price = price;
        next.downPayment = Math.round(price * (1 - next.loanRatio / 100));
      } else if (key === 'loanRatio') {
        const ratio = clamp(val, 10, 90);
        next.loanRatio = ratio;
        next.downPayment = Math.round(next.price * (1 - ratio / 100));
      } else if (key === 'downPayment') {
        const maxDown = Math.round(next.price * 0.9);
        const minDown = Math.round(next.price * 0.1);
        const down = clamp(val, 0, Math.max(0, next.price));
        next.downPayment = down;
        if (next.price > 0) {
          const clampedDown = clamp(down, minDown, maxDown);
          next.loanRatio = Math.round((1 - clampedDown / next.price) * 100);
        }
      } else if (key === 'years') {
        const years = clamp(Math.round(val), 5, 45);
        next.years = years;
        if (next.graceYears >= years) {
          next.graceYears = Math.max(0, years - 1);
        }
      } else if (key === 'graceYears') {
        next.graceYears = clamp(Math.round(val), 0, Math.min(10, next.years - 1));
      } else if (key === 'rate') {
        next.rate = clamp(val, 0, 15);
      } else {
        next[key] = Math.max(0, val);
      }

      return { ...prev, inputs: next };
    });
  }, []);

  const saveScenario = useCallback(
    (label: string, replaceId?: string) => {
      setState((prev) => {
        const trimmed = label.trim() || `方案 ${prev.inputs.price}萬`;
        const newItem: SavedScenario = {
          id: replaceId || `scenario-${Date.now()}`,
          label: trimmed,
          price: prev.inputs.price,
          downPayment: prev.inputs.downPayment,
          loanRatio: prev.inputs.loanRatio,
          rate: prev.inputs.rate,
          years: prev.inputs.years,
          graceYears: prev.inputs.graceYears,
        };

        let nextScenarios = [...prev.scenarios];
        if (replaceId) {
          nextScenarios = nextScenarios.map((s) => (s.id === replaceId ? newItem : s));
        } else if (nextScenarios.length < 3) {
          nextScenarios.push(newItem);
        } else {
          // 若已滿 3 個，預設覆蓋最後一個
          nextScenarios[2] = newItem;
        }
        return { ...prev, scenarios: nextScenarios };
      });
    },
    []
  );

  const loadScenario = useCallback((scenario: SavedScenario) => {
    setState((prev) => ({
      ...prev,
      inputs: {
        ...prev.inputs,
        price: scenario.price,
        downPayment: scenario.downPayment,
        loanRatio: scenario.loanRatio,
        rate: scenario.rate,
        years: scenario.years,
        graceYears: scenario.graceYears,
      },
      rentVsBuy: {
        ...prev.rentVsBuy,
        homePrice: scenario.price,
      },
    }));
  }, []);

  const deleteScenario = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      scenarios: prev.scenarios.filter((s) => s.id !== id),
    }));
  }, []);

  const resetScenarios = useCallback(() => {
    setState((prev) => ({ ...prev, scenarios: DEFAULT_SCENARIOS }));
  }, []);

  const updateFamily = useCallback((patch: Partial<FamilyState>) => {
    setState((prev) => ({
      ...prev,
      family: { ...prev.family, ...patch },
    }));
  }, []);

  const selectFamilyTone = useCallback((tone: ScriptTone) => {
    setState((prev) => ({
      ...prev,
      family: {
        ...prev.family,
        tone,
        customScript: null, // 切換語氣時自動依最新數字重新產生
      },
    }));
  }, []);

  const syncGiftFromCalc = useCallback(() => {
    setState((prev) => ({
      ...prev,
      family: {
        ...prev.family,
        parentGift: prev.inputs.support,
        customScript: null,
      },
    }));
  }, []);

  const updateRentVsBuy = useCallback((patch: Partial<RentVsBuyInputs>) => {
    setState((prev) => ({
      ...prev,
      rentVsBuy: { ...prev.rentVsBuy, ...patch },
    }));
  }, []);

  const syncPriceToRentVsBuy = useCallback(() => {
    setState((prev) => ({
      ...prev,
      rentVsBuy: {
        ...prev.rentVsBuy,
        homePrice: prev.inputs.price,
      },
    }));
  }, []);

  const updateReflection = useCallback((patch: Partial<AppState['reflection']>) => {
    setState((prev) => ({
      ...prev,
      reflection: { ...prev.reflection, ...patch },
    }));
  }, []);

  const addJournalEntry = useCallback(
    (stressScore: number) => {
      setState((prev) => {
        const now = new Date();
        const pad = (n: number) => String(n).padStart(2, '0');
        const dateStr = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
        const entry: JournalEntry = {
          id: `journal-${Date.now()}`,
          date: dateStr,
          anxietyBefore: prev.reflection.anxietyBefore,
          anxietyAfter: prev.reflection.anxietyAfter,
          willingness: prev.reflection.willingness,
          stressScore,
          note: prev.reflection.draftNote.trim(),
        };
        return {
          ...prev,
          reflection: {
            ...prev.reflection,
            draftNote: '',
            journal: [entry, ...prev.reflection.journal].slice(0, 20),
          },
        };
      });
    },
    []
  );

  const deleteJournalEntry = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      reflection: {
        ...prev.reflection,
        journal: prev.reflection.journal.filter((j) => j.id !== id),
      },
    }));
  }, []);

  const resetAllData = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // 忽略錯誤
    }
    setState(DEFAULT_STATE);
  }, []);

  return {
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
  };
}
