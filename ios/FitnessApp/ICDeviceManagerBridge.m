//
//  ICDeviceManagerBridge.m
//  FitnessApp
//
//  React Native bridge for ICDeviceManager SDK
//

#import "ICDeviceManagerBridge.h"
#import <TargetConditionals.h>

#if !TARGET_OS_SIMULATOR
#import <ICDeviceManager/ICDeviceManager.h>
#import <ICDeviceManager/ICDevice.h>
#import <ICDeviceManager/ICUserInfo.h>
#import <ICDeviceManager/ICWeightData.h>
#import <ICDeviceManager/ICScanDeviceInfo.h>
#import <ICDeviceManager/ICDeviceManagerConfig.h>
#endif

@implementation ICDeviceManagerBridge {
    BOOL hasListeners;
#if !TARGET_OS_SIMULATOR
    NSMutableArray<ICScanDeviceInfo *> *scannedDevices;
    ICDevice *connectedDevice;
#endif
}

RCT_EXPORT_MODULE(ICDeviceManagerModule);

- (instancetype)init {
    self = [super init];
    if (self) {
#if !TARGET_OS_SIMULATOR
        scannedDevices = [NSMutableArray new];
#endif
    }
    return self;
}

+ (BOOL)requiresMainQueueSetup {
    return YES;
}

- (NSArray<NSString *> *)supportedEvents {
    return @[
        @"onInitFinish",
        @"onBleState",
        @"onDeviceFound",
        @"onDeviceConnectionChanged",
        @"onReceiveWeightData",
        @"onReceiveWeightHistoryData",
        @"onReceiveBattery",
        @"onScanFinish"
    ];
}

- (void)startObserving {
    hasListeners = YES;
}

- (void)stopObserving {
    hasListeners = NO;
}

#pragma mark - React Native Methods

RCT_EXPORT_METHOD(initSDK:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject) {
#if TARGET_OS_SIMULATOR
    resolve(@{@"success": @YES, @"version": @"Simulator - SDK Not Available"});
#else
    dispatch_async(dispatch_get_main_queue(), ^{
        @try {
            [ICDeviceManager shared].delegate = self;
            [[ICDeviceManager shared] initMgr];
            resolve(@{@"success": @YES, @"version": [ICDeviceManager version] ?: @"unknown"});
        } @catch (NSException *exception) {
            reject(@"INIT_ERROR", exception.reason, nil);
        }
    });
#endif
}

RCT_EXPORT_METHOD(getSDKVersion:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject) {
#if TARGET_OS_SIMULATOR
    resolve(@"Simulator - SDK Not Available");
#else
    NSString *version = [ICDeviceManager version];
    resolve(version ?: @"unknown");
#endif
}

RCT_EXPORT_METHOD(startScan:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject) {
#if TARGET_OS_SIMULATOR
    resolve(@{@"success": @NO, @"message": @"Scanning not available on simulator"});
#else
    __weak typeof(self) weakSelf = self;
    dispatch_async(dispatch_get_main_queue(), ^{
        __strong typeof(weakSelf) strongSelf = weakSelf;
        if (!strongSelf) return;
        @try {
            [strongSelf->scannedDevices removeAllObjects];
            [[ICDeviceManager shared] scanDevice:strongSelf];
            resolve(@{@"success": @YES});
        } @catch (NSException *exception) {
            reject(@"SCAN_ERROR", exception.reason, nil);
        }
    });
#endif
}

RCT_EXPORT_METHOD(stopScan:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject) {
#if TARGET_OS_SIMULATOR
    resolve(@{@"success": @YES});
#else
    dispatch_async(dispatch_get_main_queue(), ^{
        @try {
            [[ICDeviceManager shared] stopScan];
            resolve(@{@"success": @YES});
        } @catch (NSException *exception) {
            reject(@"STOP_SCAN_ERROR", exception.reason, nil);
        }
    });
#endif
}

