/**
 * Rounding up service for automatic savings
 * Rounds up expense amounts to the nearest whole number
 * and saves the difference
 */

export class RoundingUpService {
  /**
   * Calculate rounded amount and savings
   * Example: 18.50 TMT -> rounds to 20 TMT, saves 1.50 TMT
   */
  static calculateRounding(amount: number): { roundedAmount: number; savings: number } {
    const roundedAmount = Math.ceil(amount);
    const savings = roundedAmount - amount;
    
    return {
      roundedAmount,
      savings: Number(savings.toFixed(2)),
    };
  }

  /**
   * Apply rounding to an expense amount
   */
  static applyRounding(amount: number, isEnabled: boolean): {
    finalAmount: number;
    displayAmount: number;
    roundedSavings: number;
    isRoundedUp: boolean;
  } {
    if (!isEnabled || amount === Math.ceil(amount)) {
      // No rounding needed if disabled or already whole number
      return {
        finalAmount: amount,
        displayAmount: amount,
        roundedSavings: 0,
        isRoundedUp: false,
      };
    }

    const { roundedAmount, savings } = this.calculateRounding(amount);

    return {
      finalAmount: amount, // Actual amount spent
      displayAmount: roundedAmount, // What user sees
      roundedSavings: savings,
      isRoundedUp: true,
    };
  }

  /**
   * Get total savings from rounding up over a period
   */
  static calculateTotalSavings(expenses: Array<{ roundedSavings?: number }>): number {
    return expenses.reduce((total, expense) => {
      return total + (expense.roundedSavings || 0);
    }, 0);
  }
}
