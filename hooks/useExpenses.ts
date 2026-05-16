import { databaseService } from '@/services/database';
import { RoundingUpService } from '@/services/roundingUp';
import { Category, Expense } from '@/types';
import { useCallback, useEffect, useState } from 'react';

export function useExpenses(startDate?: string, endDate?: string) {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadExpenses = useCallback(async () => {
    try {
      setLoading(true);
      const [expenseData, categoryData] = await Promise.all([
        startDate && endDate
          ? databaseService.getExpensesByDateRange(startDate, endDate)
          : databaseService.getExpensesByDateRange(
              '2020-01-01',
              new Date().toISOString().split('T')[0]
            ),
        databaseService.getAllCategories(),
      ]);

      setExpenses(expenseData);
      setCategories(categoryData);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load expenses');
      console.error('Expenses loading error:', err);
    } finally {
      setLoading(false);
    }
  }, [startDate, endDate]);

  useEffect(() => {
    loadExpenses();
  }, [loadExpenses]);

  const addExpense = async (
    amount: number,
    categoryId: number,
    description: string,
    date: string,
    roundingEnabled: boolean
  ) => {
    const roundingResult = RoundingUpService.applyRounding(amount, roundingEnabled);

    const newExpense: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'> = {
      amount: roundingResult.finalAmount,
      roundedAmount: roundingResult.displayAmount,
      categoryId,
      description,
      date,
      isRoundedUp: roundingResult.isRoundedUp,
      roundedSavings: roundingResult.roundedSavings,
    };

    await databaseService.addExpense(newExpense);
    await loadExpenses();
    
    return roundingResult;
  };

  const updateExpense = async (id: number, updates: Partial<Expense>) => {
    await databaseService.updateExpense(id, updates);
    await loadExpenses();
  };

  const deleteExpense = async (id: number) => {
    await databaseService.deleteExpense(id);
    await loadExpenses();
  };

  const getTotalSavingsFromRounding = () => {
    return RoundingUpService.calculateTotalSavings(expenses);
  };

  return {
    expenses,
    categories,
    loading,
    error,
    addExpense,
    updateExpense,
    deleteExpense,
    refreshExpenses: loadExpenses,
    getTotalSavingsFromRounding,
  };
}
