import { Budget, Category, CategoryType, Expense, ExpenseType, Goal, GoalContribution, GoalStatus, RecurringPayment, Settings } from '@/types';
import * as SQLite from 'expo-sqlite';

const DATABASE_NAME = 'mywallet.db';

class DatabaseService {
  private db: SQLite.SQLiteDatabase | null = null;

  async initialize(): Promise<void> {
    try {
      this.db = await SQLite.openDatabaseAsync(DATABASE_NAME);
      await this.createTables();
      await this.insertDefaultCategories();
      await this.insertDefaultSettings();
    } catch (error) {
      console.error('Failed to initialize database:', error);
      throw error;
    }
  }

  private async createTables(): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    // Categories table
    await this.db.execAsync(`
      CREATE TABLE IF NOT EXISTS categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        type TEXT NOT NULL,
        expenseType TEXT NOT NULL,
        icon TEXT NOT NULL,
        color TEXT NOT NULL,
        createdAt TEXT DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Expenses table
    await this.db.execAsync(`
      CREATE TABLE IF NOT EXISTS expenses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        amount REAL NOT NULL,
        roundedAmount REAL,
        categoryId INTEGER NOT NULL,
        description TEXT,
        date TEXT NOT NULL,
        isRoundedUp INTEGER DEFAULT 0,
        roundedSavings REAL DEFAULT 0,
        createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
        updatedAt TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (categoryId) REFERENCES categories (id)
      );
    `);

    // Budgets table
    await this.db.execAsync(`
      CREATE TABLE IF NOT EXISTS budgets (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        categoryId INTEGER NOT NULL,
        monthlyLimit REAL NOT NULL,
        month INTEGER NOT NULL,
        year INTEGER NOT NULL,
        createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
        updatedAt TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (categoryId) REFERENCES categories (id),
        UNIQUE(categoryId, month, year)
      );
    `);

    // Goals table
    await this.db.execAsync(`
      CREATE TABLE IF NOT EXISTS goals (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        targetAmount REAL NOT NULL,
        currentAmount REAL DEFAULT 0,
        targetDate TEXT NOT NULL,
        status TEXT DEFAULT 'ACTIVE',
        icon TEXT NOT NULL,
        color TEXT NOT NULL,
        createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
        updatedAt TEXT DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Goal Contributions table
    await this.db.execAsync(`
      CREATE TABLE IF NOT EXISTS goal_contributions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        goalId INTEGER NOT NULL,
        amount REAL NOT NULL,
        date TEXT NOT NULL,
        note TEXT,
        FOREIGN KEY (goalId) REFERENCES goals (id)
      );
    `);

    // Recurring Payments table
    await this.db.execAsync(`
      CREATE TABLE IF NOT EXISTS recurring_payments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        amount REAL NOT NULL,
        categoryId INTEGER NOT NULL,
        frequency TEXT NOT NULL,
        nextPaymentDate TEXT NOT NULL,
        isActive INTEGER DEFAULT 1,
        notificationEnabled INTEGER DEFAULT 1,
        lastUsedDate TEXT,
        createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
        updatedAt TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (categoryId) REFERENCES categories (id)
      );
    `);

    // Settings table
    await this.db.execAsync(`
      CREATE TABLE IF NOT EXISTS settings (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        monthlyIncome REAL DEFAULT 0,
        fixedExpenses REAL DEFAULT 0,
        roundingUpEnabled INTEGER DEFAULT 0,
        pinCode TEXT,
        biometricEnabled INTEGER DEFAULT 0,
        notificationsEnabled INTEGER DEFAULT 1,
        theme TEXT DEFAULT 'light',
        currency TEXT DEFAULT 'TMT',
        language TEXT DEFAULT 'tk',
        updatedAt TEXT DEFAULT CURRENT_TIMESTAMP
      );
    `);

    console.log('Database tables created successfully');
  }

