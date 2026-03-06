import { Colors } from '@styles';
import React, { useEffect, useRef } from 'react';
import { TouchableOpacity, Animated, StyleSheet, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { moderateScale } from 'react-native-size-matters';

export default function CustomToggle({ isOn, onToggle, ThumbSvg }) {
  const animatedX = useRef(new Animated.Value(isOn ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(animatedX, {
      toValue: isOn ? 1 : 0,
      duration: 180,
      useNativeDriver: true,
    }).start();
  }, [isOn]);

  const translateX = animatedX.interpolate({
    inputRange: [0, 1],
    outputRange: [0, moderateScale(18)],
  });

  return (
    <TouchableOpacity onPress={() => onToggle(!isOn)} activeOpacity={0.9}>
      <View style={styles.track}>
        <LinearGradient
          colors={[Colors.gradientPurple, Colors.gradientOrange]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={StyleSheet.absoluteFillObject}
        />
        <Animated.View
          style={[
            styles.thumbWrapper,
            { transform: [{ translateX }] }
          ]}>
          <ThumbSvg width={20} height={20} />
        </Animated.View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  track: {
    width: moderateScale(40),
    height: moderateScale(24),
    borderRadius: moderateScale(20),
    padding: moderateScale(2),
    justifyContent: 'center',
    overflow: 'hidden',
  },
  thumbWrapper: {
    width: moderateScale(20),
    height: moderateScale(20),
    alignItems: 'center',
    justifyContent: 'center',
    right:2,
  }
});
