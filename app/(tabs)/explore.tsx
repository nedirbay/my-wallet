import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/useColorScheme';
import { useExpenses } from '@/hooks/useExpenses';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ExpensesScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const [filterCategory, setFilterCategory] = useState<number | null>(null);
  
  // Get current month expenses
  const today = new Date();
  const startDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-01`;
  const endDate = today.toISOString().split('T')[0];
  const { expenses, categories } = useExpenses(startDate, endDate);

  // Filter expenses
  const filteredExpenses = filterCategory
    ? expenses.filter(e => e.categoryId === filterCategory)
    : expenses;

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
      {/* Category Filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterContainer}
        contentContainerStyle={styles.filterContent}
      >
        <Pressable
          style={[
            styles.filterChip,
            { backgroundColor: !filterCategory ? colors.tint : colors.card, borderColor: colors.border },
          ]}
          onPress={() => setFilterCategory(null)}
        >
          <Text style={[styles.filterText, { color: !filterCategory ? '#fff' : colors.text }]}>
            Ählisi
          </Text>
        </Pressable>
        {categories.map(category => (
          <Pressable
            key={category.id}
            style={[
              styles.filterChip,
              {
                backgroundColor: filterCategory === category.id ? colors.tint : colors.card,
                borderColor: colors.border,
              },
            ]}
            onPress={() => setFilterCategory(category.id)}
          >
            <Text
              style={[
                styles.filterText,
                { color: filterCategory === category.id ? '#fff' : colors.text },
              ]}
            >
              {category.icon} {category.name}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* Expenses List */}
      <ScrollView style={styles.listContainer}>
        {dates.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={[styles.emptyText, { color: colors.icon }]}>Çykdajy ýok</Text>
          </View>
        ) : (
          dates.map(date => {
            const dayExpenses = groupedExpenses[date];
            const dayTotal = dayExpenses.reduce((sum, e) => sum + e.amount, 0);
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
                  <Text style={[styles.dateTotalText, { color: colors.icon }]}>
                    {dayTotal.toFixed(2)} TMT
                  </Text>
                </View>

                {dayExpenses.map((expense) => {
                  const category = categories.find(c => c.id === expense.categoryId);
                  return (
                    <View
                      key={String(expense.id)}
                      style={[styles.expenseCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                    >
                      <View style={styles.expenseLeft}>
                        <Text style={styles.categoryIcon}>{category?.icon || '💰'}</Text>
                        <View>
                          <Text style={[styles.categoryName, { color: colors.text }]}>
                            {category?.name || 'Unknown'}
                          </Text>
                          {expense.description && (
                            <Text style={[styles.description, { color: colors.icon }]}>
                              {expense.description}
                            </Text>
                          )}
                          {expense.isRoundedUp && (
                            <Text style={[styles.roundingBadge, { color: colors.success }]}>
                              💚 Tegelek: +{expense.roundedSavings?.toFixed(2)} TMT tygşyt
                            </Text>
                          )}
                        </View>
                      </View>
                      <Text style={[styles.amount, { color: colors.text }]}>
                        {expense.amount.toFixed(2)} TMT
                      </Text>
                    </View>
                  );
                })}
              </View>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  filterContainer: {
    maxHeight: 60,
    borderBottomWidth: 1,
  },
  filterContent: {
    padding: 12,
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  filterText: {
    fontSize: 14,
    fontWeight: '500',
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
  dateTotalText: {
    fontSize: 14,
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
