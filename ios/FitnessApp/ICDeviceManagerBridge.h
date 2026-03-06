//
//  ICDeviceManagerBridge.h
//  FitnessApp
//
//  React Native bridge for ICDeviceManager SDK
//

#import <React/RCTBridgeModule.h>
#import <React/RCTEventEmitter.h>
#import <ICDeviceManager/ICDeviceManager.h>
#import <ICDeviceManager/ICDeviceManagerDelegate.h>
#import <ICDeviceManager/ICScanDeviceDelegate.h>

@interface ICDeviceManagerBridge : RCTEventEmitter <RCTBridgeModule, ICDeviceManagerDelegate, ICScanDeviceDelegate>

@end
