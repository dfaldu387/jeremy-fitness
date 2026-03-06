import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import React from 'react'
import { Colors, Fonts, Sizes } from '../../styles'
import { AppIcons, AppText } from '.'
import { useTheme } from '../../context/ThemeContext'

interface AppGenderCheckBoxProps {
  label: string;
  onChange: (value: string) => void;
  isSelected: boolean;
}

const AppGenderCheckBox = ({ label, onChange, isSelected }: AppGenderCheckBoxProps) => {
  const { theme } = useTheme();
  return (
    <TouchableOpacity style={[styles.container, { borderColor: isSelected ? Colors.red1 : Colors.gray }]} onPress={() => onChange(label)}>
      <View style={styles.checkboxContainer}>
        <AppIcons type={isSelected ? 'MaterialIcons' : 'MaterialCommunityIcons'} name={isSelected ? 'check-circle-outline':'close-circle-outline'} size={25} color={isSelected? Colors.red1 : Colors.gray} />
        <AppText style={[styles.checkboxText, { color: isSelected ? theme.text : Colors.gray }]}>{label}</AppText>
      </View>
    </TouchableOpacity>
  )
}

export default AppGenderCheckBox

const styles = StyleSheet.create({
  container: {
    borderWidth: 1.5, borderRadius: 30, backgroundColor: Colors.transparent, paddingVertical: Sizes.padding2, marginBottom: Sizes.padding1, paddingHorizontal: Sizes.padding1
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