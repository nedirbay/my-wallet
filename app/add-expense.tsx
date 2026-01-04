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
    
    // Check if discretionary category
    const category = categories.find(c => c.id === categoryId);
    if (category?.type === CategoryType.DISCRETIONARY) {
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
      const roundingResult = RoundingUpService.applyRounding(
        amountNumber,
        settings?.roundingUpEnabled || false
      );

      await databaseService.addExpense({
        amount: roundingResult.finalAmount,
        roundedAmount: roundingResult.displayAmount,
        categoryId: selectedCategory,
        description,
        date: new Date().toISOString().split('T')[0],
        isRoundedUp: roundingResult.isRoundedUp,
        roundedSavings: roundingResult.roundedSavings,
      });

      router.back();
    } catch (error) {
      console.error('Failed to add expense:', error);
      Alert.alert('Ýalňyşlyk', 'Çykdajy goşup bolmady');
    }
  };

  const groupedCategories: Record<CategoryType, Category[]> = {
    [CategoryType.NECESSARY]: categories.filter(c => c.type === CategoryType.NECESSARY),
    [CategoryType.DISCRETIONARY]: categories.filter(c => c.type === CategoryType.DISCRETIONARY),
    [CategoryType.SAVINGS]: categories.filter(c => c.type === CategoryType.SAVINGS),
  };

  const categoryTypeLabels = {
    [CategoryType.NECESSARY]: 'Zerur çykdajylar',
    [CategoryType.DISCRETIONARY]: 'Isleg çykdajylary',
    [CategoryType.SAVINGS]: 'Tygşyt/Maýa goýum',
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Pressable onPress={() => router.back()}>
          <Text style={[styles.cancelButton, { color: colors.tint }]}>Ýatyr</Text>
        </Pressable>
        <Text style={[styles.title, { color: colors.text }]}>Täze çykdajy</Text>
        <Pressable onPress={handleSave}>
          <Text style={[styles.saveButton, { color: colors.tint }]}>Ýatda sakla</Text>
        </Pressable>
      </View>

      <ScrollView style={styles.content}>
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
          {settings?.roundingUpEnabled && amount && (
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
            placeholder="Näme satyn aldyňyz?"
            placeholderTextColor={colors.icon}
            multiline
          />
        </View>

        {/* Warning for discretionary spending */}
        {showWarning && (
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
          
          {Object.entries(groupedCategories).map(([type, cats]) => (
            <View key={type} style={styles.categoryGroup}>
              <Text style={[styles.categoryGroupLabel, { color: colors.icon }]}>
                {categoryTypeLabels[type as CategoryType]}
              </Text>
              <View style={styles.categoryGrid}>
                {cats.map(category => (
                  <Pressable
                    key={category.id}
                    style={[
                      styles.categoryButton,
                      {
                        backgroundColor: selectedCategory === category.id ? colors.tint : colors.card,
                        borderColor: selectedCategory === category.id ? colors.tint : colors.border,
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
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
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