  private async insertDefaultCategories(): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    const defaultCategories = [
      // NECESSARY
      { name: 'Iýmit', type: CategoryType.NECESSARY, expenseType: ExpenseType.FOOD, icon: '🍽️', color: '#10B981' },
      { name: 'Kärende', type: CategoryType.NECESSARY, expenseType: ExpenseType.RENT, icon: '🏠', color: '#059669' },
      { name: 'Kommunal tölegler', type: CategoryType.NECESSARY, expenseType: ExpenseType.UTILITIES, icon: '💡', color: '#047857' },
      { name: 'Transport', type: CategoryType.NECESSARY, expenseType: ExpenseType.TRANSPORT, icon: '🚗', color: '#065F46' },
      { name: 'Saglyk', type: CategoryType.NECESSARY, expenseType: ExpenseType.HEALTHCARE, icon: '🏥', color: '#064E3B' },
      
      // DISCRETIONARY
      { name: 'Kafe we restoran', type: CategoryType.DISCRETIONARY, expenseType: ExpenseType.CAFE, icon: '☕', color: '#F59E0B' },
      { name: 'Kino we güýmenje', type: CategoryType.DISCRETIONARY, expenseType: ExpenseType.ENTERTAINMENT, icon: '🎬', color: '#D97706' },
      { name: 'Eşik', type: CategoryType.DISCRETIONARY, expenseType: ExpenseType.CLOTHES, icon: '👔', color: '#B45309' },
      
      // SAVINGS
      { name: 'Tygşyt', type: CategoryType.SAVINGS, expenseType: ExpenseType.OTHER, icon: '💰', color: '#3B82F6' },
      { name: 'Maýa goýum', type: CategoryType.SAVINGS, expenseType: ExpenseType.OTHER, icon: '📈', color: '#2563EB' },

      // INCOME
      { name: 'Aýlyk', type: CategoryType.INCOME, expenseType: ExpenseType.OTHER, icon: '💵', color: '#10B981' },
      { name: 'Goşmaça gazanç', type: CategoryType.INCOME, expenseType: ExpenseType.OTHER, icon: '🤝', color: '#34D399' },
      { name: 'Sowgat', type: CategoryType.INCOME, expenseType: ExpenseType.OTHER, icon: '🎁', color: '#6EE7B7' },
      { name: 'Başga', type: CategoryType.INCOME, expenseType: ExpenseType.OTHER, icon: '✨', color: '#A7F3D0' },
    ];

