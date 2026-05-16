import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/useColorScheme';
import { databaseService } from '@/services/database';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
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

export default function AddGoalContributionScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { goalId, goalName } = useLocalSearchParams<{ goalId: string; goalName: string }>();
  
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');

  const handleSave = async () => {
     if (!amount) {
        Alert.alert('Ýalňyşlyk', 'Mukdary giriziň');
        return;
     }
     
     const amountNumber = parseFloat(amount);
     if (isNaN(amountNumber) || amountNumber <= 0) {
        Alert.alert('Ýalňyşlyk', 'Dogry mukdar giriziň');
        return;
     }

     try {
       await databaseService.addGoalContribution({
         goalId: Number(goalId),
         amount: amountNumber,
         date: new Date().toISOString(),
         note,
       });

       Alert.alert('Üstünlikli', 'Goşant goşuldy!');
       router.back();
     } catch (error) {
       console.error(error);
       Alert.alert('Ýalňyşlyk', 'Amaly ýatda saklap bolmady');
     }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
       <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Pressable onPress={() => router.back()}>
          <Text style={[styles.cancelButton, { color: colors.tint }]}>Ýatyr</Text>
        </Pressable>
        <Text style={[styles.title, { color: colors.text }]}>Goşant goş</Text>
        <Pressable onPress={handleSave}>
          <Text style={[styles.saveButton, { color: colors.tint }]}>Ýatda sakla</Text>
        </Pressable>
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.goalInfo}>
           <Text style={[styles.goalLabel, { color: colors.icon }]}>Maksat:</Text>
           <Text style={[styles.goalName, { color: colors.text }]}>{goalName}</Text>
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
             autoFocus
           />
        </View>

        <View style={styles.section}>
           <Text style={[styles.label, { color: colors.text }]}>Bellik (hökmany däl)</Text>
           <TextInput
             style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
             value={note}
             onChangeText={setNote}
             placeholder="Mysal üçin: Aýlykdan"
             placeholderTextColor={colors.icon}
           />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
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
  content: { padding: 16 },
  goalInfo: {
     flexDirection: 'row',
     alignItems: 'center',
     marginBottom: 24,
     gap: 8,
  },
  goalLabel: { fontSize: 16 },
  goalName: { fontSize: 18, fontWeight: 'bold' },
  section: { marginBottom: 24 },
  label: { fontSize: 16, fontWeight: '600', marginBottom: 8 },
  input: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    fontSize: 16,
  },
});