RCT_EXPORT_METHOD(connectDevice:(NSString *)macAddress
                  resolver:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject) {
#if TARGET_OS_SIMULATOR
    reject(@"SIMULATOR_ERROR", @"Device connection not available on simulator", nil);
#else
    __weak typeof(self) weakSelf = self;
    dispatch_async(dispatch_get_main_queue(), ^{
        __strong typeof(weakSelf) strongSelf = weakSelf;
        if (!strongSelf) return;

        ICScanDeviceInfo *targetDeviceInfo = nil;
        for (ICScanDeviceInfo *deviceInfo in strongSelf->scannedDevices) {
            if ([deviceInfo.macAddr isEqualToString:macAddress]) {
                targetDeviceInfo = deviceInfo;
                break;
            }
        }

        if (!targetDeviceInfo) {
            reject(@"DEVICE_NOT_FOUND", @"Device not found in scanned list", nil);
            return;
        }

        // Create ICDevice from ICScanDeviceInfo
        ICDevice *targetDevice = [[ICDevice alloc] init];
        targetDevice.macAddr = targetDeviceInfo.macAddr;

        [[ICDeviceManager shared] addDevice:targetDevice callback:^(ICDevice *device, ICAddDeviceCallBackCode code) {
            __strong typeof(weakSelf) innerSelf = weakSelf;
            if (!innerSelf) return;
            if (code == ICAddDeviceCallBackCodeSuccess) {
                innerSelf->connectedDevice = device;
                resolve(@{@"success": @YES, @"macAddress": device.macAddr ?: @""});
            } else {
                reject(@"CONNECT_ERROR", [NSString stringWithFormat:@"Failed to connect: %ld", (long)code], nil);
            }
        }];
    });
#endif
}

RCT_EXPORT_METHOD(disconnectDevice:(NSString *)macAddress
                  resolver:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject) {
#if TARGET_OS_SIMULATOR
    resolve(@{@"success": @YES});
#else
    __weak typeof(self) weakSelf = self;
    dispatch_async(dispatch_get_main_queue(), ^{
        __strong typeof(weakSelf) strongSelf = weakSelf;
        if (!strongSelf) return;

        if (!strongSelf->connectedDevice) {
            resolve(@{@"success": @YES});
            return;
        }

        [[ICDeviceManager shared] removeDevice:strongSelf->connectedDevice callback:^(ICDevice *device, ICRemoveDeviceCallBackCode code) {
            __strong typeof(weakSelf) innerSelf = weakSelf;
            if (!innerSelf) return;
            if (code == ICRemoveDeviceCallBackCodeSuccess) {
                innerSelf->connectedDevice = nil;
                resolve(@{@"success": @YES});
            } else {
                reject(@"DISCONNECT_ERROR", [NSString stringWithFormat:@"Failed to disconnect: %ld", (long)code], nil);
            }
        }];
    });
#endif
}

RCT_EXPORT_METHOD(updateUserInfo:(NSDictionary *)userDict
                  resolver:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject) {
#if TARGET_OS_SIMULATOR
    resolve(@{@"success": @YES});
#else
    dispatch_async(dispatch_get_main_queue(), ^{
        @try {
            ICUserInfo *userInfo = [[ICUserInfo alloc] init];
            userInfo.userId = [userDict[@"userId"] unsignedIntegerValue] ?: 1;
            userInfo.height = [userDict[@"height"] unsignedIntegerValue] ?: 170;
            userInfo.weight = [userDict[@"weight"] floatValue] ?: 70.0;
            userInfo.age = [userDict[@"age"] unsignedIntegerValue] ?: 25;
            userInfo.sex = [userDict[@"sex"] unsignedIntegerValue] ?: 0; // 0: male, 1: female

            [[ICDeviceManager shared] updateUserInfo:userInfo];
            resolve(@{@"success": @YES});
        } @catch (NSException *exception) {
            reject(@"UPDATE_USER_ERROR", exception.reason, nil);
        }
    });
#endif
}

RCT_EXPORT_METHOD(isBLEEnabled:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject) {
#if TARGET_OS_SIMULATOR
    resolve(@(NO));
#else
    BOOL isEnabled = [[ICDeviceManager shared] isBLEEnable];
    resolve(@(isEnabled));
#endif
}

RCT_EXPORT_METHOD(getScannedDevices:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject) {
#if TARGET_OS_SIMULATOR
    resolve(@[]);
#else
    NSMutableArray *devices = [NSMutableArray new];
    for (ICScanDeviceInfo *deviceInfo in scannedDevices) {
        [devices addObject:[self scanDeviceInfoToDictionary:deviceInfo]];
    }
    resolve(devices);
#endif
}

#pragma mark - Helper Methods

#if !TARGET_OS_SIMULATOR
- (NSDictionary *)deviceToDictionary:(ICDevice *)device {
    return @{
        @"macAddress": device.macAddr ?: @"",
        @"name": @"Smart Scale",
        @"type": @(0),
        @"subType": @(0)
    };
}

- (NSDictionary *)scanDeviceInfoToDictionary:(ICScanDeviceInfo *)info {
    return @{
        @"macAddress": info.macAddr ?: @"",
        @"name": info.name ?: @"Unknown Device",
        @"type": @(info.type),
        @"subType": @(info.subType),
        @"rssi": @(info.rssi)
    };
}

