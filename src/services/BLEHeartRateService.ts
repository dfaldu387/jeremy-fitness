import { Platform, PermissionsAndroid } from 'react-native';
import { BleManager, Device, Characteristic, Service, State } from 'react-native-ble-plx';
import LocalGetHelper from '../helper/LocalGetHelper';
import LocalSetHelper from '../helper/LocalSetHelper';

// Standard BLE Heart Rate Service and Characteristic UUIDs
const HEART_RATE_SERVICE_UUID = '0000180d-0000-1000-8000-00805f9b34fb';
const HEART_RATE_MEASUREMENT_UUID = '00002a37-0000-1000-8000-00805f9b34fb';

// Short form UUIDs (some devices use these)
const HR_SERVICE_SHORT = '180D';
const HR_MEASUREMENT_SHORT = '2A37';

// Common proprietary fitness band service UUIDs
const KNOWN_HR_SERVICES: { uuid: string; charUuid: string; name: string }[] = [
  // Standard BLE Heart Rate Profile
  { uuid: '0000180d-0000-1000-8000-00805f9b34fb', charUuid: '00002a37-0000-1000-8000-00805f9b34fb', name: 'Standard HR' },
  // Xiaomi / Mi Band
  { uuid: '0000fee0-0000-1000-8000-00805f9b34fb', charUuid: '00000006-0000-3512-2118-0009af100700', name: 'Mi Band HR' },
  // Some generic fitness bands
  { uuid: '0000fee7-0000-1000-8000-00805f9b34fb', charUuid: '0000fec8-0000-1000-8000-00805f9b34fb', name: 'Generic Band' },
];

export interface BLEDevice {
  id: string;
  name: string;
  rssi: number | null;
}

export type BLEHeartRateCallback = (heartRate: number) => void;
export type BLEDeviceFoundCallback = (device: BLEDevice) => void;
export type BLEConnectionCallback = (connected: boolean) => void;

class BLEHeartRateServiceClass {
  private manager: BleManager;
  private connectedDevice: Device | null = null;
  private isScanning: boolean = false;

  private heartRateCallbacks: BLEHeartRateCallback[] = [];
  private deviceFoundCallbacks: BLEDeviceFoundCallback[] = [];
  private connectionCallbacks: BLEConnectionCallback[] = [];

  private lastHeartRate: number = 0;
  private discoveredDevices: Map<string, BLEDevice> = new Map();
  private monitoringSubscription: any = null;
  private allMonitoringSubscriptions: any[] = []; // Track all subscriptions for cleanup

  // Last disconnected device — kept so scan modal can show it for reconnection
  // even when iOS system BT keeps the device connected (not advertising)
  private lastDisconnectedDevice: BLEDevice | null = null;

  constructor() {
    this.manager = new BleManager();
  }

