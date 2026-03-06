import { Platform, PermissionsAndroid } from 'react-native';
import { BleManager, Device, State } from 'react-native-ble-plx';

// Known smart jump rope service UUIDs
const KNOWN_ROPE_SERVICES: { uuid: string; charUuid: string; name: string }[] = [
  // Common Chinese smart rope chipsets (FFF0 service)
  { uuid: '0000fff0-0000-1000-8000-00805f9b34fb', charUuid: '0000fff1-0000-1000-8000-00805f9b34fb', name: 'FFF0 Rope' },
  // FFE0 service (some Nordic-based ropes)
  { uuid: '0000ffe0-0000-1000-8000-00805f9b34fb', charUuid: '0000ffe1-0000-1000-8000-00805f9b34fb', name: 'FFE0 Rope' },
  // Nordic UART Service
  { uuid: '6e400001-b5a3-f393-e0a9-e50e24dcca9e', charUuid: '6e400003-b5a3-f393-e0a9-e50e24dcca9e', name: 'Nordic UART' },
];

// Heuristic patterns for rope-like device names
const ROPE_NAME_PATTERNS = [
  /rope/i, /jump/i, /skip/i, /tangram/i, /sr\d/i, /yunmai/i, /beast/i,
  /count/i, /fitness.*rope/i, /smart.*rope/i, /ropefitness/i,
];

export interface BLEJumpRopeDevice {
  id: string;
  name: string;
  rssi: number | null;
  isLikelyRope: boolean;
}

export type JumpCountCallback = (jumpCount: number) => void;
export type RopeDeviceFoundCallback = (device: BLEJumpRopeDevice) => void;
export type RopeConnectionCallback = (connected: boolean) => void;

class BLEJumpRopeServiceClass {
  private manager: BleManager;
  private connectedDevice: Device | null = null;
  private isScanning: boolean = false;

  private jumpCountCallbacks: JumpCountCallback[] = [];
  private deviceFoundCallbacks: RopeDeviceFoundCallback[] = [];
  private connectionCallbacks: RopeConnectionCallback[] = [];

  private discoveredDevices: Map<string, BLEJumpRopeDevice> = new Map();
  private monitoringSubscriptions: any[] = [];
  private scanTimeoutId: ReturnType<typeof setTimeout> | null = null;

  // Jump count tracking
  private currentJumpCount: number = 0;
  private baselineOffset: number = 0;
  private baselineSet: boolean = false;

  // Auto-detect state
  private detectedCharUuid: string | null = null;
  private detectedServiceUuid: string | null = null;
  private candidateValues: Map<string, number[]> = new Map(); // charUuid -> last values
  private lockedCharUuid: string | null = null;
  private notificationCount: Map<string, number> = new Map(); // charUuid -> count
  private fallbackMode: boolean = false;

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

  async isBLEReady(): Promise<boolean> {
    const state = await this.manager.state();
    return state === State.PoweredOn;
  }

  // Check if a device name looks like a jump rope
  private isLikelyRope(name: string): boolean {
    return ROPE_NAME_PATTERNS.some(pattern => pattern.test(name));
  }

  // Start scanning for all BLE devices
  async startScan(): Promise<void> {
    if (this.isScanning) {
      console.log('[BLEJumpRope] Already scanning');
      return;
    }

    const hasPermission = await this.requestPermissions();
    if (!hasPermission) {
      console.warn('[BLEJumpRope] BLE permissions not granted');
      return;
    }

    const ready = await this.isBLEReady();
    if (!ready) {
      console.warn('[BLEJumpRope] Bluetooth is not powered on');
      return;
    }

    this.discoveredDevices.clear();
    this.isScanning = true;
    console.log('[BLEJumpRope] Starting scan for BLE devices...');

    this.manager.startDeviceScan(
      null,
      { allowDuplicates: false },
      (error, device) => {
        if (error) {
          console.error('[BLEJumpRope] Scan error:', error.message);
          this.isScanning = false;
          return;
        }

        if (device && device.name && !this.discoveredDevices.has(device.id)) {
          const deviceName = device.name || device.localName || 'Unknown Device';
          const bleDevice: BLEJumpRopeDevice = {
            id: device.id,
            name: deviceName,
            rssi: device.rssi,
            isLikelyRope: this.isLikelyRope(deviceName),
          };
          this.discoveredDevices.set(device.id, bleDevice);
          console.log(`[BLEJumpRope] Found: ${bleDevice.name} (${bleDevice.id}) RSSI: ${bleDevice.rssi} ${bleDevice.isLikelyRope ? '[ROPE?]' : ''}`);
          this.deviceFoundCallbacks.forEach(cb => cb(bleDevice));
        }
      },
    );

    // Auto-stop scan after 15 seconds
    this.scanTimeoutId = setTimeout(() => {
      this.stopScan();
    }, 15000);
  }