- (NSDictionary *)weightDataToDictionary:(ICWeightData *)data {
    return @{
        @"weight_kg": @(data.weight_kg),
        @"weight_lb": @(data.weight_lb),
        @"weight_g": @(data.weight_g),
        @"isStabilized": @(data.isStabilized),
        @"bmi": @(data.bmi),
        @"bodyFatPercent": @(data.bodyFatPercent),
        @"musclePercent": @(data.musclePercent),
        @"moisturePercent": @(data.moisturePercent),
        @"boneMass": @(data.boneMass),
        @"bmr": @(data.bmr),
        @"visceralFat": @(data.visceralFat),
        @"subcutaneousFatPercent": @(data.subcutaneousFatPercent),
        @"proteinPercent": @(data.proteinPercent),
        @"physicalAge": @(data.physicalAge),
        @"bodyScore": @(data.bodyScore),
        @"bodyType": @(data.bodyType),
        @"hr": @(data.hr),
        @"isSupportHR": @(data.isSupportHR),
        @"userId": @(data.userId),
        @"time": @(data.time),
        @"imp": @(data.imp)
    };
}
#endif

#pragma mark - ICDeviceManagerDelegate

#if !TARGET_OS_SIMULATOR
- (void)onInitFinish:(BOOL)bSuccess {
    if (hasListeners) {
        [self sendEventWithName:@"onInitFinish" body:@{@"success": @(bSuccess)}];
    }
}

- (void)onBleState:(ICBleState)state {
    if (hasListeners) {
        NSString *stateString;
        switch (state) {
            case ICBleStatePoweredOn:
                stateString = @"poweredOn";
                break;
            case ICBleStatePoweredOff:
                stateString = @"poweredOff";
                break;
            case ICBleStateUnauthorized:
                stateString = @"unauthorized";
                break;
            case ICBleStateUnsupported:
                stateString = @"unsupported";
                break;
            default:
                stateString = @"unknown";
                break;
        }
        [self sendEventWithName:@"onBleState" body:@{@"state": stateString}];
    }
}

- (void)onDeviceConnectionChanged:(ICDevice *)device state:(ICDeviceConnectState)state {
    if (hasListeners) {
        NSString *stateString;
        switch (state) {
            case ICDeviceConnectStateConnected:
                stateString = @"connected";
                break;
            case ICDeviceConnectStateDisconnected:
                stateString = @"disconnected";
                break;
            default:
                stateString = @"unknown";
                break;
        }
        [self sendEventWithName:@"onDeviceConnectionChanged" body:@{
            @"device": [self deviceToDictionary:device],
            @"state": stateString
        }];
    }
}

- (void)onReceiveWeightData:(ICDevice *)device data:(ICWeightData *)data {
    if (hasListeners) {
        [self sendEventWithName:@"onReceiveWeightData" body:@{
            @"device": [self deviceToDictionary:device],
            @"data": [self weightDataToDictionary:data]
        }];
    }
}

- (void)onReceiveWeightHistoryData:(ICDevice *)device data:(ICWeightHistoryData *)data {
    if (hasListeners) {
        // Convert history data to dictionary
        [self sendEventWithName:@"onReceiveWeightHistoryData" body:@{
            @"device": [self deviceToDictionary:device],
            @"hasHistory": @YES
        }];
    }
}

- (void)onReceiveBattery:(ICDevice *)device battery:(NSUInteger)battery ext:(NSObject *)ext {
    if (hasListeners) {
        [self sendEventWithName:@"onReceiveBattery" body:@{
            @"device": [self deviceToDictionary:device],
            @"battery": @(battery)
        }];
    }
}

#pragma mark - ICScanDeviceDelegate

- (void)onScanResult:(ICScanDeviceInfo *)deviceInfo {
    // Check if device already exists in list
    BOOL exists = NO;
    for (ICScanDeviceInfo *existingDevice in scannedDevices) {
        if ([existingDevice.macAddr isEqualToString:deviceInfo.macAddr]) {
            exists = YES;
            break;
        }
    }

    if (!exists) {
        [scannedDevices addObject:deviceInfo];
    }

    if (hasListeners) {
        [self sendEventWithName:@"onDeviceFound" body:[self scanDeviceInfoToDictionary:deviceInfo]];
    }
}

- (void)onScanFinish {
    if (hasListeners) {
        NSMutableArray *devices = [NSMutableArray new];
        for (ICScanDeviceInfo *deviceInfo in scannedDevices) {
            [devices addObject:[self scanDeviceInfoToDictionary:deviceInfo]];
        }
        [self sendEventWithName:@"onScanFinish" body:@{@"devices": devices}];
    }
}
#endif

@end
