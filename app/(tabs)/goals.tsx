import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/useColorScheme';
import { databaseService } from '@/services/database';
import { Goal } from '@/types';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function GoalsScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const [goals, setGoals] = useState<Goal[]>([]);

  useFocusEffect(
    useCallback(() => {
      loadGoals();
    }, [])
  );

  const loadGoals = async () => {
    const data = await databaseService.getAllGoals();
    setGoals(data);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
       <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <Text style={[styles.title, { color: colors.text }]}>Maksatlar</Text>
       </View>

       <ScrollView style={styles.content}>
          {goals.length === 0 ? (
             <View style={styles.emptyState}>
                <Text style={[styles.emptyIcon, { fontSize: 48 }]}>🎯</Text>
                <Text style={[styles.emptyText, { color: colors.icon }]}>Maksat ýok</Text>
                <Text style={[styles.emptySubtext, { color: colors.icon }]}>Täze maksat goşuň we tygşytlap başlaň!</Text>
             </View>
          ) : (
             goals.map(goal => {
               const progress = Math.min((goal.currentAmount / goal.targetAmount) * 100, 100);
               return (
                 <Pressable 
                    key={goal.id} 
                    style={[styles.goalCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                    onPress={() => router.push({
                      pathname: '/add-goal-contribution',
                      params: { goalId: goal.id, goalName: goal.name }
                    })}
                 >
                    <View style={styles.goalHeader}>
                       <Text style={styles.goalIcon}>{goal.icon}</Text>
                       <View style={{flex: 1}}>
                          <Text style={[styles.goalName, { color: colors.text }]}>{goal.name}</Text>
                          <Text style={[styles.goalTarget, { color: colors.icon }]}>
                             {goal.currentAmount.toFixed(0)} / {goal.targetAmount.toFixed(0)} TMT
                          </Text>
                       </View>
                       <Text style={[styles.percentage, { color: colors.tint }]}>{progress.toFixed(0)}%</Text>
                    </View>
                    <View style={styles.progressBarBg}>
                       <View style={[styles.progressBarFill, { width: `${progress}%`, backgroundColor: goal.color }]} />
                    </View>
                 </Pressable>
               );
             })
          )}
       </ScrollView>

       <Pressable
         style={[styles.fab, { backgroundColor: colors.tint }]}
         onPress={() => router.push('/add-goal')}
       >
         <Text style={styles.fabText}>+</Text>
       </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    padding: 16,
    borderBottomWidth: 1,
    alignItems: 'center',
  },
  title: { fontSize: 20, fontWeight: 'bold' },
  content: { padding: 16 },
  emptyState: {
     alignItems: 'center',
     justifyContent: 'center',
     paddingTop: 100,
     gap: 12,
  },
  emptyIcon: {},
  emptyText: { fontSize: 18, fontWeight: '600' },
  emptySubtext: { fontSize: 14, textAlign: 'center' },
  goalCard: {
     padding: 16,
     borderRadius: 16,
     borderWidth: 1,
     marginBottom: 16,
  },
  goalHeader: {
     flexDirection: 'row',
     alignItems: 'center',
     marginBottom: 12,
     gap: 12,
  },
  goalIcon: { fontSize: 32 },
  goalName: { fontSize: 18, fontWeight: '600' },
  goalTarget: { fontSize: 14 },
  percentage: { fontSize: 18, fontWeight: 'bold' },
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
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  fabText: {
    color: '#fff',
    fontSize: 32,
    marginTop: -2,
  },
});
