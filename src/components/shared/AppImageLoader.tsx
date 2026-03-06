import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  View,
  ActivityIndicator,
  StyleSheet,
  ImageSourcePropType,
  StyleProp,
  ImageStyle,
} from 'react-native';
import FastImage, { Source, ResizeMode } from 'react-native-fast-image';
import { moderateScale } from 'react-native-size-matters';
import { Colors } from '@styles';
import { useTheme } from '@context/ThemeContext';

interface AppImageLoaderProps {
  source: ImageSourcePropType | Source;
  defaultSource?: any;
  style?: StyleProp<ImageStyle>;
  loaderSize?: 'small' | 'large';
  loaderColor?: string;
  placeholderColor?: string;
  borderRadius?: number;
  resizeMode?: 'cover' | 'contain' | 'stretch' | 'center';
  priority?: 'low' | 'normal' | 'high';
}

const AppImageLoader = ({
  source,
  defaultSource,
  style,
  loaderSize = 'small',
  loaderColor = Colors.red1,
  placeholderColor,
  borderRadius = moderateScale(8),
  resizeMode = 'cover',
  priority = 'normal',
}: AppImageLoaderProps) => {
  const { theme } = useTheme();

  const bgPlaceholderColor = placeholderColor || theme.appBackground3;

  const isRemoteImage =
    typeof source === 'object' &&
    source !== null &&
    'uri' in source &&
    typeof (source as any).uri === 'string' &&
    (source as any).uri.length > 0;

  const [loading, setLoading] = useState(isRemoteImage);
  const [error, setError] = useState(false);

  const handleLoadStart = useCallback(() => {
    if (isRemoteImage) {
      setLoading(true);
    }
    setError(false);
  }, [isRemoteImage]);

  const handleLoadEnd = useCallback(() => {
    setLoading(false);
  }, []);

  const handleError = useCallback(() => {
    setLoading(false);
    setError(true);
  }, []);

  useEffect(() => {
    setLoading(isRemoteImage);
    setError(false);
  }, [isRemoteImage, source]);

  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  useEffect(() => {
    if (loading && isRemoteImage) {
      timeoutRef.current = setTimeout(() => {
        setLoading(false);
      }, 10000);
    }
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [loading, isRemoteImage]);

  // Map resizeMode to FastImage resizeMode
  const fastImageResizeMode: ResizeMode = {
    cover: FastImage.resizeMode.cover,
    contain: FastImage.resizeMode.contain,
    stretch: FastImage.resizeMode.stretch,
    center: FastImage.resizeMode.center,
  }[resizeMode];

  // Map priority to FastImage priority
  const fastImagePriority = {
    low: FastImage.priority.low,
    normal: FastImage.priority.normal,
    high: FastImage.priority.high,
  }[priority];

  // Build FastImage source
  const getFastImageSource = (): Source | number => {
    if (typeof source === 'number') {
      return source;
    }

    if (typeof source === 'object' && source !== null && 'uri' in source) {
      return {
        uri: (source as any).uri,
        headers: (source as any).headers || {},
        priority: fastImagePriority,
        cache: FastImage.cacheControl.immutable,
      };
    }

    return source as Source;
  };

  const imageSource = getFastImageSource();
  const fallbackSource = defaultSource || imageSource;

  return (
    <View style={[style, styles.imageContainer]}>
      <FastImage
        source={error ? fallbackSource : imageSource}
        defaultSource={defaultSource}
        style={style as any}
        resizeMode={fastImageResizeMode}
        onLoadStart={handleLoadStart}
        onLoadEnd={handleLoadEnd}
        onError={handleError}
      />
      {loading && !error && (
        <View style={[styles.loaderContainer, { backgroundColor: bgPlaceholderColor, borderRadius }]}>
          <ActivityIndicator size={loaderSize} color={loaderColor} />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  imageContainer: {
    position: 'relative',
    overflow: 'hidden',
  },
  loaderContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default AppImageLoader;