  stopScan(): void {
    if (this.scanTimeoutId) {
      clearTimeout(this.scanTimeoutId);
      this.scanTimeoutId = null;
    }
    if (this.isScanning) {
      this.manager.stopDeviceScan();
      this.isScanning = false;
      console.log('[BLEJumpRope] Scan stopped');
    }
  }

  // Connect to a device and start monitoring for jump data
  async connectToDevice(deviceId: string): Promise<boolean> {
    try {
      this.stopScan();
      console.log(`[BLEJumpRope] Connecting to device: ${deviceId}`);

      const device = await this.manager.connectToDevice(deviceId, {
        requestMTU: 512,
      });
      console.log(`[BLEJumpRope] Connected to: ${device.name || device.id}`);

      await device.discoverAllServicesAndCharacteristics();
      console.log('[BLEJumpRope] Services and characteristics discovered');

      this.connectedDevice = device;

      // Reset jump detection state
      this.resetAutoDetectState();

      // Log services for debugging
      await this.logDeviceServices(device);

      // Monitor disconnection
      this.manager.onDeviceDisconnected(deviceId, (error, disconnectedDevice) => {
        console.log(`[BLEJumpRope] Device disconnected: ${disconnectedDevice?.name || deviceId}`);
        this.connectedDevice = null;
        this.cleanupSubscriptions();
        this.connectionCallbacks.forEach(cb => cb(false));
      });

      // Try known rope protocols first, then auto-detect
      const knownStarted = await this.tryKnownProtocols(device);

      if (!knownStarted) {
        console.log('[BLEJumpRope] No known protocol matched, starting auto-detect...');
        await this.monitorAllNotifiableCharacteristics(device);
      }

      this.connectionCallbacks.forEach(cb => cb(true));
      return true;
    } catch (error: any) {
      console.error('[BLEJumpRope] Connection error:', error.message);
      this.connectionCallbacks.forEach(cb => cb(false));
      return false;
    }
  }

  private async logDeviceServices(device: Device): Promise<void> {
    try {
      const services = await device.services();
      console.log(`[BLEJumpRope] Device has ${services.length} services:`);
      for (const service of services) {
        console.log(`[BLEJumpRope]   Service: ${service.uuid}`);
        try {
          const chars = await device.characteristicsForService(service.uuid);
          for (const char of chars) {
            const props: string[] = [];
            if (char.isReadable) props.push('READ');
            if (char.isWritableWithResponse) props.push('WRITE');
            if (char.isWritableWithoutResponse) props.push('WRITE_NO_RESP');
            if (char.isNotifiable) props.push('NOTIFY');
            if (char.isIndicatable) props.push('INDICATE');
            console.log(`[BLEJumpRope]     Char: ${char.uuid} [${props.join(', ')}]`);
          }
        } catch (e) {
          console.log(`[BLEJumpRope]     (could not read characteristics)`);
        }
      }
    } catch (error) {
      console.error('[BLEJumpRope] Error logging services:', error);
    }
  }

  // Try known smart rope service/characteristic pairs
  private async tryKnownProtocols(device: Device): Promise<boolean> {
    for (const known of KNOWN_ROPE_SERVICES) {
      try {
        const chars = await device.characteristicsForService(known.uuid);
        const target = chars.find(
          c => c.uuid.toLowerCase() === known.charUuid.toLowerCase() && (c.isNotifiable || c.isIndicatable),
        );

        if (target) {
          console.log(`[BLEJumpRope] Found known protocol: ${known.name} (${target.uuid})`);
          this.detectedServiceUuid = known.uuid;
          this.detectedCharUuid = target.uuid;
          this.lockedCharUuid = target.uuid;

          const sub = device.monitorCharacteristicForService(
            known.uuid,
            target.uuid,
            (error, characteristic) => {
              if (error) {
                console.error('[BLEJumpRope] Monitor error:', error.message);
                return;
              }
              if (characteristic?.value) {
                this.parseKnownProtocolData(characteristic.value);
              }
            },
          );
          this.monitoringSubscriptions.push(sub);
          return true;
        }
      } catch (e) {
        // Service not available, try next
      }
    }
    return false;
  }

  // Parse jump count from known protocol data
  private parseKnownProtocolData(base64Value: string): void {
    try {
      const bytes = this.base64ToBytes(base64Value);
      if (bytes.length < 2) return;

      // Try common byte layouts for jump count:
      // Many ropes send count as uint16 LE at offset 1-2 or 2-3
      let jumpCount = 0;

      if (bytes.length >= 4) {
        // Try offset 2 (common in FFF0 ropes)
        jumpCount = bytes[2] | (bytes[3] << 8);
      }
      if (jumpCount === 0 && bytes.length >= 3) {
        // Try offset 1
        jumpCount = bytes[1] | (bytes[2] << 8);
      }
      if (jumpCount === 0 && bytes.length >= 2) {
        // Try offset 0
        jumpCount = bytes[0] | (bytes[1] << 8);
      }

      if (jumpCount > 0) {
        this.applyJumpCount(jumpCount);
      }
    } catch (error) {
      console.error('[BLEJumpRope] Parse error:', error);
    }
  }

