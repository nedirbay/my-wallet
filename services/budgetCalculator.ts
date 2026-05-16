import { databaseService } from './database';

export interface DailyBudgetCalculation {
  dailyBudget: number;
  remainingDays: number;
  totalRemaining: number;
  spentToday: number;
  canSpendToday: number;
}

export class BudgetCalculator {
  /**
   * Calculate daily budget based on:
   * (Monthly Income - Fixed Expenses - Total Spent This Month) / Days Remaining
   */
  static async calculateDailyBudget(): Promise<DailyBudgetCalculation> {
    const settings = await databaseService.getSettings();
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth() + 1;
    const currentDay = today.getDate();

    // Get last day of current month
    const lastDay = new Date(year, month, 0).getDate();
    const remainingDays = lastDay - currentDay + 1;

    // Get all expenses for this month
    const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
    const endDate = `${year}-${String(month).padStart(2, '0')}-${lastDay}`;
    const expenses = await databaseService.getExpensesByDateRange(startDate, endDate);

    // Calculate total spent this month (excluding savings)
    const categories = await databaseService.getAllCategories();
    const savingsCategoryIds = categories
      .filter(c => c.type === 'SAVINGS')
      .map(c => c.id);

    const totalSpent = expenses
      .filter(e => !savingsCategoryIds.includes(e.categoryId))
      .reduce((sum, e) => sum + e.amount, 0);

    // Get today's expenses
    const todayStr = today.toISOString().split('T')[0];
    const todayExpenses = expenses.filter(e => e.date === todayStr);
    const spentToday = todayExpenses.reduce((sum, e) => sum + e.amount, 0);

    // Calculate remaining budget
    const totalRemaining = settings.monthlyIncome - settings.fixedExpenses - totalSpent;
    const dailyBudget = remainingDays > 0 ? totalRemaining / remainingDays : 0;
    const canSpendToday = Math.max(0, dailyBudget - spentToday);

    return {
      dailyBudget: Math.max(0, dailyBudget),
      remainingDays,
      totalRemaining: Math.max(0, totalRemaining),
      spentToday,
      canSpendToday,
    };
  }

  /**
   * Calculate spending percentage for a category
   */
  static async getCategorySpendingPercentage(categoryId: number): Promise<number> {
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth() + 1;

    const budget = await databaseService.getBudget(categoryId, month, year);
    if (!budget || budget.monthlyLimit === 0) return 0;

    const spent = await databaseService.getTotalSpentByCategory(categoryId, month, year);
    return (spent / budget.monthlyLimit) * 100;
  }

  /**
   * Check if budget warning should be triggered
   * Returns: null (no warning), 80 (80% warning), 100 (exceeded)
   */
  static async checkBudgetWarning(categoryId: number): Promise<80 | 100 | null> {
    const percentage = await this.getCategorySpendingPercentage(categoryId);
    
    if (percentage >= 100) return 100;
    if (percentage >= 80) return 80;
    return null;
  }

  /**
   * Get all category spending for current month
   */
  static async getAllCategorySpending() {
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth() + 1;

    const categories = await databaseService.getAllCategories();
    const budgets = await databaseService.getAllBudgetsForMonth(month, year);

    const categorySpending = await Promise.all(
      categories.map(async (category) => {
        const spent = await databaseService.getTotalSpentByCategory(category.id, month, year);
        const budget = budgets.find(b => b.categoryId === category.id);
        const limit = budget?.monthlyLimit || 0;
        const percentage = limit > 0 ? (spent / limit) * 100 : 0;

        return {
          category,
          spent,
          budget: limit,
          percentage,
          isOverBudget: percentage >= 100,
        };
      })
    );

    return categorySpending;
  }
}
