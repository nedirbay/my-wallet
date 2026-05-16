// Type definitions for MyWallet app

export enum CategoryType {
  NECESSARY = 'necessary',
  DISCRETIONARY = 'discretionary',
  SAVINGS = 'savings',
  INCOME = 'income',
}

export enum ExpenseType {
  FOOD = "FOOD",
  RENT = "RENT",
  UTILITIES = "UTILITIES",
  CAFE = "CAFE",
  CINEMA = "CINEMA",
  CLOTHES = "CLOTHES",
  TRANSPORT = "TRANSPORT",
  HEALTHCARE = "HEALTHCARE",
  EDUCATION = "EDUCATION",
  ENTERTAINMENT = "ENTERTAINMENT",
  OTHER = "OTHER",
}

export enum GoalStatus {
  ACTIVE = "ACTIVE",
  COMPLETED = "COMPLETED",
  CANCELLED = "CANCELLED",
}

export enum RecurringFrequency {
  DAILY = "DAILY",
  WEEKLY = "WEEKLY",
  MONTHLY = "MONTHLY",
  YEARLY = "YEARLY",
}

export interface Category {
  id: number;
  name: string;
  type: CategoryType;
  expenseType: ExpenseType;
  icon: string;
  color: string;
  createdAt: string;
}

export interface Expense {
  id: number;
  amount: number;
  roundedAmount?: number; // Amount after rounding up
  categoryId: number;
  description: string;
  date: string;
  isRoundedUp: boolean;
  roundedSavings?: number; // Amount saved through rounding
  createdAt: string;
  updatedAt: string;
}

export interface Budget {
  id: number;
  categoryId: number;
  monthlyLimit: number;
  month: number;
  year: number;
  createdAt: string;
  updatedAt: string;
}

export interface Goal {
  id: number;
  name: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: string;
  status: GoalStatus;
  icon: string;
  color: string;
  createdAt: string;
  updatedAt: string;
}

export interface GoalContribution {
  id: number;
  goalId: number;
  amount: number;
  date: string;
  note?: string;
}

export interface RecurringPayment {
  id: number;
  name: string;
  amount: number;
  categoryId: number;
  frequency: RecurringFrequency;
  nextPaymentDate: string;
  isActive: boolean;
  notificationEnabled: boolean;
  lastUsedDate?: string; // Track last use to identify unused subscriptions
  createdAt: string;
  updatedAt: string;
}

export interface Settings {
  id: number;
  monthlyIncome: number;
  fixedExpenses: number; // Rent, utilities that don't change
  roundingUpEnabled: boolean;
  pinCode?: string;
  biometricEnabled: boolean;
  notificationsEnabled: boolean;
  theme: "light" | "dark";
  currency: string;
  language: string;
  updatedAt: string;
}

export interface DailyBudget {
  date: string;
  availableToday: number;
  totalSpentToday: number;
  remainingDaysInMonth: number;
  totalRemainingBudget: number;
}

export interface CategorySpending {
  category: Category;
  spent: number;
  budget: number;
  percentage: number;
  isOverBudget: boolean;
}

export interface MonthlyReport {
  month: number;
  year: number;
  totalIncome: number;
  totalExpenses: number;
  totalSavings: number;
  categoryBreakdown: CategorySpending[];
  topExpenses: Expense[];
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlockedAt?: string;
  progress: number; // 0-100
  threshold: number;
}