  // Monitor all notifiable characteristics for auto-detection
  private async monitorAllNotifiableCharacteristics(device: Device): Promise<void> {
    try {
      const services = await device.services();

      for (const service of services) {
        const uuid = service.uuid.toLowerCase();
        // Skip standard non-data services
        if (uuid.includes('1800') || uuid.includes('1801') || uuid.includes('180a')) {
          continue;
        }

        try {
          const chars = await device.characteristicsForService(service.uuid);

          for (const char of chars) {
            if (char.isNotifiable || char.isIndicatable) {
              console.log(`[BLEJumpRope] Auto-detect: monitoring ${char.uuid} on ${service.uuid}`);

              const charKey = `${service.uuid}|${char.uuid}`;
              this.candidateValues.set(charKey, []);
              this.notificationCount.set(charKey, 0);

              const sub = device.monitorCharacteristicForService(
                service.uuid,
                char.uuid,
                (error, characteristic) => {
                  if (error) return;
                  if (characteristic?.value) {
                    this.processAutoDetectNotification(charKey, service.uuid, char.uuid, characteristic.value);
                  }
                },
              );
              this.monitoringSubscriptions.push(sub);
            }
          }
        } catch (e) {
          // Could not read characteristics for this service
        }
      }
    } catch (error) {
      console.error('[BLEJumpRope] Error in auto-detect monitoring:', error);
    }
  }

  // Process notification during auto-detect phase
  private processAutoDetectNotification(charKey: string, serviceUuid: string, charUuid: string, base64Value: string): void {
    // If already locked on to a characteristic, only process that one
    if (this.lockedCharUuid && charKey !== this.lockedCharUuid) {
      return;
    }

    // If in fallback mode, count each notification as 1 jump
    if (this.fallbackMode && charKey === this.lockedCharUuid) {
      this.currentJumpCount++;
      const timestamp = new Date().toLocaleTimeString();
      console.log(`[BLEJumpRope ${timestamp}] Fallback jump count: ${this.currentJumpCount}`);
      this.jumpCountCallbacks.forEach(cb => cb(this.currentJumpCount));
      return;
    }

    const bytes = this.base64ToBytes(base64Value);
    if (bytes.length < 2) return;

    const count = (this.notificationCount.get(charKey) || 0) + 1;
    this.notificationCount.set(charKey, count);

    // Extract possible uint16 values from different offsets
    const possibleValues: number[] = [];
    for (let i = 0; i <= bytes.length - 2; i++) {
      possibleValues.push(bytes[i] | (bytes[i + 1] << 8));
    }

    const values = this.candidateValues.get(charKey) || [];

    // Try to find an incrementing uint16 counter
    if (values.length > 0) {
      for (let offset = 0; offset < possibleValues.length; offset++) {
        const currentVal = possibleValues[offset];
        // Check if this offset shows incrementing values
        const prevValues = values.map(v => {
          const prevBytes = this.base64ToBytes(v as unknown as string);
          if (prevBytes.length > offset + 1) {
            return prevBytes[offset] | (prevBytes[offset + 1] << 8);
          }
          return -1;
        }).filter(v => v >= 0);

        if (prevValues.length >= 2) {
          const allIncrementing = prevValues.every((v, i) => {
            if (i === 0) return true;
            return v >= prevValues[i - 1]; // Non-decreasing
          });

          if (allIncrementing && currentVal > prevValues[prevValues.length - 1]) {
            // 3 consecutive increments = lock on
            const incrementCount = prevValues.filter((v, i) => i > 0 && v > prevValues[i - 1]).length;
            if (incrementCount >= 2) {
              console.log(`[BLEJumpRope] Locked onto counter at char ${charUuid}, offset ${offset}`);
              this.lockedCharUuid = charKey;
              this.detectedServiceUuid = serviceUuid;
              this.detectedCharUuid = charUuid;

              // Apply jump count with baseline
              this.applyJumpCount(currentVal);
              return;
            }
          }
        }
      }
    }

    // Store raw base64 for comparison (store as any to avoid type complexity)
    (values as any[]).push(base64Value);
    if (values.length > 10) values.shift();
    this.candidateValues.set(charKey, values);

    // If already locked, try to read the counter
    if (this.lockedCharUuid === charKey) {
      // Try all uint16 offsets and use the largest reasonable value
      let bestCount = 0;
      for (const val of possibleValues) {
        if (val > 0 && val < 100000) {
          bestCount = Math.max(bestCount, val);
        }
      }
      if (bestCount > 0) {
        this.applyJumpCount(bestCount);
      }
      return;
    }

    // Fallback: after 10 notifications without finding a counter, use notification counting
    if (count >= 10 && !this.lockedCharUuid) {
      // Pick the characteristic with the most notifications
      let maxCount = 0;
      let maxKey = charKey;
      this.notificationCount.forEach((c, k) => {
        if (c > maxCount) {
          maxCount = c;
          maxKey = k;
        }
      });

      console.log(`[BLEJumpRope] No counter detected after 10 notifications. Falling back to notification counting on ${maxKey}`);
      this.lockedCharUuid = maxKey;
      this.fallbackMode = true;
      this.currentJumpCount = 0;
      this.jumpCountCallbacks.forEach(cb => cb(0));
    }
  }

