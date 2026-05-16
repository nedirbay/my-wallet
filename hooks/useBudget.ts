import { BudgetCalculator, DailyBudgetCalculation } from '@/services/budgetCalculator';
import { databaseService } from '@/services/database';
import { CategorySpending } from '@/types';
import { useEffect, useState } from 'react';

export function useBudget() {
  const [dailyBudget, setDailyBudget] = useState<DailyBudgetCalculation | null>(null);
  const [categorySpending, setCategorySpending] = useState<CategorySpending[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshBudget = async () => {
    try {
      setLoading(true);
      const [daily, spending] = await Promise.all([
        BudgetCalculator.calculateDailyBudget(),
        BudgetCalculator.getAllCategorySpending(),
      ]);
      
      setDailyBudget(daily);
      setCategorySpending(spending);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load budget');
      console.error('Budget loading error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshBudget();
  }, []);

  const setBudgetLimit = async (categoryId: number, monthlyLimit: number) => {
    const today = new Date();
    const month = today.getMonth() + 1;
    const year = today.getFullYear();
    
    await databaseService.setBudget(categoryId, monthlyLimit, month, year);
    await refreshBudget();
  };

  return {
    dailyBudget,
    categorySpending,
    loading,
    error,
    refreshBudget,
    setBudgetLimit,
  };
}
