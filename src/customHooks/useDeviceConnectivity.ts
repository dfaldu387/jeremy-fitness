import { useState, useEffect } from 'react';
import { useLocationContext } from '../context/LocationContext';
import { BLEHeartRateService } from '../services/BLEHeartRateService';

interface DeviceStatusItem {
  icon: string;
  iconcolor: string;
  iconType: 'Entypo' | 'Ionicons' | 'AntDesign' | 'EvilIcons' | 'Feather' | 'FontAwesome' | 'FontAwesome6' | 'Fontisto' | 'Foundation' | 'SimpleLineIcons' | 'MaterialCommunityIcons' | 'MaterialIcons' | 'Octicons' | 'Zocial';
  iconBg: string;
  label: string;
  status: string;
  statusColor: string;
  svgIcon?: React.ReactNode;
}

const GRAY = '#6B7280';
const GREEN = '#34D399';
const RED = '#F87171';
const PURPLE = '#C084FC';
const BLUE = '#60A5FA';

export function useDeviceConnectivity(Clock2SvgIcon?: React.ReactNode): DeviceStatusItem[] {
  const { permissionGranted, isReady } = useLocationContext();

  const [hrConnected, setHrConnected] = useState(BLEHeartRateService.isConnected());
  const [heartRate, setHeartRate] = useState(BLEHeartRateService.getLastHeartRate());
  const [bleReady, setBleReady] = useState(false);
  const [watchConnected, setWatchConnected] = useState(false);

  // Heart Rate + Watch: subscribe to connection + HR updates
  useEffect(() => {
    setHrConnected(BLEHeartRateService.isConnected());
    setHeartRate(BLEHeartRateService.getLastHeartRate());
    setWatchConnected(BLEHeartRateService.isConnected());

    const unsubConnection = BLEHeartRateService.onConnectionChange((connected) => {
      setHrConnected(connected);
      setWatchConnected(connected);
      if (!connected) setHeartRate(0);
    });

    const unsubHR = BLEHeartRateService.onHeartRate((bpm) => {
      setHeartRate(bpm);
    });

    return () => {
      unsubConnection();
      unsubHR();
    };
  }, []);

  // Bluetooth state: poll every 5s
  useEffect(() => {
    let mounted = true;

    const checkBLE = async () => {
      try {
        const ready = await BLEHeartRateService.isBLEReady();
        if (mounted) setBleReady(ready);
      } catch {
        if (mounted) setBleReady(false);
      }
    };

    checkBLE();
    const interval = setInterval(checkBLE, 5000);

    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  // GPS status
  const gpsConnected = permissionGranted && isReady;

  // HR status text + color
  let hrStatus: string;
  let hrColor: string;
  if (hrConnected && heartRate > 0) {
    hrStatus = `${heartRate} BPM`;
    hrColor = RED;
  } else if (hrConnected) {
    hrStatus = 'Connected';
    hrColor = RED;
  } else {
    hrStatus = 'Not Connected';
    hrColor = GRAY;
  }

  return [
    {
      icon: 'map-marker',
      iconcolor: gpsConnected ? GREEN : GRAY,
      iconType: 'MaterialCommunityIcons',
      iconBg: 'rgba(5, 150, 105, 0.20)',
      label: 'GPS',
      status: gpsConnected ? 'Connected' : 'Not Connected',
      statusColor: gpsConnected ? GREEN : GRAY,
    },
    {
      icon: 'heart',
      iconcolor: hrConnected ? RED : GRAY,
      iconType: 'MaterialCommunityIcons',
      iconBg: 'rgba(220, 38, 38, 0.20)',
      label: 'Heart Rate',
      status: hrStatus,
      statusColor: hrColor,
    },
    {
      icon: '',
      iconcolor: '',
      iconType: 'MaterialCommunityIcons',
      svgIcon: Clock2SvgIcon,
      iconBg: 'rgba(37, 99, 235, 0.20)',
      label: 'Watch',
      status: watchConnected ? 'Synced' : 'Not Connected',
      statusColor: watchConnected ? BLUE : GRAY,
    },
    {
      icon: 'bluetooth',
      iconcolor: bleReady ? PURPLE : GRAY,
      iconType: 'MaterialCommunityIcons',
      iconBg: 'rgba(147, 51, 234, 0.20)',
      label: 'Bluetooth',
      status: bleReady ? 'Active' : 'Off',
      statusColor: bleReady ? PURPLE : GRAY,
    },
  ];
}
