import { Platform, StyleSheet, Text, TouchableOpacity } from 'react-native';
import React from 'react';
import { Colors, Fonts } from '../../styles';
import { moderateScale } from 'react-native-size-matters';

interface AppButtonProps {
  title: string;
  onPress: () => void;
  textColor?: string;
  bgColor?: string;
  disabled?: boolean;
  style?: any;
  textStyle?: any;
  align?: 'left' | 'center';
}

const AppButton: React.FC<AppButtonProps> = ({
  title,
  onPress,
  textColor = Colors.white,
  bgColor = Colors.black2,
  disabled = false,
  style,
  textStyle,
  align = 'center',
}) => {
  return (
    <TouchableOpacity
      disabled={disabled}
      onPress={onPress}
      style={[styles.button, { backgroundColor: bgColor, alignItems: align === 'left' ? 'flex-start' : 'center' }, style]}>
      <Text
        style={[
          styles.text,
          { color: textColor, textAlign: align === 'left' ? 'left' : 'center', width: '100%' },
          textStyle,
        ]}>
        {title}
      </Text>
    </TouchableOpacity>
  );
};

export default AppButton;

const styles = StyleSheet.create({
  button: {
    paddingVertical: moderateScale(Platform.OS === 'ios' ? 16 : 15),
    paddingHorizontal: moderateScale(16),
    borderRadius: 12,
    width: '100%',
    justifyContent: 'center',
  },
  text: {
    fontSize: moderateScale(16),
    fontFamily: Fonts.OutfitBold,
  },
});
