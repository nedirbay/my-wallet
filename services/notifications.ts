import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { databaseService } from './database';

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export class NotificationService {
  /**
   * Request notification permissions
   */
  static async requestPermissions(): Promise<boolean> {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      console.warn('Failed to get notification permissions');
      return false;
    }

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#FF231F7C',
      });
    }

    return true;
  }

  /**
   * Send budget warning notification
   */
  static async sendBudgetWarning(
    categoryName: string,
    percentage: number,
    spent: number,
    limit: number
  ): Promise<void> {
    const settings = await databaseService.getSettings();
    if (!settings.notificationsEnabled) return;

    let title: string;
    let body: string;

    if (percentage >= 100) {
      title = '⚠️ Býudjet aşyldy!';
      body = `"${categoryName}" kategoriýasynda ${spent.toFixed(2)} TMT harçladyňyz (Limit: ${limit.toFixed(2)} TMT)`;
    } else if (percentage >= 80) {
      title = '⚡ Býudjet duýduryşy';
      body = `"${categoryName}" üçin aýran puluňyzyň ${percentage.toFixed(0)}%-ini harçladyňyz!`;
    } else {
      return;
    }

    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data: { categoryName, percentage, spent, limit },
      },
      trigger: null, // Send immediately
    });
  }

  /**
   * Schedule recurring payment reminder
   */
  static async scheduleRecurringPaymentReminder(
    paymentName: string,
    amount: number,
    dueDate: Date
  ): Promise<string | null> {
    const settings = await databaseService.getSettings();
    if (!settings.notificationsEnabled) return null;

    // Schedule notification 1 day before due date
    const reminderDate = new Date(dueDate);
    reminderDate.setDate(reminderDate.getDate() - 1);
    reminderDate.setHours(10, 0, 0, 0); // 10:00 AM

    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: '💳 Töleg ýatlatmasy',
        body: `Ertir "${paymentName}" üçin ${amount.toFixed(2)} TMT tölemeli`,
        data: { paymentName, amount, dueDate: dueDate.toISOString() },
      },
      trigger: {
        type: 'date' as const,
        date: reminderDate.getTime(),
      },
    });

    return notificationId;
  }

  /**
   * Send goal milestone achievement notification
   */
  static async sendGoalMilestone(
    goalName: string,
    currentAmount: number,
    targetAmount: number,
    percentage: number
  ): Promise<void> {
    const settings = await databaseService.getSettings();
    if (!settings.notificationsEnabled) return;

    const milestones = [25, 50, 75, 100];
    const achievedMilestone = milestones.find(m => 
      percentage >= m && percentage < m + 5
    );

    if (!achievedMilestone) return;

    let badge: string;
    if (achievedMilestone === 25) badge = '🥉';
    else if (achievedMilestone === 50) badge = '🥈';
    else if (achievedMilestone === 75) badge = '🥇';
    else badge = '🎉';

    await Notifications.scheduleNotificationAsync({
      content: {
        title: `${badge} Gutlaýarys!`,
        body: `"${goalName}" maksadyňyzyň ${achievedMilestone}%-ine ýetdiňiz!`,
        data: { goalName, currentAmount, targetAmount, percentage },
      },
      trigger: null,
    });
  }

  /**
   * Cancel all scheduled notifications
   */
  static async cancelAllNotifications(): Promise<void> {
    await Notifications.cancelAllScheduledNotificationsAsync();
  }

  /**
   * Cancel specific notification
   */
  static async cancelNotification(notificationId: string): Promise<void> {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  }
}
