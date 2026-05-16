import * as LocalAuthentication from 'expo-local-authentication';
import { databaseService } from './database';

export class SecurityService {
  /**
   * Check if biometric authentication is available
   */
  static async isBiometricAvailable(): Promise<boolean> {
    const compatible = await LocalAuthentication.hasHardwareAsync();
    if (!compatible) return false;

    const enrolled = await LocalAuthentication.isEnrolledAsync();
    return enrolled;
  }

  /**
   * Authenticate with biometrics
   */
  static async authenticateWithBiometric(): Promise<boolean> {
    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Programmany açmak üçin tassyklaň',
        fallbackLabel: 'PIN kody ulanyň',
        disableDeviceFallback: false,
      });

      return result.success;
    } catch (error) {
      console.error('Biometric authentication error:', error);
      return false;
    }
  }

  /**
   * Set PIN code
   */
  static async setPinCode(pinCode: string): Promise<void> {
    // In production, you should hash the PIN code
    await databaseService.updateSettings({ pinCode });
  }

  /**
   * Verify PIN code
   */
  static async verifyPinCode(inputPin: string): Promise<boolean> {
    const settings = await databaseService.getSettings();
    return settings.pinCode === inputPin;
  }

  /**
   * Enable/disable biometric authentication
   */
  static async setBiometricEnabled(enabled: boolean): Promise<void> {
    await databaseService.updateSettings({ biometricEnabled: enabled });
  }

  /**
   * Check if app should be locked
   */
  static async shouldLockApp(): Promise<boolean> {
    const settings = await databaseService.getSettings();
    return !!(settings.pinCode || settings.biometricEnabled);
  }

  /**
   * Authenticate user (try biometric first, then PIN)
   */
  static async authenticate(): Promise<boolean> {
    const settings = await databaseService.getSettings();

    // Try biometric first if enabled
    if (settings.biometricEnabled) {
      const biometricAvailable = await this.isBiometricAvailable();
      if (biometricAvailable) {
        const biometricSuccess = await this.authenticateWithBiometric();
        if (biometricSuccess) return true;
      }
    }

    // If biometric fails or not enabled, PIN will be requested by the UI
    return false;
  }
}
