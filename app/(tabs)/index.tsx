import { Colors } from '@/constants/theme';
import { useBudget } from '@/hooks/useBudget';
import { useColorScheme } from '@/hooks/useColorScheme';
import { useExpenses } from '@/hooks/useExpenses';
import { databaseService } from '@/services/database';
import { RecurringPayment } from '@/types';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function HomeScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { dailyBudget, categorySpending, refreshBudget } = useBudget();
  const [refreshing, setRefreshing] = useState(false);
  const [upcomingPayments, setUpcomingPayments] = useState<RecurringPayment[]>([]);
  const today = new Date().toISOString().split('T')[0];
  const { expenses, refreshExpenses } = useExpenses(today, today);

  useFocusEffect(
    useCallback(() => {
      refreshBudget();
      loadUpcomingPayments();
      refreshExpenses();
    }, [])
  );


  const loadUpcomingPayments = async () => {
    const payments = await databaseService.getAllRecurringPayments();
    const upcoming = payments
      .filter(p => p.isActive)
      .sort((a, b) => a.nextPaymentDate.localeCompare(b.nextPaymentDate))
      .slice(0, 3);
    setUpcomingPayments(upcoming);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([refreshBudget(), loadUpcomingPayments()]);
    setRefreshing(false);
  };

  const todaySpent = expenses.reduce((sum, e) => sum + e.amount, 0);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
      {/* Daily Budget Card */}
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.label, { color: colors.icon }]}>Şu gün harçlap bilersiňiz</Text>
        <Text style={[styles.bigAmount, { color: colors.tint }]}>
          {dailyBudget?.canSpendToday.toFixed(2) || '0.00'} TMT
        </Text>
        <View style={styles.row}>
          <View style={styles.stat}>
            <Text style={[styles.statLabel, { color: colors.icon }]}>Günlük býudjet</Text>
            <Text style={[styles.statValue, { color: colors.text }]}>
              {dailyBudget?.dailyBudget.toFixed(2) || '0.00'} TMT
            </Text>
          </View>
          <View style={styles.stat}>
            <Text style={[styles.statLabel, { color: colors.icon }]}>Şu gün harçlanan</Text>
            <Text style={[styles.statValue, { color: colors.text }]}>
              {todaySpent.toFixed(2)} TMT
            </Text>
          </View>
        </View>
        <Text style={[styles.smallText, { color: colors.icon }]}>
          {dailyBudget?.remainingDays || 0} gün galdy
        </Text>
      </View>

      {/* Quick Add Button */}
      <Pressable
        style={[styles.addButton, { backgroundColor: colors.tint }]}
        onPress={() => router.push('/add-expense')}
      >
        <Text style={styles.addButtonText}>+ Amal goş</Text>
      </Pressable>

      {/* Category Budget Overview */}
      <Text style={[styles.sectionTitle, { color: colors.text }]}>Kategoriýalar</Text>
      {categorySpending
        .filter(cs => cs.budget > 0)
        .map((cs, index) => {
          let barColor = colors.budgetGood;
          if (cs.percentage >= 100) barColor = colors.budgetDanger;
          else if (cs.percentage >= 80) barColor = colors.budgetWarning;

          return (
            <View
              key={index}
              style={[styles.categoryCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <View style={styles.categoryHeader}>
                <Text style={[styles.categoryName, { color: colors.text }]}>
                  {cs.category.icon} {cs.category.name}
                </Text>
                <Text style={[styles.categoryAmount, { color: colors.text }]}>
                  {cs.spent.toFixed(0)}/{cs.budget.toFixed(0)} TMT
                </Text>
              </View>
              <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
                <View
                  style={[
                    styles.progressFill,
                    { backgroundColor: barColor, width: `${Math.min(100, cs.percentage)}%` },
                  ]}
                />
              </View>
              {cs.percentage >= 80 && (
                <Text style={[styles.warningText, { color: barColor }]}>
                  {cs.percentage >= 100
                    ? '⚠️ Býudjet aşyldy!'
                    : `⚡ ${cs.percentage.toFixed(0)}% harçlanan`}
                </Text>
              )}
            </View>
          );
        })}

      {/* Upcoming Payments */}
      {upcomingPayments.length > 0 && (
        <>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Geljek tölegler</Text>
          {upcomingPayments.map((payment, index) => (
            <View
              key={index}
              style={[styles.paymentCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <Text style={[styles.paymentName, { color: colors.text }]}>{payment.name}</Text>
              <View style={styles.row}>
                <Text style={[styles.paymentDate, { color: colors.icon }]}>
                  {new Date(payment.nextPaymentDate).toLocaleDateString('tr')}
                </Text>
                <Text style={[styles.paymentAmount, { color: colors.tint }]}>
                  {payment.amount.toFixed(2)} TMT
                </Text>
              </View>
            </View>
          ))}
        </>
      )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
    padding: 16,
  },
  card: {
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    marginBottom: 8,
  },
  bigAmount: {
    fontSize: 42,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  stat: {
    flex: 1,
  },
  statLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  smallText: {
    fontSize: 12,
  },
  addButton: {
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 24,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  categoryCard: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '600',
  },
  categoryAmount: {
    fontSize: 14,
    fontWeight: '600',
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 4,
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  warningText: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: 4,
  },
  paymentCard: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
  },
  paymentName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  paymentDate: {
    fontSize: 14,
  },
  paymentAmount: {
    fontSize: 16,
    fontWeight: '600',
  },
});
