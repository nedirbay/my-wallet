import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/useColorScheme';
import { useExpenses } from '@/hooks/useExpenses';
import { CategoryType } from '@/types';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function AnalyticsScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  
  // Default to current month
  const today = new Date();
  const [currentDate, setCurrentDate] = useState(today);
  
  const startDate = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-01`;
  const endDate = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-31`; // Approx
  
  const { expenses, categories, refreshExpenses } = useExpenses(startDate, endDate);

  useFocusEffect(
    useCallback(() => {
      refreshExpenses();
    }, [refreshExpenses])
  );

  // Calculate totals
  const totalIncome = expenses.reduce((sum, e) => {
    const cat = categories.find(c => c.id === e.categoryId);
    return sum + (cat?.type === CategoryType.INCOME ? e.amount : 0);
  }, 0);

  const totalExpense = expenses.reduce((sum, e) => {
    const cat = categories.find(c => c.id === e.categoryId);
    return sum + (cat?.type !== CategoryType.INCOME ? e.amount : 0);
  }, 0);

  const netBalance = totalIncome - totalExpense;

  const monthName = currentDate.toLocaleDateString('tr', { month: 'long', year: 'numeric' });

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
       <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <Text style={[styles.title, { color: colors.text }]}>Analitika ({monthName})</Text>
       </View>

      <ScrollView style={styles.content}>
        {/* Summary Card */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>Maliýe Hasabaty</Text>
          
          <View style={styles.row}>
            <View>
              <Text style={[styles.label, { color: colors.icon }]}>Jemi Girdeji</Text>
              <Text style={[styles.amount, { color: '#10B981' }]}>+{totalIncome.toFixed(2)} TMT</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.row}>
            <View>
              <Text style={[styles.label, { color: colors.icon }]}>Jemi Çykdajy</Text>
              <Text style={[styles.amount, { color: colors.text }]}>-{totalExpense.toFixed(2)} TMT</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.row}>
            <View>
              <Text style={[styles.label, { color: colors.icon }]}>Netije (Arassa girdeji)</Text>
              <Text style={[styles.netAmount, { color: netBalance >= 0 ? '#10B981' : '#EF4444' }]}>
                {netBalance >= 0 ? '+' : ''}{netBalance.toFixed(2)} TMT
              </Text>
            </View>
          </View>
        </View>

        {/* Expense Breakdown */}
        <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Çykdajy Kategoriýalary</Text>
        </View>
        
        {/* We can calculate category totals here */} 
        {categories
           .filter(c => c.type !== CategoryType.INCOME)
           .map(cat => {
              const catTotal = expenses
                 .filter(e => e.categoryId === cat.id)
                 .reduce((sum, e) => sum + e.amount, 0);
              
              if (catTotal === 0) return null;

              const percentage = totalExpense > 0 ? (catTotal / totalExpense) * 100 : 0;

              return (
                <View key={cat.id} style={[styles.breakdownCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                   <View style={styles.breakdownHeader}>
                      <Text style={[styles.categoryName, { color: colors.text }]}>{cat.icon} {cat.name}</Text>
                      <Text style={[styles.categoryAmount, { color: colors.text }]}>{catTotal.toFixed(2)} TMT</Text>
                   </View>
                   <View style={styles.progressBarBg}>
                      <View style={[styles.progressBarFill, { width: `${percentage}%`, backgroundColor: cat.color }]} />
                   </View>
                   <Text style={[styles.percentageText, { color: colors.icon }]}>{percentage.toFixed(1)}%</Text>
                </View>
              );
           })}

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
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  card: {
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 24,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  row: {
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
    marginBottom: 4,
  },
  amount: {
    fontSize: 24,
    fontWeight: '600',
  },
  netAmount: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  divider: {
    height: 1,
    backgroundColor: '#eee',
    marginVertical: 12,
  },
  sectionHeader: {
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  breakdownCard: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  breakdownHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '500',
  },
  categoryAmount: {
    fontSize: 16,
    fontWeight: '600',
  },
  progressBarBg: {
    height: 8,
    backgroundColor: '#eee',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  percentageText: {
    fontSize: 12,
    marginTop: 4,
    textAlign: 'right',
  },
});
