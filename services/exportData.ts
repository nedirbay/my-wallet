import { Expense } from '@/types';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { databaseService } from './database';

export class ExportService {
  /**
   * Export all expenses to CSV format
   */
  static async exportToCSV(month?: number, year?: number): Promise<string> {
    const categories = await databaseService.getAllCategories();
    const categoryMap = new Map(categories.map(c => [c.id, c]));

    let expenses: Expense[];
    if (month && year) {
      const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
      const lastDay = new Date(year, month, 0).getDate();
      const endDate = `${year}-${String(month).padStart(2, '0')}-${lastDay}`;
      expenses = await databaseService.getExpensesByDateRange(startDate, endDate);
    } else {
      // Export all expenses
      const today = new Date();
      expenses = await databaseService.getExpensesByDateRange('2020-01-01', today.toISOString().split('T')[0]);
    }

    // CSV header
    let csv = 'Sene,Kategoriýa,Mukdar (TMT),Tegelek,Tygşyt,Düşündiriş\n';

    // CSV rows
    expenses.forEach(expense => {
      const category = categoryMap.get(expense.categoryId);
      const categoryName = category?.name || 'Unknown';
      const rounded = expense.isRoundedUp ? 'Hawa' : 'Ýok';
      const savings = expense.roundedSavings?.toFixed(2) || '0.00';
      const description = (expense.description || '').replace(/,/g, ';'); // Replace commas to avoid CSV issues

      csv += `${expense.date},${categoryName},${expense.amount.toFixed(2)},${rounded},${savings},"${description}"\n`;
    });

    return csv;
  }

  /**
   * Save CSV to file and share
   */
  static async saveAndShareCSV(month?: number, year?: number): Promise<void> {
    const csv = await this.exportToCSV(month, year);
    
    const fileName = month && year 
      ? `mywallet_${year}_${String(month).padStart(2, '0')}.csv`
      : `mywallet_all_expenses.csv`;
    
    const fileUri = `${FileSystem.documentDirectory!}${fileName}`;

    await FileSystem.writeAsStringAsync(fileUri, csv);

    const canShare = await Sharing.isAvailableAsync();
    if (canShare) {
      await Sharing.shareAsync(fileUri, {
        mimeType: 'text/csv',
        dialogTitle: 'Çykdajylary eksport et',
        UTI: 'public.comma-separated-values-text',
      });
    } else {
      console.warn('Sharing is not available on this device');
    }
  }

  /**
   * Generate monthly report as formatted text
   */
  static async generateMonthlyReport(month: number, year: number): Promise<string> {
    const settings = await databaseService.getSettings();
    const categories = await databaseService.getAllCategories();
    
    const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
    const lastDay = new Date(year, month, 0).getDate();
    const endDate = `${year}-${String(month).padStart(2, '0')}-${lastDay}`;
    const expenses = await databaseService.getExpensesByDateRange(startDate, endDate);

    const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
    const totalSavings = expenses.reduce((sum, e) => sum + (e.roundedSavings || 0), 0);

    let report = `MyWallet - Aýlyk Hasabat\n`;
    report += `${'='.repeat(40)}\n`;
    report += `Aý: ${month}/${year}\n\n`;
    report += `Aýlyk Girdeji: ${settings.monthlyIncome.toFixed(2)} TMT\n`;
    report += `Kesgitlenen Çykdajylar: ${settings.fixedExpenses.toFixed(2)} TMT\n`;
    report += `Jemi Harç: ${totalExpenses.toFixed(2)} TMT\n`;
    report += `Tegeleklemekden Tygşyt: ${totalSavings.toFixed(2)} TMT\n`;
    report += `Galyndy: ${(settings.monthlyIncome - settings.fixedExpenses - totalExpenses).toFixed(2)} TMT\n\n`;

    report += `Kategoriýa boýunça Çykdajylar:\n`;
    report += `${'-'.repeat(40)}\n`;

    for (const category of categories) {
      const categoryExpenses = expenses.filter(e => e.categoryId === category.id);
      const categoryTotal = categoryExpenses.reduce((sum, e) => sum + e.amount, 0);
      
      if (categoryTotal > 0) {
        const percentage = (categoryTotal / totalExpenses) * 100;
        report += `${category.icon} ${category.name}: ${categoryTotal.toFixed(2)} TMT (${percentage.toFixed(1)}%)\n`;
      }
    }

    return report;
  }

  /**
   * Save and share monthly report
   */
  static async saveAndShareMonthlyReport(month: number, year: number): Promise<void> {
    const report = await this.generateMonthlyReport(month, year);
    
    const fileName = `mywallet_report_${year}_${String(month).padStart(2, '0')}.txt`;
    const fileUri = `${FileSystem.documentDirectory!}${fileName}`;

    await FileSystem.writeAsStringAsync(fileUri, report);

    const canShare = await Sharing.isAvailableAsync();
    if (canShare) {
      await Sharing.shareAsync(fileUri);
    }
  }
}
