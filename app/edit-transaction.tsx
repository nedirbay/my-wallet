import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/useColorScheme';
import { databaseService } from '@/services/database';
import { Category, CategoryType, Settings } from '@/types';
import { router, useLocalSearchParams } from 'expo-router';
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

export default function EditTransactionScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { id } = useLocalSearchParams<{ id: string }>();
  
  const [transactionType, setTransactionType] = useState<'expense' | 'income'>('expense');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [id]);

  const loadData = async () => {
    try {
      const [cats, sett, expense] = await Promise.all([
        databaseService.getAllCategories(),
        databaseService.getSettings(),
        databaseService.getExpenseById(Number(id)),
      ]);
      
      setCategories(cats);
      setSettings(sett);

      if (expense) {
        setAmount(expense.amount.toString());
        setDescription(expense.description);
        setSelectedCategory(expense.categoryId);
        
        const category = cats.find(c => c.id === expense.categoryId);
        if (category) {
          setTransactionType(category.type === CategoryType.INCOME ? 'income' : 'expense');
        }
      } else {
        Alert.alert('Ýalňyşlyk', 'Amal tapylmady');
        router.back();
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Ýalňyşlyk', 'Maglumatlary ýükläp bolmady');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdate = async () => {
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
      await databaseService.updateExpense(Number(id), {
        amount: amountNumber,
        categoryId: selectedCategory,
        description,
      });
      router.back();
    } catch (error) {
      console.error(error);
      Alert.alert('Ýalňyşlyk', 'Amaly üýtgedip bolmady');
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Öçürmek',
      'Bu amaly hakykatdan hem öçürmek isleýärsiňizmi?',
      [
        { text: 'Ýatyr', style: 'cancel' },
        { 
          text: 'Öçür', 
          style: 'destructive',
          onPress: async () => {
            try {
              await databaseService.deleteExpense(Number(id));
              router.back();
            } catch (error) {
              console.error(error);
              Alert.alert('Ýalňyşlyk', 'Amaly öçürip bolmady');
            }
          }
        },
      ]
    );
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

  if (isLoading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.loadingContainer}>
          <Text style={{color: colors.text}}>Ýüklenýär...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Pressable onPress={() => router.back()}>
          <Text style={[styles.cancelButton, { color: colors.tint }]}>Ýatyr</Text>
        </Pressable>
        <Text style={[styles.title, { color: colors.text }]}>Amaly üýtget</Text>
        <Pressable onPress={handleUpdate}>
          <Text style={[styles.saveButton, { color: colors.tint }]}>Ýatda sakla</Text>
        </Pressable>
      </View>

      <ScrollView style={styles.content}>
        {/* Helper Toggle (Visual only essentially, helps select categories) */}
        <View style={[styles.toggleContainer, { backgroundColor: colors.card }]}>
          <Pressable
            style={[
              styles.toggleButton,
              transactionType === 'expense' && { backgroundColor: colors.tint },
            ]}
            onPress={() => {
              setTransactionType('expense');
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
              transactionType === 'income' && { backgroundColor: '#10B981' },
            ]}
            onPress={() => {
              setTransactionType('income');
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
        </View>

        <View style={styles.section}>
          <Text style={[styles.label, { color: colors.text }]}>Düşündiriş</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
            value={description}
            onChangeText={setDescription}
            placeholder="Düşündiriş"
            placeholderTextColor={colors.icon}
            multiline
          />
        </View>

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
                    onPress={() => setSelectedCategory(category.id)}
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

        <View style={styles.section}>
           <Pressable 
             style={[styles.deleteButton, { borderColor: colors.error }]}
             onPress={handleDelete}
           >
              <Text style={[styles.deleteButtonText, { color: colors.error }]}>🗑️ Amaly öçür</Text>
           </Pressable>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
  },
  cancelButton: { fontSize: 16 },
  title: { fontSize: 18, fontWeight: 'bold' },
  saveButton: { fontSize: 16, fontWeight: '600' },
  content: { flex: 1, padding: 16 },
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
  toggleText: { fontSize: 16, fontWeight: '600' },
  section: { marginBottom: 24 },
  label: { fontSize: 16, fontWeight: '600', marginBottom: 8 },
  input: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    fontSize: 16,
  },
  categoryGroup: { marginBottom: 16 },
  categoryGroupLabel: { fontSize: 14, marginBottom: 8, fontWeight: '500' },
  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  categoryButton: {
    flexBasis: '48%',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  categoryIcon: { fontSize: 32, marginBottom: 4 },
  categoryName: { fontSize: 12, textAlign: 'center' },
  deleteButton: {
    padding: 16,
    borderWidth: 1,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
  },
  deleteButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
});
