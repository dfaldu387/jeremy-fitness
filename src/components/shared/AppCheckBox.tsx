import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import AppIcons from './AppIcons';
import AppText from './AppText';
import { Colors, Fonts, Sizes } from '../../styles';
import { useTheme } from '../../context/ThemeContext';

interface AppCheckBoxProps {
  label: string;
  onChange: (value: string) => void;
  isSelected: boolean;
  icon?: string;
}

const AppCheckBox = ({ label, onChange, isSelected, icon }: AppCheckBoxProps) => {
  const { theme } = useTheme();
  let iconType = 'MaterialIcons';
  let iconName = '';
  if (icon) {
    iconType = 'MaterialCommunityIcons';
    iconName = icon;
  } else {
    iconType = isSelected ? 'MaterialIcons' : 'MaterialCommunityIcons';
    iconName = isSelected ? 'check-circle-outline' : 'close-circle-outline';
  }

  return (
    <TouchableOpacity style={[styles.container, { borderColor: isSelected ? Colors.red1 : Colors.gray }]}
      onPress={() => onChange(label)}>
      <View style={styles.checkboxContainer}>
        <AppIcons
          type={iconType}
          name={iconName}
          size={25}
          color={isSelected ? Colors.red1 : Colors.gray}
        />
        <AppText
          style={[
            styles.checkboxText,
            { color: isSelected ? theme.text : Colors.gray },
          ]}>
          {label}
        </AppText>
      </View>
    </TouchableOpacity>
  )
}

export default AppCheckBox

const styles = StyleSheet.create({
  container: {
    borderWidth: 1.5, borderRadius: 30, backgroundColor: Colors.transparent, paddingVertical: Sizes.padding2, paddingHorizontal: Sizes.padding1
  },
  checkboxContainer: {
    flexDirection: 'row', alignItems: 'center', gap: Sizes.padding2,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: Colors.red1,
  },
  checkboxText: {
    flex: 1,
    fontSize: Sizes.h4,
    fontFamily: Fonts.RobotoRegular,
  },
});