import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  STEP: 'onboarding_step',
  DATA: 'onboarding_data',
  COMPLETED: 'onboarding_completed',
};

export const OnboardingStorage = {
  async saveProgress(step: number, data: any) {
    try {
      await AsyncStorage.setItem(KEYS.STEP, String(step));
      await AsyncStorage.setItem(KEYS.DATA, JSON.stringify(data));
    } catch (error) {
      console.log('Error saving onboarding progress', error);
    }
  },

  async getProgress() {
    try {
      const step = await AsyncStorage.getItem(KEYS.STEP);
      const data = await AsyncStorage.getItem(KEYS.DATA);
      return {
        step: step ? parseInt(step, 10) : 0,
        data: data ? JSON.parse(data) : {},
      };
    } catch (error) {
      return { step: 0, data: {} };
    }
  },

  async clearProgress() {
    try {
      await AsyncStorage.multiRemove([KEYS.STEP, KEYS.DATA]);
      await AsyncStorage.setItem(KEYS.COMPLETED, 'true');
    } catch (error) {
      console.log('Error clearing onboarding progress', error);
    }
  },

  async isOnboardingCompleted() {
    try {
      const completed = await AsyncStorage.getItem(KEYS.COMPLETED);
      return completed === 'true';
    } catch (error) {
      return false;
    }
  },

  async hasIncompleteOnboarding() {
    try {
      const step = await AsyncStorage.getItem(KEYS.STEP);
      const completed = await AsyncStorage.getItem(KEYS.COMPLETED);
      return step !== null && parseInt(step, 10) >= 0 && completed !== 'true';
    } catch (error) {
      return false;
    }
  },

  async startOnboarding() {
    try {
      await AsyncStorage.setItem(KEYS.STEP, '0');
      await AsyncStorage.removeItem(KEYS.COMPLETED);
    } catch (error) {
      console.log('Error starting onboarding', error);
    }
  },

  async resetAll() {
    try {
      await AsyncStorage.multiRemove([KEYS.STEP, KEYS.DATA, KEYS.COMPLETED]);
    } catch (error) {
      console.log('Error resetting onboarding', error);
    }
  },
};
