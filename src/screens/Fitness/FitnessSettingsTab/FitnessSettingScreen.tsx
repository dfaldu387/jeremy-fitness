import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
    View,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Platform,
    Alert,
    Modal,
    FlatList,
    ActivityIndicator,
    Linking,
} from 'react-native';
import { useTheme } from '@context/ThemeContext';
import { useHealthKit } from '@context/HealthKitContext';
import { useGoogleFit } from '@context/GoogleFitContext';
import { useHealthConnect } from '@context/HealthConnectContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppIcons, AppText, AppView } from '@components/shared';
import { Colors, Fonts, Sizes } from '@styles';
import { moderateScale } from 'react-native-size-matters';
import LinearGradient from 'react-native-linear-gradient';
import FitnessToolsHeader from '@components/custom/FitnessToolsHeader';
import { BikeSensors } from '@svgs/index';
import { BLEHeartRateService, BLEDevice } from '@services/BLEHeartRateService';
import { check, request, PERMISSIONS, RESULTS, PermissionStatus } from 'react-native-permissions';

type IconType = 'MaterialCommunityIcons' | 'FontAwesome' | 'Entypo' | 'Feather';

interface DataSource {
    id: string;
    name: string;
    subtitle: string;
    iconType: IconType;
    iconName: string;
    enabled: boolean;
    iconGradient: [string, string];
    subOptions?: {
        id: string;
        label: string;
        enabled: boolean;
        arrowColor: string;
    }[];
}

// Custom Toggle Component
const CustomToggle = ({
    value,
    onValueChange,
    small = false,
    activeColor = '#3B82F6',
    mode = 'dark',
}: {
    value: boolean;
    onValueChange: () => void;
    small?: boolean;
    activeColor?: string;
    mode?: 'light' | 'dark';
}) => {
    const trackWidth = moderateScale(small ? 44 : 51);
    const trackHeight = moderateScale(small ? 25 : 31);
    const thumbSize = moderateScale(small ? 21 : 27);
    const inactiveColor = mode === 'light' ? '#D1D5DB' : '#4B5563';

    return (
        <TouchableOpacity
            activeOpacity={0.8}
            onPress={onValueChange}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            style={{
                width: trackWidth,
                height: trackHeight,
                borderRadius: trackHeight / 2,
                backgroundColor: value ? activeColor : inactiveColor,
                justifyContent: 'center',
                padding: moderateScale(2),
            }}
        >
            <View
                style={{
                    width: thumbSize,
                    height: thumbSize,
                    borderRadius: thumbSize / 2,
                    backgroundColor: Colors.white,
                    alignSelf: value ? 'flex-end' : 'flex-start',
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.2,
                    shadowRadius: 2,
                    elevation: 2,
                }}
            />
        </TouchableOpacity>
    );
};

// Gradient Card Component - Uses absolute positioning for iOS compatibility
const GradientCard = ({
    colors,
    children,
    style,
    contentStyle,
}: {
    colors: [string, string];
    children: React.ReactNode;
    style?: any;
    contentStyle?: any;
}) => (
    <View style={[styles.cardWrapper, style]}>
        <LinearGradient
            colors={colors}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFillObject}
        />
        <View style={[styles.cardContent, contentStyle]}>
            {children}
        </View>
    </View>
);