  // Apply a jump count value with baseline offset
  private applyJumpCount(rawCount: number): void {
    if (!this.baselineSet) {
      this.baselineOffset = rawCount;
      this.baselineSet = true;
      console.log(`[BLEJumpRope] Baseline set: ${rawCount}`);
    }

    const adjustedCount = Math.max(0, rawCount - this.baselineOffset);
    if (adjustedCount !== this.currentJumpCount) {
      this.currentJumpCount = adjustedCount;
      const timestamp = new Date().toLocaleTimeString();
      console.log(`[BLEJumpRope ${timestamp}] Jump count: ${this.currentJumpCount} (raw: ${rawCount})`);
      this.jumpCountCallbacks.forEach(cb => cb(this.currentJumpCount));
    }
  }

  private base64ToBytes(base64: string): Uint8Array {
    const binaryString = atob(base64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  }

  private resetAutoDetectState(): void {
    this.currentJumpCount = 0;
    this.baselineOffset = 0;
    this.baselineSet = false;
    this.detectedCharUuid = null;
    this.detectedServiceUuid = null;
    this.lockedCharUuid = null;
    this.candidateValues.clear();
    this.notificationCount.clear();
    this.fallbackMode = false;
  }

  private cleanupSubscriptions(): void {
    for (const sub of this.monitoringSubscriptions) {
      try {
        sub.remove();
      } catch (e) {}
    }
    this.monitoringSubscriptions = [];
  }

  // Disconnect from the current device
  async disconnect(): Promise<void> {
    this.cleanupSubscriptions();

    if (this.connectedDevice) {
      const deviceId = this.connectedDevice.id;
      const deviceName = this.connectedDevice.name || this.connectedDevice.localName || 'Unknown';
      try {
        await this.manager.cancelDeviceConnection(deviceId);
        console.log(`[BLEJumpRope] Disconnected from: ${deviceName}`);
      } catch (error: any) {
        console.error('[BLEJumpRope] Disconnect error:', error.message);
      }
      this.connectedDevice = null;
      this.resetAutoDetectState();
      this.connectionCallbacks.forEach(cb => cb(false));
    }
  }

  // Reset jump count for a new session (without disconnecting)
  resetJumpCount(): void {
    this.currentJumpCount = 0;
    this.baselineSet = false;
    this.baselineOffset = 0;
    console.log('[BLEJumpRope] Jump count reset for new session');
  }

  // Subscribe to jump count updates
  onJumpCount(callback: JumpCountCallback): () => void {
    this.jumpCountCallbacks.push(callback);
    return () => {
      this.jumpCountCallbacks = this.jumpCountCallbacks.filter(cb => cb !== callback);
    };
  }

  // Subscribe to device discovery events
  onDeviceFound(callback: RopeDeviceFoundCallback): () => void {
    this.deviceFoundCallbacks.push(callback);
    return () => {
      this.deviceFoundCallbacks = this.deviceFoundCallbacks.filter(cb => cb !== callback);
    };
  }

  // Subscribe to connection state changes
  onConnectionChange(callback: RopeConnectionCallback): () => void {
    this.connectionCallbacks.push(callback);
    return () => {
      this.connectionCallbacks = this.connectionCallbacks.filter(cb => cb !== callback);
    };
  }

  getDiscoveredDevices(): BLEJumpRopeDevice[] {
    return Array.from(this.discoveredDevices.values());
  }

  isConnected(): boolean {
    return this.connectedDevice !== null;
  }

  getConnectedDeviceName(): string | null {
    return this.connectedDevice?.name || this.connectedDevice?.localName || null;
  }

  getJumpCount(): number {
    return this.currentJumpCount;
  }

  isScanningActive(): boolean {
    return this.isScanning;
  }

  destroy(): void {
    this.stopScan();
    this.disconnect();
    this.manager.destroy();
  }
}

export const BLEJumpRopeService = new BLEJumpRopeServiceClass();
export default BLEJumpRopeService;