    for (const category of defaultCategories) {
      // Check if category exists
      const existing = await this.db.getFirstAsync(
        'SELECT id FROM categories WHERE name = ? AND type = ?',
        [category.name, category.type]
      );

      if (!existing) {
        await this.db.runAsync(
          'INSERT INTO categories (name, type, expenseType, icon, color) VALUES (?, ?, ?, ?, ?)',
          [category.name, category.type, category.expenseType, category.icon, category.color]
        );
        console.log(`Inserted category: ${category.name}`);
      }
    }
  }

  private async insertDefaultSettings(): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    const existingSettings = await this.db.getAllAsync('SELECT * FROM settings WHERE id = 1');
    if (existingSettings.length > 0) {
      console.log('Settings already exist, skipping insertion');
      return;
    }

    await this.db.runAsync(
      'INSERT INTO settings (id, monthlyIncome, fixedExpenses, roundingUpEnabled, theme, currency, language) VALUES (1, 0, 0, 0, ?, ?, ?)',
      ['light', 'TMT', 'tk']
    );

    console.log('Default settings inserted');
  }

  // CATEGORY OPERATIONS
  async getAllCategories(): Promise<Category[]> {
    if (!this.db) throw new Error('Database not initialized');
    const result = await this.db.getAllAsync('SELECT * FROM categories ORDER BY type, name');
    return result as Category[];
  }

  async getCategoriesByType(type: CategoryType): Promise<Category[]> {
    if (!this.db) throw new Error('Database not initialized');
    const result = await this.db.getAllAsync('SELECT * FROM categories WHERE type = ? ORDER BY name', [type]);
    return result as Category[];
  }

  // EXPENSE OPERATIONS
  async addExpense(expense: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>): Promise<number> {
    if (!this.db) throw new Error('Database not initialized');
    const result = await this.db.runAsync(
      'INSERT INTO expenses (amount, roundedAmount, categoryId, description, date, isRoundedUp, roundedSavings) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [
        expense.amount,
        expense.roundedAmount || null,
        expense.categoryId,
        expense.description || '',
        expense.date,
        expense.isRoundedUp ? 1 : 0,
        expense.roundedSavings || 0,
      ]
    );
    return result.lastInsertRowId;
  }

  async getExpensesByDateRange(startDate: string, endDate: string): Promise<Expense[]> {
    if (!this.db) throw new Error('Database not initialized');
    const result = await this.db.getAllAsync(
      'SELECT * FROM expenses WHERE date BETWEEN ? AND ? ORDER BY date DESC',
      [startDate, endDate]
    );
    return result as Expense[];
  }

  async getExpensesByCategory(categoryId: number, month: number, year: number): Promise<Expense[]> {
    if (!this.db) throw new Error('Database not initialized');
    const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
    const endDate = `${year}-${String(month).padStart(2, '0')}-31`;
    const result = await this.db.getAllAsync(
      'SELECT * FROM expenses WHERE categoryId = ? AND date BETWEEN ? AND ? ORDER BY date DESC',
      [categoryId, startDate, endDate]
    );
    return result as Expense[];
  }

  async getExpenseById(id: number): Promise<Expense | null> {
    if (!this.db) throw new Error('Database not initialized');
    const result = await this.db.getFirstAsync<Expense>('SELECT * FROM expenses WHERE id = ?', [id]);
    return result || null;
  }

  async updateExpense(id: number, updates: Partial<Expense>): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');
    const fields = Object.keys(updates).filter(k => k !== 'id');
    const values = fields.map(k => updates[k as keyof Expense]);
    const setClause = fields.map(f => `${f} = ?`).join(', ');
    await this.db.runAsync(
      `UPDATE expenses SET ${setClause}, updatedAt = CURRENT_TIMESTAMP WHERE id = ?`,
      [...values, id]
    );
  }

  async deleteExpense(id: number): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');
    await this.db.runAsync('DELETE FROM expenses WHERE id = ?', [id]);
  }

  async getTotalSpentByCategory(categoryId: number, month: number, year: number): Promise<number> {
    if (!this.db) throw new Error('Database not initialized');
    const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
    const endDate = `${year}-${String(month).padStart(2, '0')}-31`;
    const result = await this.db.getFirstAsync<{ total: number }>(
      'SELECT COALESCE(SUM(amount), 0) as total FROM expenses WHERE categoryId = ? AND date BETWEEN ? AND ?',
      [categoryId, startDate, endDate]
    );
    return result?.total || 0;
  }

  // BUDGET OPERATIONS
  async setBudget(categoryId: number, monthlyLimit: number, month: number, year: number): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');
    await this.db.runAsync(
      `INSERT INTO budgets (categoryId, monthlyLimit, month, year) VALUES (?, ?, ?, ?)
       ON CONFLICT(categoryId, month, year) DO UPDATE SET monthlyLimit = ?, updatedAt = CURRENT_TIMESTAMP`,
      [categoryId, monthlyLimit, month, year, monthlyLimit]
    );
  }

  async getBudget(categoryId: number, month: number, year: number): Promise<Budget | null> {
    if (!this.db) throw new Error('Database not initialized');
    const result = await this.db.getFirstAsync<Budget>(
      'SELECT * FROM budgets WHERE categoryId = ? AND month = ? AND year = ?',
      [categoryId, month, year]
    );
    return result || null;
  }

  async getAllBudgetsForMonth(month: number, year: number): Promise<Budget[]> {
    if (!this.db) throw new Error('Database not initialized');
    const result = await this.db.getAllAsync(
      'SELECT * FROM budgets WHERE month = ? AND year = ?',
      [month, year]
    );
    return result as Budget[];
  }

  // GOAL OPERATIONS
  async addGoal(goal: Omit<Goal, 'id' | 'createdAt' | 'updatedAt' | 'currentAmount'>): Promise<number> {
    if (!this.db) throw new Error('Database not initialized');
    const result = await this.db.runAsync(
      'INSERT INTO goals (name, targetAmount, targetDate, status, icon, color) VALUES (?, ?, ?, ?, ?, ?)',
      [goal.name, goal.targetAmount, goal.targetDate, goal.status, goal.icon, goal.color]
    );
    return result.lastInsertRowId;
  }

  async getAllGoals(): Promise<Goal[]> {
    if (!this.db) throw new Error('Database not initialized');
    const result = await this.db.getAllAsync('SELECT * FROM goals ORDER BY createdAt DESC');
    return result as Goal[];
  }

  async addGoalContribution(contribution: Omit<GoalContribution, 'id'>): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');
    await this.db.runAsync(
      'INSERT INTO goal_contributions (goalId, amount, date, note) VALUES (?, ?, ?, ?)',
      [contribution.goalId, contribution.amount, contribution.date, contribution.note || '']
    );
    // Update goal's current amount
    await this.db.runAsync(
      'UPDATE goals SET currentAmount = currentAmount + ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?',
      [contribution.amount, contribution.goalId]
    );
  }

  async updateGoalStatus(goalId: number, status: GoalStatus): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');
    await this.db.runAsync(
      'UPDATE goals SET status = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?',
      [status, goalId]
    );
  }

  // RECURRING PAYMENT OPERATIONS
  async addRecurringPayment(payment: Omit<RecurringPayment, 'id' | 'createdAt' | 'updatedAt'>): Promise<number> {
    if (!this.db) throw new Error('Database not initialized');
    const result = await this.db.runAsync(
      'INSERT INTO recurring_payments (name, amount, categoryId, frequency, nextPaymentDate, isActive, notificationEnabled) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [
        payment.name,
        payment.amount,
        payment.categoryId,
        payment.frequency,
        payment.nextPaymentDate,
        payment.isActive ? 1 : 0,
        payment.notificationEnabled ? 1 : 0,
      ]
    );
    return result.lastInsertRowId;
  }

  async getAllRecurringPayments(): Promise<RecurringPayment[]> {
    if (!this.db) throw new Error('Database not initialized');
    const result = await this.db.getAllAsync('SELECT * FROM recurring_payments ORDER BY nextPaymentDate');
    return result as RecurringPayment[];
  }

  async updateRecurringPaymentLastUsed(id: number, lastUsedDate: string): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');
    await this.db.runAsync(
      'UPDATE recurring_payments SET lastUsedDate = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?',
      [lastUsedDate, id]
    );
  }

  // SETTINGS OPERATIONS
  async getSettings(): Promise<Settings> {
    if (!this.db) throw new Error('Database not initialized');
    const result = await this.db.getFirstAsync<Settings>('SELECT * FROM settings WHERE id = 1');
    if (!result) throw new Error('Settings not found');
    return result;
  }

  async updateSettings(updates: Partial<Settings>): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');
    const fields = Object.keys(updates).filter(k => k !== 'id');
    const values = fields.map(k => updates[k as keyof Settings]);
    const setClause = fields.map(f => `${f} = ?`).join(', ');
    await this.db.runAsync(
      `UPDATE settings SET ${setClause}, updatedAt = CURRENT_TIMESTAMP WHERE id = 1`,
      values
    );
  }
}

export const databaseService = new DatabaseService();