  // Request BLE permissions (Android 12+)
  async requestPermissions(): Promise<boolean> {
    if (Platform.OS === 'android') {
      const apiLevel = Platform.Version;
      if (apiLevel >= 31) {
        const results = await PermissionsAndroid.requestMultiple([
          PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
          PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        ]);
        return (
          results[PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN] === 'granted' &&
          results[PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT] === 'granted' &&
          results[PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION] === 'granted'
        );
      } else {
        const result = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        );
        return result === 'granted';
      }
    }
    return true;
  }

  // Check if BLE is powered on
  async isBLEReady(): Promise<boolean> {
    const state = await this.manager.state();
    return state === State.PoweredOn;
  }

  // Start scanning for ALL nearby BLE devices (no UUID filter)
  async startScan(): Promise<void> {
    if (this.isScanning) {
      console.log('[BLEHeartRate] Already scanning');
      return;
    }

    const hasPermission = await this.requestPermissions();
    if (!hasPermission) {
      console.warn('[BLEHeartRate] BLE permissions not granted');
      return;
    }

    const ready = await this.isBLEReady();
    if (!ready) {
      console.warn('[BLEHeartRate] Bluetooth is not powered on');
      return;
    }

    this.discoveredDevices.clear();
    this.isScanning = true;
    console.log('[BLEHeartRate] Starting scan for ALL BLE devices (no UUID filter)...');

    // Scan without UUID filter - this finds ALL nearby BLE devices
    // including fitness bands with proprietary services
    this.manager.startDeviceScan(
      null, // No UUID filter - find all devices
      { allowDuplicates: false },
      (error, device) => {
        if (error) {
          console.error('[BLEHeartRate] Scan error:', error.message);
          this.isScanning = false;
          return;
        }

        if (device && device.name && !this.discoveredDevices.has(device.id)) {
          const bleDevice: BLEDevice = {
            id: device.id,
            name: device.name || device.localName || 'Unknown Device',
            rssi: device.rssi,
          };
          this.discoveredDevices.set(device.id, bleDevice);
          console.log(`[BLEHeartRate] Found device: ${bleDevice.name} (${bleDevice.id}) RSSI: ${bleDevice.rssi}`);
          this.deviceFoundCallbacks.forEach(cb => cb(bleDevice));
        }
      },
    );

    // Auto-stop scan after 15 seconds
    setTimeout(() => {
      this.stopScan();
    }, 15000);
  }

  // Stop scanning
  stopScan(): void {
    if (this.isScanning) {
      this.manager.stopDeviceScan();
      this.isScanning = false;
      console.log('[BLEHeartRate] Scan stopped');
    }
  }

  // Connect to a specific device
  async connectToDevice(deviceId: string): Promise<boolean> {
    try {
      this.stopScan();
      console.log(`[BLEHeartRate] Connecting to device: ${deviceId}`);

      const device = await this.manager.connectToDevice(deviceId, {
        requestMTU: 512,
      });
      console.log(`[BLEHeartRate] Connected to: ${device.name || device.id}`);

      await device.discoverAllServicesAndCharacteristics();
      console.log('[BLEHeartRate] Services and characteristics discovered');

      this.connectedDevice = device;

      // Save device for auto-connect next time
      const deviceName = device.name || device.localName || 'Unknown Device';
      LocalSetHelper.saveBLEHeartRateDevice({ id: device.id, name: deviceName });
      console.log(`[BLEHeartRate] Saved device for auto-connect: ${deviceName}`);

      // Clear last disconnected device since we successfully reconnected
      this.lastDisconnectedDevice = null;

      // Log all available services for debugging
      await this.logDeviceServices(device);

      // Monitor disconnection
      this.manager.onDeviceDisconnected(deviceId, (error, disconnectedDevice) => {
        console.log(`[BLEHeartRate] Device disconnected: ${disconnectedDevice?.name || deviceId}`);
        this.connectedDevice = null;
        this.monitoringSubscription = null;
        this.connectionCallbacks.forEach(cb => cb(false));
      });

      // Try to start heart rate monitoring (tries standard + proprietary)
      const hrStarted = await this.startHeartRateMonitoring(device);

      if (hrStarted) {
        this.connectionCallbacks.forEach(cb => cb(true));
      } else {
        console.warn('[BLEHeartRate] Connected but could not find HR characteristic - monitoring all notify characteristics');
        // Fallback: monitor ALL notifiable characteristics for HR data
        await this.monitorAllNotifiableCharacteristics(device);
        this.connectionCallbacks.forEach(cb => cb(true));
      }

      return true;
    } catch (error: any) {
      console.error('[BLEHeartRate] Connection error:', error.message);
      this.connectionCallbacks.forEach(cb => cb(false));
      return false;
    }
  }

  // Log all services and characteristics for debugging
  private async logDeviceServices(device: Device): Promise<void> {
    try {
      const services = await device.services();
      console.log(`[BLEHeartRate] Device has ${services.length} services:`);

      for (const service of services) {
        console.log(`[BLEHeartRate]   Service: ${service.uuid}`);
        try {
          const chars = await device.characteristicsForService(service.uuid);
          for (const char of chars) {
            const props: string[] = [];
            if (char.isReadable) props.push('READ');
            if (char.isWritableWithResponse) props.push('WRITE');
            if (char.isWritableWithoutResponse) props.push('WRITE_NO_RESP');
            if (char.isNotifiable) props.push('NOTIFY');
            if (char.isIndicatable) props.push('INDICATE');
            console.log(`[BLEHeartRate]     Char: ${char.uuid} [${props.join(', ')}]`);
          }
        } catch (e) {
          console.log(`[BLEHeartRate]     (could not read characteristics)`);
        }
      }
    } catch (error) {
      console.error('[BLEHeartRate] Error logging services:', error);
    }
  }

  // Start monitoring HR characteristic - tries standard first, then proprietary
  private async startHeartRateMonitoring(device: Device): Promise<boolean> {
    console.log('[BLEHeartRate] Trying to find HR characteristic...');

    // Try each known HR service/characteristic pair
    for (const knownService of KNOWN_HR_SERVICES) {
      try {
        const chars = await device.characteristicsForService(knownService.uuid);
        const hrChar = chars.find(
          c => c.uuid.toLowerCase() === knownService.charUuid.toLowerCase() && (c.isNotifiable || c.isIndicatable),
        );

        if (hrChar) {
          console.log(`[BLEHeartRate] Found HR characteristic via ${knownService.name}: ${hrChar.uuid}`);
          this.monitorCharacteristic(device, knownService.uuid, hrChar.uuid);
          return true;
        }
      } catch (e) {
        // Service not available on this device, try next
      }
    }

    // Try short-form UUIDs
    try {
      const chars = await device.characteristicsForService(HR_SERVICE_SHORT);
      const hrChar = chars.find(c =>
        c.uuid.toUpperCase().includes(HR_MEASUREMENT_SHORT) && (c.isNotifiable || c.isIndicatable),
      );
      if (hrChar) {
        console.log(`[BLEHeartRate] Found HR characteristic via short UUID: ${hrChar.uuid}`);
        this.monitorCharacteristic(device, HR_SERVICE_SHORT, hrChar.uuid);
        return true;
      }
    } catch (e) {
      // Short UUID not available either
    }

    console.warn('[BLEHeartRate] No standard/known HR service found on device');
    return false;
  }

  // Monitor a specific characteristic for HR data
  private monitorCharacteristic(device: Device, serviceUuid: string, charUuid: string): void {
    console.log(`[BLEHeartRate] Monitoring characteristic: ${charUuid} on service: ${serviceUuid}`);

    this.monitoringSubscription = device.monitorCharacteristicForService(
      serviceUuid,
      charUuid,
      (error, characteristic) => {
        if (error) {
          console.error('[BLEHeartRate] HR monitor error:', error.message);
          return;
        }

        if (characteristic?.value) {
          const heartRate = this.parseHeartRate(characteristic.value);
          if (heartRate > 0 && heartRate !== this.lastHeartRate) {
            const timestamp = new Date().toLocaleTimeString();
            console.log(`[BLEHeartRate ${timestamp}] HR: ${heartRate} bpm`);
            this.lastHeartRate = heartRate;
            this.heartRateCallbacks.forEach(cb => cb(heartRate));
          }
        }
      },
    );
  }

  // Fallback: Monitor ALL notifiable characteristics and try to extract HR
  private async monitorAllNotifiableCharacteristics(device: Device): Promise<void> {
    try {
      const services = await device.services();

      for (const service of services) {
        // Skip standard non-HR services
        const uuid = service.uuid.toLowerCase();
        if (uuid.includes('1800') || uuid.includes('1801') || uuid.includes('180a')) {
          continue; // GAP, GATT, Device Info - skip
        }

        try {
          const chars = await device.characteristicsForService(service.uuid);

          for (const char of chars) {
            if (char.isNotifiable || char.isIndicatable) {
              console.log(`[BLEHeartRate] Monitoring notify char: ${char.uuid} on service: ${service.uuid}`);

              const sub = device.monitorCharacteristicForService(
                service.uuid,
                char.uuid,
                (error, characteristic) => {
                  if (error) return;

                  if (characteristic?.value) {
                    const hr = this.tryExtractHeartRate(characteristic.value);
                    if (hr > 0) {
                      const timestamp = new Date().toLocaleTimeString();
                      console.log(`[BLEHeartRate ${timestamp}] HR from ${char.uuid}: ${hr} bpm`);
                      if (hr !== this.lastHeartRate) {
                        this.lastHeartRate = hr;
                        this.heartRateCallbacks.forEach(cb => cb(hr));
                      }
                    }
                  }
                },
              );
              this.allMonitoringSubscriptions.push(sub);
            }
          }
        } catch (e) {
          // Could not read characteristics for this service
        }
      }
    } catch (error) {
      console.error('[BLEHeartRate] Error monitoring all characteristics:', error);
    }
  }

  // Try to extract heart rate from raw BLE data (multiple formats)
  private tryExtractHeartRate(base64Value: string): number {
    try {
      const rawData = this.base64ToBytes(base64Value);
      if (rawData.length < 2) return 0;

      // Try standard BLE HR format first
      const standardHR = this.parseHeartRate(base64Value);
      if (standardHR >= 30 && standardHR <= 220) {
        return standardHR;
      }

      // Try: HR might be at different byte positions
      for (let i = 0; i < rawData.length; i++) {
        const val = rawData[i];
        if (val >= 40 && val <= 200) {
          // Possible HR value - but only return if it looks reasonable
          // Check if adjacent bytes are not also in HR range (would indicate non-HR data)
          const prevInRange = i > 0 && rawData[i - 1] >= 40 && rawData[i - 1] <= 200;
          const nextInRange = i < rawData.length - 1 && rawData[i + 1] >= 40 && rawData[i + 1] <= 200;
          if (!prevInRange && !nextInRange) {
            return val;
          }
        }
      }

      return 0;
    } catch (error) {
      return 0;
    }
  }

  // Parse standard BLE Heart Rate Measurement value
  private parseHeartRate(base64Value: string): number {
    try {
      const rawData = this.base64ToBytes(base64Value);
      if (rawData.length < 2) return 0;

      const flags = rawData[0];
      const is16Bit = (flags & 0x01) === 1;

      if (is16Bit && rawData.length >= 3) {
        return rawData[1] | (rawData[2] << 8);
      }
      return rawData[1];
    } catch (error) {
      console.error('[BLEHeartRate] Parse error:', error);
      return 0;
    }
  }

  // Base64 decode helper
  private base64ToBytes(base64: string): Uint8Array {
    const binaryString = atob(base64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  }

  // Disconnect from current device — full cleanup from everywhere
  async disconnect(): Promise<void> {
    // ALWAYS clear saved device FIRST — regardless of connectedDevice state
    // This prevents the race condition where onDeviceDisconnected callback
    // sets connectedDevice=null before we get here, causing clearSavedDevice to be skipped
    await this.clearSavedDevice();
    console.log('[BLEHeartRate] Saved device cleared — will not auto-reconnect on app restart');

    // Clean up primary monitoring subscription
    if (this.monitoringSubscription) {
      try {
        this.monitoringSubscription.remove();
      } catch (e) {}
      this.monitoringSubscription = null;
    }

    // Clean up ALL fallback monitoring subscriptions
    for (const sub of this.allMonitoringSubscriptions) {
      try {
        sub.remove();
      } catch (e) {}
    }
    this.allMonitoringSubscriptions = [];

    if (this.connectedDevice) {
      const deviceId = this.connectedDevice.id;
      const deviceName = this.connectedDevice.name || this.connectedDevice.localName || 'Unknown';

      // Save device info for scan list before clearing everything
      // This allows the user to find and reconnect even if iOS system BT
      // keeps the device connected (so it won't appear in BLE scan)
      this.lastDisconnectedDevice = {
        id: deviceId,
        name: deviceName,
        rssi: null,
      };
      console.log(`[BLEHeartRate] Saved last disconnected device for reconnection: ${deviceName}`);

      try {
        await this.manager.cancelDeviceConnection(deviceId);
        console.log(`[BLEHeartRate] Disconnected from: ${deviceName}`);
      } catch (error: any) {
        console.error('[BLEHeartRate] Disconnect error:', error.message);
      }
      this.connectedDevice = null;
      this.lastHeartRate = 0;

      // Notify all listeners
      this.connectionCallbacks.forEach(cb => cb(false));
    }
  }

  // Subscribe to heart rate updates
  onHeartRate(callback: BLEHeartRateCallback): () => void {
    this.heartRateCallbacks.push(callback);
    return () => {
      this.heartRateCallbacks = this.heartRateCallbacks.filter(cb => cb !== callback);
    };
  }

  // Subscribe to device discovery events
  onDeviceFound(callback: BLEDeviceFoundCallback): () => void {
    this.deviceFoundCallbacks.push(callback);
    return () => {
      this.deviceFoundCallbacks = this.deviceFoundCallbacks.filter(cb => cb !== callback);
    };
  }

  // Subscribe to connection state changes
  onConnectionChange(callback: BLEConnectionCallback): () => void {
    this.connectionCallbacks.push(callback);
    return () => {
      this.connectionCallbacks = this.connectionCallbacks.filter(cb => cb !== callback);
    };
  }

  // Get discovered devices
  getDiscoveredDevices(): BLEDevice[] {
    return Array.from(this.discoveredDevices.values());
  }

  // Check if connected
  isConnected(): boolean {
    return this.connectedDevice !== null;
  }

  // Get last known heart rate
  getLastHeartRate(): number {
    return this.lastHeartRate;
  }

  // Get connected device name
  getConnectedDeviceName(): string | null {
    return this.connectedDevice?.name || this.connectedDevice?.localName || null;
  }

  // Get last disconnected device (for showing in scan list when device
  // is still connected to iOS system BT and not advertising)
  getLastDisconnectedDevice(): BLEDevice | null {
    return this.lastDisconnectedDevice;
  }

  // Clear last disconnected device (after successful reconnection)
  clearLastDisconnectedDevice(): void {
    this.lastDisconnectedDevice = null;
  }

  // Auto-connect to last saved BLE HR device
  async autoConnect(): Promise<boolean> {
    const savedDevice = LocalGetHelper.getBLEHeartRateDevice();
    if (!savedDevice) {
      console.log('[BLEHeartRate] No saved device for auto-connect');
      return false;
    }

    if (this.connectedDevice) {
      console.log('[BLEHeartRate] Already connected, skipping auto-connect');
      return true;
    }

    const ready = await this.isBLEReady();
    if (!ready) {
      console.warn('[BLEHeartRate] Bluetooth not powered on, cannot auto-connect');
      return false;
    }

    const hasPermission = await this.requestPermissions();
    if (!hasPermission) {
      console.warn('[BLEHeartRate] BLE permissions not granted for auto-connect');
      return false;
    }

    console.log(`[BLEHeartRate] Auto-connecting to saved device: ${savedDevice.name} (${savedDevice.id})`);

    try {
      const connected = await this.connectToDevice(savedDevice.id);
      if (connected) {
        console.log(`[BLEHeartRate] Auto-connect successful: ${savedDevice.name}`);
      } else {
        console.warn(`[BLEHeartRate] Auto-connect failed for: ${savedDevice.name}`);
      }
      return connected;
    } catch (error: any) {
      console.warn(`[BLEHeartRate] Auto-connect error: ${error.message}`);
      return false;
    }
  }

  // Get saved device info (without connecting)
  getSavedDevice(): { id: string; name: string } | null {
    return LocalGetHelper.getBLEHeartRateDevice();
  }

  // Clear saved device
  async clearSavedDevice(): Promise<void> {
    await LocalSetHelper.clearBLEHeartRateDevice();
    console.log('[BLEHeartRate] Saved device cleared');
  }

  // Cleanup
  destroy(): void {
    this.stopScan();
    this.disconnect();
    this.manager.destroy();
  }
}

export const BLEHeartRateService = new BLEHeartRateServiceClass();
export default BLEHeartRateService;