export default function FitnessSettingScreen() {
    const { theme, mode } = useTheme();
    const insets = useSafeAreaInsets();
    const {
        isAvailable: healthKitAvailable,
        isEnabled: healthKitEnabled,
        isAuthorized: healthKitAuthorized,
        isLoading: healthKitLoading,
        error: healthKitError,
        enableHealthKit,
        disableHealthKit,
    } = useHealthKit();

    const {
        isAvailable: googleFitAvailable,
        isSdkAvailable: googleFitSdkAvailable,
        isEnabled: googleFitEnabled,
        isAuthorized: googleFitAuthorized,
        isLoading: googleFitLoading,
        error: googleFitError,
        todaySteps: googleFitTodaySteps,
        todayCalories: googleFitTodayCalories,
        enableGoogleFit,
        disableGoogleFit,
    } = useGoogleFit();

    const {
        isAvailable: healthConnectAvailable,
        isSdkAvailable: healthConnectSdkAvailable,
        isEnabled: healthConnectEnabled,
        isAuthorized: healthConnectAuthorized,
        isLoading: healthConnectLoading,
        error: healthConnectError,
        enableHealthConnect,
        disableHealthConnect,
    } = useHealthConnect();

    // Permission states
    const [locationGranted, setLocationGranted] = useState(false);
    const [motionGranted, setMotionGranted] = useState(false);
    const [bluetoothGranted, setBluetoothGranted] = useState(false);
    const permissionsRequested = useRef(false);

    // Auto-request fitness permissions on screen mount
    // PACE, POWER, ELEVATION → Location | CADENCE → Motion | Smart Watch → Bluetooth
    useEffect(() => {
        if (permissionsRequested.current) return;
        permissionsRequested.current = true;

        const requestFitnessPermissions = async () => {
            console.log('[FitnessSettings] Auto-requesting fitness permissions...');
            const blocked: string[] = [];

            if (Platform.OS === 'ios') {
                // 1. Location — for GPS (Pace, Power, Elevation)
                try {
                    let status = await check(PERMISSIONS.IOS.LOCATION_WHEN_IN_USE);
                    if (status === RESULTS.DENIED) {
                        status = await request(PERMISSIONS.IOS.LOCATION_WHEN_IN_USE);
                    }
                    setLocationGranted(status === RESULTS.GRANTED || status === RESULTS.LIMITED);
                    if (status === RESULTS.BLOCKED) blocked.push('Location');
                    console.log(`[FitnessSettings] Location: ${status}`);
                } catch (e) {
                    console.warn('[FitnessSettings] Location permission error:', e);
                }

                // 2. Motion — for Accelerometer (Cadence, Step detection)
                try {
                    let status = await check(PERMISSIONS.IOS.MOTION);
                    if (status === RESULTS.DENIED) {
                        status = await request(PERMISSIONS.IOS.MOTION);
                    }
                    setMotionGranted(status === RESULTS.GRANTED);
                    if (status === RESULTS.BLOCKED) blocked.push('Motion & Fitness');
                    console.log(`[FitnessSettings] Motion: ${status}`);
                } catch (e) {
                    console.warn('[FitnessSettings] Motion permission error:', e);
                }

                // 3. Bluetooth — for BLE Smart Watch / HR Strap
                try {
                    let status = await check(PERMISSIONS.IOS.BLUETOOTH);
                    if (status === RESULTS.DENIED) {
                        status = await request(PERMISSIONS.IOS.BLUETOOTH);
                    }
                    setBluetoothGranted(status === RESULTS.GRANTED);
                    if (status === RESULTS.BLOCKED) blocked.push('Bluetooth');
                    console.log(`[FitnessSettings] Bluetooth: ${status}`);
                } catch (e) {
                    console.warn('[FitnessSettings] Bluetooth permission error:', e);
                }
            } else {
                // Android — Location permission
                try {
                    let status = await check(PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION);
                    if (status === RESULTS.DENIED) {
                        status = await request(PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION);
                    }
                    setLocationGranted(status === RESULTS.GRANTED);
                    if (status === RESULTS.BLOCKED) blocked.push('Location');
                    console.log(`[FitnessSettings] Location: ${status}`);
                } catch (e) {
                    console.warn('[FitnessSettings] Location permission error:', e);
                }

                // Android — BLE permissions handled by BLEHeartRateService.requestPermissions()
                setMotionGranted(true); // Android doesn't need explicit motion permission
                setBluetoothGranted(true); // Will be requested when scanning
            }

            // If any permission permanently blocked, guide user to Settings
            if (blocked.length > 0) {
                Alert.alert(
                    'Permissions Required',
                    `${blocked.join(', ')} permission(s) are required for full fitness tracking (Pace, Cadence, Power, Elevation).\n\nPlease enable them in Settings.`,
                    [
                        { text: 'Later', style: 'cancel' },
                        { text: 'Open Settings', onPress: () => Linking.openSettings() },
                    ]
                );
            }

            console.log('[FitnessSettings] Permissions done — Location:', locationGranted, 'Motion:', motionGranted, 'Bluetooth:', bluetoothGranted);
        };

        requestFitnessPermissions();
    }, []);

    // Device Connections State
    const [deviceConnections, setDeviceConnections] = useState([
        {
            id: 'smartwatch',
            name: 'Smart Watch',
            subtitle: 'Any BLE smart watch or band',
            description: 'Real-time heart rate & activity tracking',
            iconType: 'MaterialCommunityIcons' as IconType,
            iconName: 'watch',
            buttonText: 'Pair',
            isConnected: false,
            iconGradient: ['#3B82F6', '#2563EB'] as [string, string],
        },
        {
            id: 'hrstrap',
            name: 'HR Strap',
            subtitle: 'Bluetooth chest strap',
            description: 'More accurate heart rate monitoring',
            iconType: 'MaterialCommunityIcons' as IconType,
            iconName: 'heart-pulse',
            buttonText: 'Scan',
            isConnected: false,
            iconGradient: ['#EF4444', '#DC2626'] as [string, string],
        },
        {
            id: 'bikesensors',
            name: 'Bike Sensors',
            subtitle: 'Cadence & power meters',
            description: 'Track cycling performance metrics',
            iconType: 'MaterialCommunityIcons' as IconType,
            iconName: 'bike',
            buttonText: 'Scan',
            isConnected: false,
            iconGradient: ['#8B5CF6', '#7C3AED'] as [string, string],
        },
    ]);

    // BLE Smart Watch state
    const [bleScanModalVisible, setBleScanModalVisible] = useState(false);
    const [bleScanning, setBleScanning] = useState(false);
    const [bleDevices, setBleDevices] = useState<BLEDevice[]>([]);
    const [bleConnecting, setBleConnecting] = useState<string | null>(null);
    const [bleConnected, setBleConnected] = useState(BLEHeartRateService.isConnected());
    const [bleDeviceName, setBleDeviceName] = useState<string | null>(
        BLEHeartRateService.getConnectedDeviceName() || BLEHeartRateService.getSavedDevice()?.name || null
    );

    // Sync smartwatch connection state with BLE service
    useEffect(() => {
        const savedDevice = BLEHeartRateService.getSavedDevice();
        if (savedDevice || BLEHeartRateService.isConnected()) {
            setDeviceConnections(prev =>
                prev.map(d => d.id === 'smartwatch'
                    ? { ...d, isConnected: true, buttonText: 'Connected' }
                    : d
                )
            );
            setBleConnected(true);
            setBleDeviceName(BLEHeartRateService.getConnectedDeviceName() || savedDevice?.name || null);
        }
    }, []);

    // BLE event subscriptions
    useEffect(() => {
        const deviceSub = BLEHeartRateService.onDeviceFound((device) => {
            setBleDevices(prev => {
                const exists = prev.some(d => d.id === device.id);
                if (!exists) return [...prev, device];
                return prev;
            });
        });

        const connSub = BLEHeartRateService.onConnectionChange((connected) => {
            setBleConnected(connected);
            setBleConnecting(null);
            if (connected) {
                const name = BLEHeartRateService.getConnectedDeviceName();
                setBleDeviceName(name);
                setBleScanModalVisible(false);
                setDeviceConnections(prev =>
                    prev.map(d => d.id === 'smartwatch'
                        ? { ...d, isConnected: true, buttonText: 'Connected' }
                        : d
                    )
                );
                Alert.alert(
                    'Smart Watch Connected',
                    `Successfully connected to ${name || 'device'}. Real-time heart rate & activity tracking will now appear on the Exercise Progress screen.`
                );
            } else {
                setBleDeviceName(null);
                setDeviceConnections(prev =>
                    prev.map(d => d.id === 'smartwatch'
                        ? { ...d, isConnected: false, buttonText: 'Pair' }
                        : d
                    )
                );
            }
        });

        return () => {
            deviceSub();
            connSub();
        };
    }, []);

    // Handle Smart Watch Pair/Disconnect button
    const handleSmartWatchPress = useCallback(async () => {
        if (bleConnected) {
            // Already connected - ask to disconnect
            Alert.alert(
                'Disconnect Smart Watch',
                `Disconnect from ${bleDeviceName || 'device'}?`,
                [
                    { text: 'Cancel', style: 'cancel' },
                    {
                        text: 'Disconnect',
                        style: 'destructive',
                        onPress: async () => {
                            await BLEHeartRateService.disconnect(); // Also clears saved device
                            setBleConnected(false);
                            setBleDeviceName(null);
                            setDeviceConnections(prev =>
                                prev.map(d => d.id === 'smartwatch'
                                    ? { ...d, isConnected: false, buttonText: 'Pair' }
                                    : d
                                )
                            );
                        },
                    },
                ]
            );
            return;
        }

        // Start BLE scan
        setBleDevices([]);
        setBleScanModalVisible(true);
        setBleScanning(true);

        // Show last disconnected device at top of list immediately
        // This handles the case where iOS system BT keeps the device connected
        // so it won't appear in BLE scan (not advertising)
        const lastDevice = BLEHeartRateService.getLastDisconnectedDevice();
        if (lastDevice) {
            setBleDevices([{ ...lastDevice, rssi: null }]);
            console.log(`[FitnessSettings] Showing last disconnected device in scan list: ${lastDevice.name}`);
        }

        await BLEHeartRateService.startScan();
        setTimeout(() => setBleScanning(false), 15000);
    }, [bleConnected, bleDeviceName]);

    // Connect to a discovered BLE device
    const handleConnectBLEDevice = useCallback(async (deviceId: string) => {
        setBleConnecting(deviceId);
        setBleScanning(false);
        BLEHeartRateService.stopScan();
        const success = await BLEHeartRateService.connectToDevice(deviceId);
        if (!success) {
            setBleConnecting(null);
            Alert.alert('Connection Failed', 'Could not connect to the device. Please try again.');
        }
    }, []);

    // Close BLE scan modal
    const handleCloseBLEScanModal = useCallback(() => {
        BLEHeartRateService.stopScan();
        setBleScanning(false);
        setBleScanModalVisible(false);
        setBleConnecting(null);
    }, []);

    // Health Connect data source config (Android only, state managed by context)
    const healthConnectSource: DataSource = {
        id: 'healthconnect',
        name: 'Health Connect',
        subtitle: Platform.OS === 'android'
            ? (healthConnectAuthorized
                ? 'Connected to Health Connect'
                : 'Android health data')
            : 'Android only',
        iconType: 'Entypo',
        iconName: 'link',
        enabled: healthConnectEnabled,
        iconGradient: ['#06B6D4', '#0891B2'],
        subOptions: healthConnectEnabled && healthConnectAuthorized ? [
            { id: 'autowrite', label: 'Auto-write workouts', enabled: true, arrowColor: '#22C55E' },
            { id: 'autoread', label: 'Auto-read health data', enabled: true, arrowColor: '#06B6D4' },
        ] : undefined,
    };

    // Google Fit data source config (Android only, state managed by context)
    const googleFitSource: DataSource = {
        id: 'googlefit',
        name: 'Google Fit',
        subtitle: Platform.OS === 'android'
            ? (googleFitAuthorized
                ? 'Connected to Google Fit'
                : 'Google health & fitness data')
            : 'Android only',
        iconType: 'MaterialCommunityIcons',
        iconName: 'google-fit',
        enabled: googleFitEnabled,
        iconGradient: ['#4285F4', '#34A853'],
        subOptions: googleFitEnabled && googleFitAuthorized ? [
            { id: 'autowrite', label: 'Auto-write workouts', enabled: true, arrowColor: '#22C55E' },
            { id: 'autoread', label: 'Auto-read health data', enabled: true, arrowColor: '#4285F4' },
        ] : undefined,
    };

    // HealthKit data source config (static, state managed by context)
    const healthKitSource: DataSource = {
        id: 'healthkit',
        name: 'HealthKit',
        subtitle: Platform.OS === 'ios'
            ? (healthKitAuthorized ? 'Connected to Apple Health' : 'Apple Health integration')
            : 'iOS only',
        iconType: 'FontAwesome',
        iconName: 'heart',
        enabled: healthKitEnabled,
        iconGradient: ['#EC4899', '#E11D48'],
        subOptions: healthKitEnabled ? [
            { id: 'autowrite', label: 'Auto-write workouts', enabled: true, arrowColor: '#22C55E' },
            { id: 'autoread', label: 'Auto-read HRV & sleep', enabled: true, arrowColor: '#3B82F6' },
        ] : undefined,
    };

    // Show error alert if HealthKit fails
    useEffect(() => {
        if (healthKitError) {
            Alert.alert('HealthKit Error', healthKitError);
        }
    }, [healthKitError]);

    // Show error alert if Google Fit fails
    useEffect(() => {
        if (googleFitError) {
            Alert.alert('Google Fit Error', googleFitError);
        }
    }, [googleFitError]);

    // Show error alert if Health Connect fails
    useEffect(() => {
        if (healthConnectError) {
            Alert.alert('Health Connect Error', healthConnectError);
        }
    }, [healthConnectError]);

    // Unit Preferences State
    const [distanceUnit, setDistanceUnit] = useState<'km' | 'mi'>('km');
    const [weightUnit, setWeightUnit] = useState<'kg' | 'lbs'>('kg');
    const [temperatureUnit, setTemperatureUnit] = useState<'C' | 'F'>('C');

    const toggleDeviceConnection = (deviceId: string) => {
        if (deviceId === 'smartwatch') {
            handleSmartWatchPress();
            return;
        }
        setDeviceConnections(prev =>
            prev.map(device =>
                device.id === deviceId ? { ...device, isConnected: !device.isConnected } : device
            )
        );
    };

    const toggleDataSource = async (id: string) => {
        if (id === 'healthkit') {
            // Handle HealthKit toggle via context — no modal, just toggle
            if (healthKitEnabled) {
                await disableHealthKit();
            } else {
                await enableHealthKit();
            }
            return;
        }

        if (id === 'googlefit') {
            // Handle Google Fit toggle via context
            if (googleFitEnabled) {
                await disableGoogleFit();
            } else {
                if (!googleFitAvailable) {
                    Alert.alert(
                        'Google Fit Unavailable',
                        'Google Fit is only available on Android devices.'
                    );
                    return;
                }
                if (!googleFitSdkAvailable) {
                    Alert.alert(
                        'Health Connect Required',
                        'Health Connect app is not installed. Please install it from Play Store to use Google Fit.'
                    );
                    return;
                }
                const success = await enableGoogleFit();
                if (success) {
                    Alert.alert(
                        'Google Fit Connected',
                        'Google Fit has been connected successfully. Your steps, calories, heart rate, and distance will now be tracked automatically.'
                    );
                }
            }
            return;
        }

        if (id === 'healthconnect') {
            // Handle Health Connect toggle via context
            if (healthConnectEnabled) {
                await disableHealthConnect();
            } else {
                if (!healthConnectAvailable) {
                    Alert.alert(
                        'Health Connect Unavailable',
                        'Health Connect is only available on Android devices.'
                    );
                    return;
                }
                const success = await enableHealthConnect();
                if (success) {
                    Alert.alert(
                        'Health Connect Connected',
                        'Health Connect has been connected successfully. Your steps, calories, heart rate, and distance will now be tracked automatically.'
                    );
                }
            }
            return;
        }
    };

    const toggleSubOption = (_sourceId: string, _optionId: string) => {
        // Sub-options are managed by their respective contexts
        // Toggle functionality can be added per-context as needed
    };

    // Card gradient colors
    const cardGradientColors: [string, string] = mode === 'dark'
        ? ['#1F2937CC', '#111827CC']
        : ['#F9FAFBCC', '#E5E7EBCC'];

    // Render Device Card
    const renderDeviceCard = (device: typeof deviceConnections[0]) => {
        const isSmartWatch = device.id === 'smartwatch';
        const isWatchConnected = isSmartWatch && bleConnected;
        const buttonBgColor = isWatchConnected ? '#2563EB' : device.isConnected ? '#2563EB' : theme.buttonBg;
        const displaySubtitle = isSmartWatch && bleDeviceName
            ? `Pair: ${bleDeviceName}`
            : device.subtitle;
        const displayButtonText = isWatchConnected ? 'Pair' : device.buttonText;

        return (
            <GradientCard key={device.id} colors={cardGradientColors}>
                <View style={styles.cardRow}>
                    <View style={styles.iconWrapper}>
                        <LinearGradient
                            colors={device.iconGradient}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                            style={StyleSheet.absoluteFillObject}
                        />
                        {device.id === 'bikesensors' ? (
                            <BikeSensors width={20} height={20} />
                        ) : (
                            <AppIcons
                                name={device.iconName}
                                type={device.iconType}
                                size={20}
                                color={Colors.white}
                            />
                        )}
                    </View>

                    <View style={styles.infoContainer}>
                        <AppText style={[styles.cardTitle, { color: theme.text }]}>{device.name}</AppText>
                        <AppText style={[styles.cardSubtitle, { color: theme.text1 }]}>
                         Apple Watch & Wear OS
                        </AppText>
                    </View>

                    <TouchableOpacity
                        style={[styles.actionButton, { backgroundColor: buttonBgColor }]}
                        activeOpacity={0.7}
                        onPress={() => toggleDeviceConnection(device.id)}
                    >
                        <AppText style={styles.actionButtonText}>{displayButtonText}</AppText>
                    </TouchableOpacity>
                </View>
            </GradientCard>
        );
    };

    // Render Data Source Card
    const renderDataSourceCard = (source: DataSource) => {
        return (
            <GradientCard key={source.id} colors={cardGradientColors}>
                <View style={styles.cardRow}>
                    <View style={styles.dataSourceIconWrapper}>
                        <LinearGradient
                            colors={source.iconGradient}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                            style={StyleSheet.absoluteFillObject}
                        />
                        <AppIcons
                            name={source.iconName}
                            type={source.iconType}
                            size={20}
                            color={Colors.white}
                        />
                    </View>

                    <View style={styles.infoContainer}>
                        <AppText style={[styles.cardTitle, { color: theme.text }]}>{source.name}</AppText>
                        <AppText style={[styles.cardSubtitle, { color: theme.text1 }]}>{source.subtitle}</AppText>
                    </View>

                    <CustomToggle
                        value={source.enabled}
                        onValueChange={() => toggleDataSource(source.id)}
                        mode={mode}
                    />
                </View>

                {source.enabled && source.subOptions && (
                    <View style={styles.subOptionsContainer}>
                        {source.subOptions.map(option => (
                            <View key={option.id} style={styles.subOptionRow}>
                                <View style={styles.subOptionLabelRow}>
                                    <AppIcons
                                        name={option.id === 'autowrite' ? 'arrow-up' : 'arrow-down'}
                                        type="Feather"
                                        size={16}
                                        color={option.arrowColor}
                                    />
                                    <AppText style={[styles.subOptionLabel, { color: theme.text }]}>{option.label}</AppText>
                                </View>
                                <CustomToggle
                                    value={option.enabled}
                                    onValueChange={() => toggleSubOption(source.id, option.id)}
                                    small
                                    activeColor={option.arrowColor}
                                    mode={mode}
                                />
                            </View>
                        ))}
                    </View>
                )}
            </GradientCard>
        );
    };

    // Render Unit Selector
    const renderUnitSelector = (
        label: string,
        subtitle: string,
        options: { value: string; label: string }[],
        selectedValue: string,
        onSelect: (value: string) => void
    ) => (
        <View style={styles.unitRow}>
            <View style={styles.unitLabelContainer}>
                <AppText style={[styles.unitLabel, { color: theme.text }]}>{label}</AppText>
                <AppText style={[styles.unitSubtitle, { color: theme.text1 }]}>{subtitle}</AppText>
            </View>
            <View style={[styles.unitButtonsContainer, { backgroundColor: theme.level2 }]}>
                {options.map(option => (
                    <TouchableOpacity
                        key={option.value}
                        style={[
                            styles.unitButton,
                            { backgroundColor: selectedValue === option.value ? '#3B82F6' : 'transparent' },
                        ]}
                        onPress={() => onSelect(option.value)}
                        activeOpacity={0.7}
                    >
                        <AppText
                            style={[
                                styles.unitButtonText,
                                { color: selectedValue === option.value ? Colors.white : theme.text1 },
                            ]}
                        >
                            {option.label}
                        </AppText>
                    </TouchableOpacity>
                ))}
            </View>
        </View>
    );

    return (
        <AppView style={[styles.container, { backgroundColor: theme.homeBg, paddingTop: insets.top }]}>
            <FitnessToolsHeader />
            <AppText style={[styles.pageTitle, { color: theme.text }]}>Fitness Settings</AppText>

            <ScrollView
                contentContainerStyle={[
                    styles.scrollContent,
                    { paddingBottom: insets.bottom + Sizes.large3 }
                ]}
                showsVerticalScrollIndicator={false}
            >
                {/* Device Connections */}
                <AppText style={[styles.sectionTitle, { color: theme.homeTitle }]}>
                    Device Connections
                </AppText>
                {deviceConnections.map(renderDeviceCard)}

                {/* Data Sources */}
                <AppText style={[styles.sectionTitle, { color: theme.homeTitle }]}>
                    Data Sources
                </AppText>
                {/* HealthKit card - iOS only */}
                {Platform.OS === 'ios' && renderDataSourceCard(healthKitSource)}
                {/* Health Connect card - Android only */}
                {Platform.OS === 'android' && renderDataSourceCard(healthConnectSource)}
                {/* Google Fit card - Android only */}
                {Platform.OS === 'android' && renderDataSourceCard(googleFitSource)}

                {/* Unit Preferences */}
                <AppText style={[styles.sectionTitle, { color: theme.homeTitle }]}>
                    Unit Preferences
                </AppText>
                <GradientCard
                colors={cardGradientColors}
                contentStyle={styles.unitPreferencesContent}>
                    {renderUnitSelector(
                        'Distance',
                        'Running & cycling',
                        [{ value: 'km', label: 'km' }, { value: 'mi', label: 'mi' }],
                        distanceUnit,
                        (v) => setDistanceUnit(v as 'km' | 'mi')
                    )}
                    <View style={[styles.divider, { backgroundColor: theme.level3 }]} />
                    {renderUnitSelector(
                        'Weight',
                        'Body & equipment',
                        [{ value: 'kg', label: 'kg' }, { value: 'lbs', label: 'lbs' }],
                        weightUnit,
                        (v) => setWeightUnit(v as 'kg' | 'lbs')
                    )}
                    <View style={[styles.divider, { backgroundColor: theme.level3 }]} />
                    {renderUnitSelector(
                        'Temperature',
                        'Weather display',
                        [{ value: 'C', label: '°C' }, { value: 'F', label: '°F' }],
                        temperatureUnit,
                        (v) => setTemperatureUnit(v as 'C' | 'F')
                    )}
                </GradientCard>
            </ScrollView>

            {/* BLE Device Scan Modal */}
            <Modal
                visible={bleScanModalVisible}
                transparent
                animationType="slide"
                onRequestClose={handleCloseBLEScanModal}
            >
                <View style={styles.modalOverlay}>
                    <View style={[styles.modalContent, { backgroundColor: mode === 'dark' ? '#1F2937' : '#FFFFFF' }]}>
                        {/* Modal Header */}
                        <View style={styles.modalHeader}>
                            <AppText style={[styles.modalTitle, { color: theme.text }]}>Scan for Devices</AppText>
                            <TouchableOpacity onPress={handleCloseBLEScanModal} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                                <AppIcons name="close" type="MaterialCommunityIcons" size={24} color={theme.text1} />
                            </TouchableOpacity>
                        </View>

                        <AppText style={[styles.modalSubtitle, { color: theme.text1 }]}>
                            Searching for nearby BLE smart watches and fitness bands...
                        </AppText>

                        {/* Scanning indicator */}
                        {bleScanning && (
                            <View style={styles.scanningRow}>
                                <ActivityIndicator size="small" color="#3B82F6" />
                                <AppText style={[styles.scanningText, { color: '#3B82F6' }]}>Scanning...</AppText>
                            </View>
                        )}

                        {/* Device list */}
                        <FlatList
                            data={bleDevices}
                            keyExtractor={(item) => item.id}
                            style={styles.deviceList}
                            ListEmptyComponent={
                                <View style={styles.emptyContainer}>
                                    <AppIcons name="bluetooth" type="MaterialCommunityIcons" size={40} color={theme.text1} />
                                    <AppText style={[styles.emptyText, { color: theme.text1 }]}>
                                        {bleScanning
                                            ? 'Looking for devices nearby...'
                                            : 'No devices found. Tap "Rescan" to try again.'}
                                    </AppText>
                                </View>
                            }
                            renderItem={({ item }) => {
                                const isLastDisconnected = BLEHeartRateService.getLastDisconnectedDevice()?.id === item.id;
                                return (
                                    <TouchableOpacity
                                        style={[
                                            styles.deviceItem,
                                            { backgroundColor: mode === 'dark' ? '#374151' : '#F3F4F6' },
                                            isLastDisconnected && styles.lastDeviceItem,
                                        ]}
                                        activeOpacity={0.7}
                                        onPress={() => handleConnectBLEDevice(item.id)}
                                        disabled={bleConnecting !== null}
                                    >
                                        <View style={styles.deviceItemLeft}>
                                            <View style={[styles.deviceIcon, { backgroundColor: isLastDisconnected ? '#10B981' : '#3B82F6' }]}>
                                                <AppIcons
                                                    name={isLastDisconnected ? 'watch' : 'bluetooth'}
                                                    type="MaterialCommunityIcons"
                                                    size={18}
                                                    color={Colors.white}
                                                />
                                            </View>
                                            <View style={styles.deviceInfo}>
                                                <AppText style={[styles.deviceName, { color: theme.text }]}>{item.name}</AppText>
                                                <AppText style={[styles.deviceRSSI, { color: isLastDisconnected ? '#10B981' : theme.text1 }]}>
                                                    {isLastDisconnected ? 'Previously connected — tap to reconnect' : `Signal: ${item.rssi ? `${item.rssi} dBm` : 'N/A'}`}
                                                </AppText>
                                            </View>
                                        </View>
                                        {bleConnecting === item.id ? (
                                            <ActivityIndicator size="small" color="#3B82F6" />
                                        ) : (
                                            <AppText style={[styles.connectText, isLastDisconnected && { color: '#10B981' }]}>
                                                {isLastDisconnected ? 'Reconnect' : 'Connect'}
                                            </AppText>
                                        )}
                                    </TouchableOpacity>
                                );
                            }}
                        />

                        {/* Rescan button */}
                        {!bleScanning && (
                            <TouchableOpacity
                                style={styles.rescanButton}
                                activeOpacity={0.7}
                                onPress={async () => {
                                    // Keep last disconnected device at top when rescanning
                                    const lastDev = BLEHeartRateService.getLastDisconnectedDevice();
                                    setBleDevices(lastDev ? [{ ...lastDev, rssi: null }] : []);
                                    setBleScanning(true);
                                    await BLEHeartRateService.startScan();
                                    setTimeout(() => setBleScanning(false), 15000);
                                }}
                            >
                                <AppIcons name="refresh" type="MaterialCommunityIcons" size={18} color={Colors.white} />
                                <AppText style={styles.rescanButtonText}>Rescan</AppText>
                            </TouchableOpacity>
                        )}
                    </View>
                </View>
            </Modal>
        </AppView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: Sizes.padding1,
        flexGrow: 1,
    },
    pageTitle: {
        fontSize: moderateScale(13),
        fontFamily: Fonts.DrukWideBold,
        textAlign: 'center',
        letterSpacing: 1,
        marginBottom: Sizes.padding2,
        marginTop: Platform.OS === 'ios' ? moderateScale(10) : moderateScale(4),
    },
    sectionTitle: {
        fontFamily: Fonts.OutfitSemiBold,
        fontSize: Sizes.h3,
        marginTop: Sizes.padding3,
        marginBottom: moderateScale(10),
    },
    card: {
        borderRadius: moderateScale(14),
        padding: Sizes.padding2,
        marginBottom: Sizes.padding2,
    },
    cardWrapper: {
        marginBottom: Sizes.padding2,
        borderRadius: moderateScale(14),
        overflow: 'hidden',
    },
    cardContent: {
        padding: Sizes.padding2,
    },
    unitPreferencesContent: {
        paddingVertical: moderateScale(4),
        paddingHorizontal: Sizes.padding2,
    },
    transparentCard: {
        padding: Sizes.padding2,
        marginBottom: 0,
        backgroundColor: 'transparent',
    },
    cardRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    iconWrapper: {
        width: moderateScale(40),
        height: moderateScale(40),
        borderRadius: moderateScale(10),
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
    },
    dataSourceIconWrapper: {
        width: moderateScale(44),
        height: moderateScale(44),
        borderRadius: moderateScale(12),
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
    },
    infoContainer: {
        flex: 1,
        marginLeft: Sizes.padding2,
        marginRight: Sizes.padding2,
    },
    cardTitle: {
        fontSize: moderateScale(16),
        fontFamily: Fonts.OutfitSemiBold,
    },
    cardSubtitle: {
        fontSize: moderateScale(14),
        fontFamily: Fonts.OutfitMedium,
        marginTop: moderateScale(2),
    },
    actionButton: {
        borderRadius: moderateScale(8),
        minWidth: moderateScale(58),
        height: moderateScale(36),
        paddingHorizontal: Sizes.padding2,
        justifyContent: 'center',
        alignItems: 'center',
    },
    actionButtonText: {
        fontSize: moderateScale(13),
        fontFamily: Fonts.OutfitBold,
        color: Colors.white,
    },
    descriptionRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginTop: Sizes.padding2,
        paddingLeft: moderateScale(4),
    },
    bullet: {
        width: moderateScale(6),
        height: moderateScale(6),
        borderRadius: moderateScale(3),
        marginRight: moderateScale(8),
        marginTop: moderateScale(6),
    },
    descriptionText: {
        flex: 1,
        fontSize: moderateScale(12),
        fontFamily: Fonts.OutfitMedium,
    },
    subOptionsContainer: {
        marginTop: Sizes.padding2,
        paddingLeft: moderateScale(0),
    },
    subOptionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: moderateScale(6),
    },
    subOptionLabelRow: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
        marginRight: moderateScale(8),
    },
    subOptionLabel: {
        fontSize: moderateScale(14),
        fontFamily: Fonts.OutfitMedium,
        marginLeft: moderateScale(10),
    },
    unitRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: Sizes.padding2,
    },
    unitLabelContainer: {
        flex: 1,
        marginRight: Sizes.padding2,
    },
    unitLabel: {
        fontSize: moderateScale(16),
        fontFamily: Fonts.OutfitSemiBold,
    },
    unitSubtitle: {
        fontSize: moderateScale(13),
        fontFamily: Fonts.OutfitMedium,
        marginTop: moderateScale(4),
    },
    unitButtonsContainer: {
        flexDirection: 'row',
        borderRadius: moderateScale(10),
        padding: moderateScale(4),
    },
    unitButton: {
        paddingHorizontal: Sizes.padding2,
        paddingVertical: moderateScale(10),
        borderRadius: moderateScale(8),
        minWidth: moderateScale(52),
        alignItems: 'center',
        justifyContent: 'center',
    },
    unitButtonText: {
        fontSize: moderateScale(15),
        fontFamily: Fonts.OutfitBold,
    },
    divider: {
        height: 0.5,
        width: '100%',
    },
    // BLE Scan Modal styles
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        borderTopLeftRadius: moderateScale(20),
        borderTopRightRadius: moderateScale(20),
        padding: Sizes.padding2,
        paddingBottom: moderateScale(30),
        maxHeight: '70%',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: moderateScale(6),
    },
    modalTitle: {
        fontSize: moderateScale(18),
        fontFamily: Fonts.OutfitBold,
    },
    modalSubtitle: {
        fontSize: moderateScale(13),
        fontFamily: Fonts.OutfitMedium,
        marginBottom: moderateScale(12),
    },
    scanningRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: moderateScale(12),
    },
    scanningText: {
        fontSize: moderateScale(13),
        fontFamily: Fonts.OutfitMedium,
        marginLeft: moderateScale(8),
    },
    deviceList: {
        maxHeight: moderateScale(300),
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: moderateScale(40),
    },
    emptyText: {
        fontSize: moderateScale(13),
        fontFamily: Fonts.OutfitMedium,
        textAlign: 'center',
        marginTop: moderateScale(12),
    },
    deviceItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: moderateScale(12),
        borderRadius: moderateScale(12),
        marginBottom: moderateScale(8),
    },
    lastDeviceItem: {
        borderWidth: 1,
        borderColor: '#10B981',
    },
    deviceItemLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    deviceIcon: {
        width: moderateScale(36),
        height: moderateScale(36),
        borderRadius: moderateScale(10),
        justifyContent: 'center',
        alignItems: 'center',
    },
    deviceInfo: {
        marginLeft: moderateScale(12),
        flex: 1,
    },
    deviceName: {
        fontSize: moderateScale(15),
        fontFamily: Fonts.OutfitSemiBold,
    },
    deviceRSSI: {
        fontSize: moderateScale(12),
        fontFamily: Fonts.OutfitMedium,
        marginTop: moderateScale(2),
    },
    connectText: {
        fontSize: moderateScale(13),
        fontFamily: Fonts.OutfitBold,
        color: '#3B82F6',
    },
    rescanButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#3B82F6',
        borderRadius: moderateScale(10),
        paddingVertical: moderateScale(12),
        marginTop: moderateScale(12),
    },
    rescanButtonText: {
        fontSize: moderateScale(14),
        fontFamily: Fonts.OutfitBold,
        color: Colors.white,
        marginLeft: moderateScale(6),
    },
});
