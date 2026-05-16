import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/useColorScheme';
import { databaseService } from '@/services/database';
import { RoundingUpService } from '@/services/roundingUp';
import { Category, CategoryType, Settings } from '@/types';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    Alert,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function AddExpenseModal() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  
  const [transactionType, setTransactionType] = useState<'expense' | 'income'>('expense');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [showWarning, setShowWarning] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [cats, sett] = await Promise.all([
      databaseService.getAllCategories(),
      databaseService.getSettings(),
    ]);
    setCategories(cats);
    setSettings(sett);
  };

  const handleCategorySelect = (categoryId: number) => {
    setSelectedCategory(categoryId);
    
    // Check if discretionary category (only for expenses)
    const category = categories.find(c => c.id === categoryId);
    if (transactionType === 'expense' && category?.type === CategoryType.DISCRETIONARY) {
      setShowWarning(true);
    } else {
      setShowWarning(false);
    }
  };

  const handleSave = async () => {
    if (!amount || !selectedCategory) {
      Alert.alert('Ýalňyşlyk', 'Mukdar we kategoriýa saýlaň');
      return;
    }

    const amountNumber = parseFloat(amount);
    if (isNaN(amountNumber) || amountNumber <= 0) {
      Alert.alert('Ýalňyşlyk', 'Dogry mukdar giriziň');
      return;
    }

    try {
      // Only apply rounding for expenses if enabled
      const shouldRound = transactionType === 'expense' && (settings?.roundingUpEnabled || false);
      
      const roundingResult = RoundingUpService.applyRounding(
        amountNumber,
        shouldRound
      );

      await databaseService.addExpense({
        amount: roundingResult.finalAmount, // This is always positive. Logic determines if it's income/expense based on category type
        roundedAmount: roundingResult.displayAmount,
        categoryId: selectedCategory,
        description,
        date: new Date().toISOString().split('T')[0],
        isRoundedUp: roundingResult.isRoundedUp,
        roundedSavings: roundingResult.roundedSavings,
      });

      router.back();
    } catch (error) {
      console.error('Failed to add transaction:', error);
      Alert.alert('Ýalňyşlyk', 'Amaly ýatda saklap bolmady');
    }
  };

  const expenseCategories = {
    [CategoryType.NECESSARY]: categories.filter(c => c.type === CategoryType.NECESSARY),
    [CategoryType.DISCRETIONARY]: categories.filter(c => c.type === CategoryType.DISCRETIONARY),
    [CategoryType.SAVINGS]: categories.filter(c => c.type === CategoryType.SAVINGS),
  };

  const incomeCategories = {
    [CategoryType.INCOME]: categories.filter(c => c.type === CategoryType.INCOME),
  };

  const categoryTypeLabels: Record<string, string> = {
    [CategoryType.NECESSARY]: 'Zerur çykdajylar',
    [CategoryType.DISCRETIONARY]: 'Isleg çykdajylary',
    [CategoryType.SAVINGS]: 'Tygşyt/Maýa goýum',
    [CategoryType.INCOME]: 'Girdeji çeşmeleri',
  };

  const activeGroups = transactionType === 'expense' ? expenseCategories : incomeCategories;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Pressable onPress={() => router.back()}>
          <Text style={[styles.cancelButton, { color: colors.tint }]}>Ýatyr</Text>
        </Pressable>
        <Text style={[styles.title, { color: colors.text }]}>Täze amal</Text>
        <Pressable onPress={handleSave}>
          <Text style={[styles.saveButton, { color: colors.tint }]}>Ýatda sakla</Text>
        </Pressable>
      </View>

      <ScrollView style={styles.content}>
        {/* Transaction Type Toggle */}
        <View style={[styles.toggleContainer, { backgroundColor: colors.card }]}>
          <Pressable
            style={[
              styles.toggleButton,
              transactionType === 'expense' && { backgroundColor: colors.tint },
            ]}
            onPress={() => {
              setTransactionType('expense');
              setSelectedCategory(null);
            }}
          >
            <Text
              style={[
                styles.toggleText,
                { color: transactionType === 'expense' ? '#fff' : colors.text },
              ]}
            >
              Çykdajy
            </Text>
          </Pressable>
          <Pressable
            style={[
              styles.toggleButton,
              transactionType === 'income' && { backgroundColor: '#10B981' }, // Green for income
            ]}
            onPress={() => {
              setTransactionType('income');
              setSelectedCategory(null);
            }}
          >
            <Text
              style={[
                styles.toggleText,
                { color: transactionType === 'income' ? '#fff' : colors.text },
              ]}
            >
              Girdeji
            </Text>
          </Pressable>
        </View>

        {/* Amount Input */}
        <View style={styles.section}>
          <Text style={[styles.label, { color: colors.text }]}>Mukdar (TMT)</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
            value={amount}
            onChangeText={setAmount}
            placeholder="0.00"
            placeholderTextColor={colors.icon}
            keyboardType="decimal-pad"
          />
          {transactionType === 'expense' && !!settings?.roundingUpEnabled && amount && (
            <Text style={[styles.hint, { color: colors.info }]}>
              💡 Tegelek: {RoundingUpService.calculateRounding(parseFloat(amount) || 0).roundedAmount.toFixed(2)} TMT 
              (Tygşyt: {RoundingUpService.calculateRounding(parseFloat(amount) || 0).savings.toFixed(2)} TMT)
            </Text>
          )}
        </View>

        {/* Description Input */}
        <View style={styles.section}>
          <Text style={[styles.label, { color: colors.text }]}>Düşündiriş (hökmany däl)</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
            value={description}
            onChangeText={setDescription}
            placeholder={transactionType === 'expense' ? "Näme satyn aldyňyz?" : "Nireden geldi?"}
            placeholderTextColor={colors.icon}
            multiline
          />
        </View>

        {/* Warning for discretionary spending */}
        {showWarning && transactionType === 'expense' && (
          <View style={[styles.warningBox, { backgroundColor: colors.warning + '20', borderColor: colors.warning }]}>
            <Text style={[styles.warningText, { color: colors.warning }]}>
              ⚠️ Bu hakykatdan hem gerekmi?
            </Text>
            <Text style={[styles.warningSubtext, { color: colors.icon }]}>
              Isleg çykdajysyny goşýarsyňyz
            </Text>
          </View>
        )}

        {/* Category Selection */}
        <View style={styles.section}>
          <Text style={[styles.label, { color: colors.text }]}>Kategoriýa</Text>
          
          {Object.entries(activeGroups).map(([type, cats]) => (
            <View key={type} style={styles.categoryGroup}>
              <Text style={[styles.categoryGroupLabel, { color: colors.icon }]}>
                {categoryTypeLabels[type]}
              </Text>
              <View style={styles.categoryGrid}>
                {cats.map(category => (
                  <Pressable
                    key={category.id}
                    style={[
                      styles.categoryButton,
                      {
                        backgroundColor: selectedCategory === category.id 
                          ? (transactionType === 'income' ? '#10B981' : colors.tint) 
                          : colors.card,
                        borderColor: selectedCategory === category.id 
                          ? (transactionType === 'income' ? '#10B981' : colors.tint) 
                          : colors.border,
                      },
                    ]}
                    onPress={() => handleCategorySelect(category.id)}
                  >
                    <Text style={styles.categoryIcon}>{category.icon}</Text>
                    <Text
                      style={[
                        styles.categoryName,
                        { color: selectedCategory === category.id ? '#fff' : colors.text },
                      ]}
                    >
                      {category.name}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          ))}
          
          {Object.keys(activeGroups).length === 0 && transactionType === 'income' && categories.length === 0 && (
            <Text style={{color: colors.text, textAlign: 'center'}}>
               Kategoriýalar ýüklenýär ýa-da tapylmady. Ýaňy goşulan bolsa, programma täzeden başladyň.
            </Text>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  toggleContainer: {
    flexDirection: 'row',
    borderRadius: 12,
    padding: 4,
    marginBottom: 24,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 10,
  },
  toggleText: {
    fontSize: 16,
    fontWeight: '600',
  },
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
  },
  cancelButton: {
    fontSize: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  saveButton: {
    fontSize: 16,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    fontSize: 16,
  },
  hint: {
    fontSize: 12,
    marginTop: 8,
  },
  warningBox: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    marginBottom: 24,
  },
  warningText: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  warningSubtext: {
    fontSize: 14,
  },
  categoryGroup: {
    marginBottom: 16,
  },
  categoryGroupLabel: {
    fontSize: 14,
    marginBottom: 8,
    fontWeight: '500',
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryButton: {
    flexBasis: '48%',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  categoryIcon: {
    fontSize: 32,
    marginBottom: 4,
  },
  categoryName: {
    fontSize: 12,
    textAlign: 'center',
  },
});
