import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/useColorScheme';
import { databaseService } from '@/services/database';
import { ExportService } from '@/services/exportData';
import { Settings } from '@/types';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function SettingsScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const [settings, setSettings] = useState<Settings | null>(null);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    const data = await databaseService.getSettings();
    setSettings(data);
  };

  const handleExport = async () => {
    try {
      const today = new Date();
      await ExportService.saveAndShareCSV(today.getMonth() + 1, today.getFullYear());
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  const toggleSetting = async (key: keyof Settings) => {
    if (!settings) return;
    
    // For boolean toggles
    if (key === 'roundingUpEnabled' || key === 'notificationsEnabled') {
      const newValue = !settings[key];
      const newSettings = { ...settings, [key]: newValue };
      
      try {
        await databaseService.updateSettings(newSettings);
        setSettings(newSettings);
      } catch (error) {
        console.error('Failed to update settings:', error);
      }
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView style={styles.scrollView}>
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Hasap maglumatlar</Text>
        
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.row}>
            <Text style={[styles.label, { color: colors.icon }]}>Aýlyk girdeji</Text>
            <Text style={[styles.value, { color: colors.text }]}>
              {settings?.monthlyIncome.toFixed(2) || '0.00'} TMT
            </Text>
          </View>
        </View>

        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.row}>
            <Text style={[styles.label, { color: colors.icon }]}>Kesgitlenen çykdajylar</Text>
            <Text style={[styles.value, { color: colors.text }]}>
              {settings?.fixedExpenses.toFixed(2) || '0.00'} TMT
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Aýratynlyklar</Text>
        
        <Pressable 
          style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
          onPress={() => toggleSetting('roundingUpEnabled')}
        >
          <View style={styles.row}>
            <Text style={[styles.label, { color: colors.icon }]}>Tegeleklemek</Text>
            <View style={{flexDirection: 'row', alignItems: 'center', gap: 8}}>
               <Text style={[styles.value, { color: settings?.roundingUpEnabled ? colors.tint : colors.icon }]}>
                 {settings?.roundingUpEnabled ? 'Işjeň' : 'Işjeň däl'}
               </Text>
               <Text>{settings?.roundingUpEnabled ? '✅' : '⬜'}</Text>
            </View>
          </View>
        </Pressable>

        <Pressable 
          style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
          onPress={() => toggleSetting('notificationsEnabled')}
        >
          <View style={styles.row}>
            <Text style={[styles.label, { color: colors.icon }]}>Bildirişler</Text>
             <View style={{flexDirection: 'row', alignItems: 'center', gap: 8}}>
               <Text style={[styles.value, { color: settings?.notificationsEnabled ? colors.tint : colors.icon }]}>
                 {settings?.notificationsEnabled ? 'Işjeň' : 'Işjeň däl'}
               </Text>
               <Text>{settings?.notificationsEnabled ? '✅' : '⬜'}</Text>
            </View>
          </View>
        </Pressable>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Maglumatlar</Text>
        
        <Pressable
          style={[styles.button, { backgroundColor: colors.tint }]}
          onPress={handleExport}
        >
          <Text style={styles.buttonText}>📊 Maglumat eksport et</Text>
        </Pressable>
      </View>

      <View style={styles.section}>
        <Text style={[styles.infoText, { color: colors.icon }]}>
          MyWallet v1.0.0
        </Text>
        <Text style={[styles.infoText, { color: colors.icon }]}>
          Maliýe dolandyryş programmasy
        </Text>
      </View>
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
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  card: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 16,
  },
  value: {
    fontSize: 16,
    fontWeight: '600',
  },
  button: {
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  infoText: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 4,
  },
});
