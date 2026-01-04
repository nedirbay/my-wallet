import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/useColorScheme';
import { useExpenses } from '@/hooks/useExpenses';
import { CategoryType } from '@/types';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type DateRange = 'day' | 'week' | 'month' | 'year';
type FilterType = 'all' | 'expense' | 'income';

export default function ExpensesScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  
  const [dateRange, setDateRange] = useState<DateRange>('month');
  const [filterType, setFilterType] = useState<FilterType>('all');
  
  // Calculate date range
  const today = new Date();
  let startDate = '';
  let endDate = today.toISOString().split('T')[0];

  const getStartOfWeek = (date: Date) => {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1); // adjust when day is sunday
    return new Date(d.setDate(diff));
  };

  switch (dateRange) {
    case 'day':
      startDate = endDate;
      break;
    case 'week':
      startDate = getStartOfWeek(today).toISOString().split('T')[0];
      break;
    case 'month':
      startDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-01`;
      break;
    case 'year':
      startDate = `${today.getFullYear()}-01-01`;
      break;
  }

  const { expenses, categories, refreshExpenses } = useExpenses(startDate, endDate);

  useFocusEffect(
    useCallback(() => {
      refreshExpenses();
    }, [refreshExpenses])
  );

  // Filter expenses by type
  const filteredExpenses = expenses.filter(expense => {
    if (filterType === 'all') return true;
    
    // Find category to check type
    const category = categories.find(c => c.id === expense.categoryId);
    if (!category) return false;

    if (filterType === 'income') {
      return category.type === CategoryType.INCOME;
    } else {
      // Expense includes NECESSARY, DISCRETIONARY, SAVINGS (technically savings is an outlay)
      return category.type !== CategoryType.INCOME;
    }
  });

  // Calculate totals
  const totalIncome = filteredExpenses.reduce((sum, e) => {
    const cat = categories.find(c => c.id === e.categoryId);
    return sum + (cat?.type === CategoryType.INCOME ? e.amount : 0);
  }, 0);

  const totalExpense = filteredExpenses.reduce((sum, e) => {
    const cat = categories.find(c => c.id === e.categoryId);
    return sum + (cat?.type !== CategoryType.INCOME ? e.amount : 0);
  }, 0);

  const balance = totalIncome - totalExpense;

  // Group by date
  const groupedExpenses: Record<string, typeof expenses> = {};
  filteredExpenses.forEach(expense => {
    if (!groupedExpenses[expense.date]) {
      groupedExpenses[expense.date] = [];
    }
    groupedExpenses[expense.date].push(expense);
  });

  const dates = Object.keys(groupedExpenses).sort().reverse();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      {/* Filters Header */}
      <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        {/* Date Range Tabs */}
        <View style={styles.rangeTabs}>
          {(['day', 'week', 'month', 'year'] as DateRange[]).map((range) => (
            <Pressable
              key={range}
              style={[
                styles.rangeTab,
                dateRange === range && { backgroundColor: colors.tint },
              ]}
              onPress={() => setDateRange(range)}
            >
              <Text style={[
                styles.rangeTabText,
                { color: dateRange === range ? '#fff' : colors.text }
              ]}>
                {range === 'day' ? 'Gün' : range === 'week' ? 'Hepde' : range === 'month' ? 'Aý' : 'Ýyl'}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Type Filter Tabs */}
        <View style={styles.typeTabs}>
          {(['all', 'expense', 'income'] as FilterType[]).map((type) => (
            <Pressable
              key={type}
              style={[
                styles.typeTab,
                filterType === type && { borderBottomColor: colors.tint, borderBottomWidth: 2 },
              ]}
              onPress={() => setFilterType(type)}
            >
              <Text style={[
                styles.typeTabText,
                { color: filterType === type ? colors.tint : colors.icon }
              ]}>
                {type === 'all' ? 'Ählisi' : type === 'expense' ? 'Çykdajylar' : 'Girdejiler'}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Balance Summary */}
        <View style={styles.summaryContainer}>
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryLabel, { color: colors.icon }]}>Jemi Girdeji</Text>
            <Text style={[styles.summaryAmount, { color: '#10B981' }]}>+{totalIncome.toFixed(2)}</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
             <Text style={[styles.summaryLabel, { color: colors.icon }]}>Jemi Çykdajy</Text>
             <Text style={[styles.summaryAmount, { color: colors.text }]}>{totalExpense.toFixed(2)}</Text>
          </View>
        </View>
      </View>

      {/* Expenses List */}
      <ScrollView style={styles.listContainer}>
        {dates.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={[styles.emptyText, { color: colors.icon }]}>Maglumat ýok</Text>
          </View>
        ) : (
          dates.map(date => {
            const dayExpenses = groupedExpenses[date];
            const formattedDate = new Date(date).toLocaleDateString('tr', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            });

            return (
              <View key={date} style={styles.dateGroup}>
                <View style={styles.dateHeader}>
                  <Text style={[styles.dateText, { color: colors.text }]}>{formattedDate}</Text>
                </View>

                {dayExpenses.map((expense) => {
                  const category = categories.find(c => c.id === expense.categoryId);
                  const isIncome = category?.type === CategoryType.INCOME;
                  const icon = category?.icon ? String(category.icon) : '💰';
                  const name = category?.name ? String(category.name) : 'Unknown';

                  return (
                    <Pressable
                      key={String(expense.id)}
                      style={[styles.expenseCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                      onPress={() => router.push({ pathname: '/edit-transaction', params: { id: expense.id.toString() } })}
                    >
                      <View style={styles.expenseLeft}>
                        <Text style={styles.categoryIcon}>{icon}</Text>
                        <View>
                          <Text style={[styles.categoryName, { color: colors.text }]}>
                            {name}
                          </Text>
                          {expense.description ? (
                            <Text style={[styles.description, { color: colors.icon }]}>
                              {String(expense.description)}
                            </Text>
                          ) : null}
                          {expense.isRoundedUp ? (
                            <Text style={[styles.roundingBadge, { color: colors.success }]}>
                              💚 Tegelek: +{Number(expense.roundedSavings || 0).toFixed(2)} TMT tygşyt
                            </Text>
                          ) : null}
                        </View>
                      </View>
                      <Text style={[
                        styles.amount, 
                        { color: isIncome ? '#10B981' : colors.text }
                      ]}>
                        {isIncome ? '+' : ''}{Number(expense.amount).toFixed(2)} TMT
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            );
          })
        )}
        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 16,
    borderBottomWidth: 1,
    paddingBottom: 8,
  },
  rangeTabs: {
    flexDirection: 'row',
    backgroundColor: 'rgba(0,0,0,0.05)',
    borderRadius: 12,
    marginBottom: 16,
    padding: 2,
  },
  rangeTab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 10,
  },
  rangeTabText: {
    fontSize: 14,
    fontWeight: '500',
  },
  typeTabs: {
    flexDirection: 'row',
    marginBottom: 16,
    justifyContent: 'space-around',
  },
  typeTab: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  typeTabText: {
    fontSize: 16,
    fontWeight: '600',
  },
  summaryContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(0,0,0,0.03)',
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryDivider: {
    width: 1,
    backgroundColor: '#ccc',
    marginHorizontal: 12,
  },
  summaryLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  summaryAmount: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  listContainer: {
    flex: 1,
    padding: 16,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 100,
  },
  emptyText: {
    fontSize: 16,
  },
  dateGroup: {
    marginBottom: 24,
  },
  dateHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  dateText: {
    fontSize: 16,
    fontWeight: '600',
  },
  expenseCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  expenseLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  categoryIcon: {
    fontSize: 32,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  description: {
    fontSize: 12,
    marginTop: 2,
  },
  roundingBadge: {
    fontSize: 11,
    marginTop: 4,
  },
  amount: {
    fontSize: 18,
    fontWeight: 'bold',
  },
});
