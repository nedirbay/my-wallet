import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/useColorScheme';
import { databaseService } from '@/services/database';
import { GoalStatus } from '@/types';
import { router } from 'expo-router';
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

export default function AddGoalScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  
  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [selectedIcon, setSelectedIcon] = useState('🎯');
  
  // Simplified icons list
  const icons = ['🎯', '🚗', '🏠', '💻', '📱', '✈️', '🎓', '💍', '🏥'];

  const handleSave = async () => {
     if (!name || !targetAmount) {
        Alert.alert('Ýalňyşlyk', 'Ady we mukdary dolduryň');
        return;
     }
     
     const amount = parseFloat(targetAmount);
     if (isNaN(amount) || amount <= 0) {
        Alert.alert('Ýalňyşlyk', 'Dogry mukdar giriziň');
        return;
     }

     try {
       await databaseService.addGoal({
         name,
         targetAmount: amount,
         targetDate: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split('T')[0], // Default 1 year
         status: GoalStatus.ACTIVE,
         icon: selectedIcon,
         color: colors.tint,
       });
       router.back();
     } catch (error) {
       console.error(error);
       Alert.alert('Ýalňyşlyk', 'Maksat goşup bolmady');
     }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
       <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Pressable onPress={() => router.back()}>
          <Text style={[styles.cancelButton, { color: colors.tint }]}>Ýatyr</Text>
        </Pressable>
        <Text style={[styles.title, { color: colors.text }]}>Täze Maksat</Text>
        <Pressable onPress={handleSave}>
          <Text style={[styles.saveButton, { color: colors.tint }]}>Ýatda sakla</Text>
        </Pressable>
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.section}>
           <Text style={[styles.label, { color: colors.text }]}>Maksadyň ady</Text>
           <TextInput
             style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
             value={name}
             onChangeText={setName}
             placeholder="Meselem: Täze telefon"
             placeholderTextColor={colors.icon}
           />
        </View>

        <View style={styles.section}>
           <Text style={[styles.label, { color: colors.text }]}>Maksat mukdary (TMT)</Text>
           <TextInput
             style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
             value={targetAmount}
             onChangeText={setTargetAmount}
             placeholder="0.00"
             placeholderTextColor={colors.icon}
             keyboardType="decimal-pad"
           />
        </View>

        <View style={styles.section}>
           <Text style={[styles.label, { color: colors.text }]}>Nyşan saýla</Text>
           <View style={styles.iconGrid}>
              {icons.map(icon => (
                <Pressable
                  key={icon}
                  style={[
                    styles.iconButton,
                    { backgroundColor: selectedIcon === icon ? colors.tint : colors.card, borderColor: colors.border }
                  ]}
                  onPress={() => setSelectedIcon(icon)}
                >
                   <Text style={styles.iconText}>{icon}</Text>
                </Pressable>
              ))}
           </View>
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
  section: { marginBottom: 24 },
  label: { fontSize: 16, fontWeight: '600', marginBottom: 8 },
  input: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    fontSize: 16,
  },
  iconGrid: {
     flexDirection: 'row',
     flexWrap: 'wrap',
     gap: 12,
  },
  iconButton: {
     width: 50,
     height: 50,
     borderRadius: 25,
     alignItems: 'center',
     justifyContent: 'center',
     borderWidth: 1,
  },
  iconText: { fontSize: 24 },
});
