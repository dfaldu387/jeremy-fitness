/**
 * ICDeviceManager Service
 * React Native interface for ICDeviceManager SDK (Smart Scale)
 * SDK Version: 1.3.0_b1005
 */

import {NativeModules, NativeEventEmitter, Platform} from 'react-native';

const {ICDeviceManagerModule} = NativeModules;

// Event emitter for native module events
const eventEmitter = ICDeviceManagerModule
  ? new NativeEventEmitter(ICDeviceManagerModule)
  : null;

// Types
export interface ICDevice {
  macAddress: string;
  name: string;
  type: number;
  subType: number;
}

export interface ICScanDeviceInfo extends ICDevice {
  rssi: number;
}

export interface ICWeightData {
  weight_kg: number;
  weight_lb: number;
  weight_g: number;
  isStabilized: boolean;
  bmi: number;
  bodyFatPercent: number;
  musclePercent: number;
  moisturePercent: number;
  boneMass: number;
  bmr: number;
  visceralFat: number;
  subcutaneousFatPercent: number;
  proteinPercent: number;
  physicalAge: number;
  bodyScore: number;
  bodyType: number;
  hr: number;
  isSupportHR: boolean;
  userId: number;
  time: number;
  imp: number;
}

export interface ICUserInfo {
  userId?: number;
  height?: number; // in cm
  weight?: number; // in kg
  age?: number;
  sex?: number; // 0: male, 1: female
}

export type BleState =
  | 'poweredOn'
  | 'poweredOff'
  | 'unauthorized'
  | 'unsupported'
  | 'unknown';

export type ConnectionState =
  | 'connected'
  | 'disconnected'
  | 'connecting'
  | 'unknown';

// Event listener types
type EventCallback<T> = (data: T) => void;

interface EventSubscription {
  remove: () => void;
}

class ICDeviceManagerService {
  private isInitialized: boolean = false;
  private eventSubscriptions: EventSubscription[] = [];

  /**
   * Check if the module is available (iOS only for now)
   */
  isAvailable(): boolean {
    return Platform.OS === 'ios' && ICDeviceManagerModule != null;
  }

  /**
   * Initialize the SDK
   */
  async initialize(): Promise<{success: boolean; version: string}> {
    if (!this.isAvailable()) {
      throw new Error('ICDeviceManager is only available on iOS');
    }

    const result = await ICDeviceManagerModule.initSDK();
    this.isInitialized = result.success;
    return result;
  }

  /**
   * Get SDK version
   */
  async getVersion(): Promise<string> {
    if (!this.isAvailable()) {
      return 'N/A';
    }
    return ICDeviceManagerModule.getSDKVersion();
  }

  /**
   * Check if Bluetooth is enabled
   */
  async isBLEEnabled(): Promise<boolean> {
    if (!this.isAvailable()) {
      return false;
    }
    return ICDeviceManagerModule.isBLEEnabled();
  }

  /**
   * Start scanning for devices
   */
  async startScan(): Promise<{success: boolean}> {
    if (!this.isAvailable()) {
      throw new Error('ICDeviceManager is only available on iOS');
    }
    return ICDeviceManagerModule.startScan();
  }

  /**
   * Stop scanning for devices
   */
  async stopScan(): Promise<{success: boolean}> {
    if (!this.isAvailable()) {
      throw new Error('ICDeviceManager is only available on iOS');
    }
    return ICDeviceManagerModule.stopScan();
  }

  /**
   * Connect to a device by MAC address
   */
  async connectDevice(
    macAddress: string,
  ): Promise<{success: boolean; macAddress: string}> {
    if (!this.isAvailable()) {
      throw new Error('ICDeviceManager is only available on iOS');
    }
    return ICDeviceManagerModule.connectDevice(macAddress);
  }

  /**
   * Disconnect from a device
   */
  async disconnectDevice(macAddress: string): Promise<{success: boolean}> {
    if (!this.isAvailable()) {
      throw new Error('ICDeviceManager is only available on iOS');
    }
    return ICDeviceManagerModule.disconnectDevice(macAddress);
  }

  /**
   * Update user info for body composition calculations
   */
  async updateUserInfo(userInfo: ICUserInfo): Promise<{success: boolean}> {
    if (!this.isAvailable()) {
      throw new Error('ICDeviceManager is only available on iOS');
    }
    return ICDeviceManagerModule.updateUserInfo(userInfo);
  }

  /**
   * Get list of scanned devices
   */
  async getScannedDevices(): Promise<ICDevice[]> {
    if (!this.isAvailable()) {
      return [];
    }
    return ICDeviceManagerModule.getScannedDevices();
  }

  // Event Listeners

  /**
   * Listen for SDK initialization completion
   */
  onInitFinish(callback: EventCallback<{success: boolean}>): EventSubscription {
    if (!eventEmitter) {
      return {remove: () => {}};
    }
    const subscription = eventEmitter.addListener('onInitFinish', callback);
    this.eventSubscriptions.push(subscription);
    return subscription;
  }

  /**
   * Listen for Bluetooth state changes
   */
  onBleState(callback: EventCallback<{state: BleState}>): EventSubscription {
    if (!eventEmitter) {
      return {remove: () => {}};
    }
    const subscription = eventEmitter.addListener('onBleState', callback);
    this.eventSubscriptions.push(subscription);
    return subscription;
  }

  /**
   * Listen for device found during scanning
   */
  onDeviceFound(callback: EventCallback<ICScanDeviceInfo>): EventSubscription {
    if (!eventEmitter) {
      return {remove: () => {}};
    }
    const subscription = eventEmitter.addListener('onDeviceFound', callback);
    this.eventSubscriptions.push(subscription);
    return subscription;
  }

  /**
   * Listen for device connection state changes
   */
  onDeviceConnectionChanged(
    callback: EventCallback<{device: ICDevice; state: ConnectionState}>,
  ): EventSubscription {
    if (!eventEmitter) {
      return {remove: () => {}};
    }
    const subscription = eventEmitter.addListener(
      'onDeviceConnectionChanged',
      callback,
    );
    this.eventSubscriptions.push(subscription);
    return subscription;
  }

  /**
   * Listen for weight data from scale
   */
  onReceiveWeightData(
    callback: EventCallback<{device: ICDevice; data: ICWeightData}>,
  ): EventSubscription {
    if (!eventEmitter) {
      return {remove: () => {}};
    }
    const subscription = eventEmitter.addListener(
      'onReceiveWeightData',
      callback,
    );
    this.eventSubscriptions.push(subscription);
    return subscription;
  }

  /**
   * Listen for battery updates
   */
  onReceiveBattery(
    callback: EventCallback<{device: ICDevice; battery: number}>,
  ): EventSubscription {
    if (!eventEmitter) {
      return {remove: () => {}};
    }
    const subscription = eventEmitter.addListener('onReceiveBattery', callback);
    this.eventSubscriptions.push(subscription);
    return subscription;
  }

  /**
   * Listen for scan completion
   */
  onScanFinish(
    callback: EventCallback<{devices: ICDevice[]}>,
  ): EventSubscription {
    if (!eventEmitter) {
      return {remove: () => {}};
    }
    const subscription = eventEmitter.addListener('onScanFinish', callback);
    this.eventSubscriptions.push(subscription);
    return subscription;
  }

  /**
   * Remove all event subscriptions
   */
  removeAllListeners(): void {
    this.eventSubscriptions.forEach(subscription => subscription.remove());
    this.eventSubscriptions = [];
  }
}

// Export singleton instance
export const icDeviceManager = new ICDeviceManagerService();
export default icDeviceManager;
